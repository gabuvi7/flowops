"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type SystemStatus = "online" | "degraded" | "offline";

const STATUS_LABELS: Record<SystemStatus, string> = {
  online: "Sistema Activo",
  degraded: "Conexión Inestable",
  offline: "Sin Conexión",
};

function isNetworkError(error: unknown): boolean {
  if (error == null) return false;

  let message: string;
  if (error instanceof Error) {
    message = error.message;
  } else if (
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    message = (error as { message: string }).message;
  } else {
    message = String(error);
  }

  const lower = message.toLowerCase();

  if (lower.includes("failed to fetch")) return true;
  if (lower.includes("load failed")) return true;
  if (lower.includes("networkerror")) return true;
  if (lower.includes("network request failed")) return true;

  if (lower.includes("pgrst")) {
    if (
      lower.includes("timeout") ||
      lower.includes("timed out") ||
      lower.includes("504") ||
      lower.includes("gateway")
    ) {
      return true;
    }
  }

  return false;
}

export function useSystemStatus(): { status: SystemStatus; label: string } {
  const queryClient = useQueryClient();
  const [consecutiveNetworkFailures, setConsecutiveNetworkFailures] =
    useState(0);

  const subscribeOnline = useCallback((onStoreChange: () => void) => {
    if (typeof window === "undefined") return () => {};
    window.addEventListener("online", onStoreChange);
    window.addEventListener("offline", onStoreChange);
    return () => {
      window.removeEventListener("online", onStoreChange);
      window.removeEventListener("offline", onStoreChange);
    };
  }, []);

  const getOnlineSnapshot = useCallback(() => {
    if (typeof navigator === "undefined") return true;
    return navigator.onLine;
  }, []);

  const getOnlineServerSnapshot = useCallback(() => true, []);

  const isBrowserOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );

  const prevOnlineRef = useRef<boolean | undefined>(undefined);

  useEffect(() => {
    const prev = prevOnlineRef.current;
    prevOnlineRef.current = isBrowserOnline;

    if (prev === false && isBrowserOnline) {
      const id = window.setTimeout(() => {
        setConsecutiveNetworkFailures(0);
      }, 3000);
      return () => window.clearTimeout(id);
    }
  }, [isBrowserOnline]);

  useEffect(() => {
    const cache = queryClient.getQueryCache();
    return cache.subscribe((event) => {
      if (event.type !== "updated") return;

      const { action } = event;

      if (action.type === "success") {
        setConsecutiveNetworkFailures(0);
        return;
      }

      if (action.type === "error" && isNetworkError(action.error)) {
        setConsecutiveNetworkFailures((n) => n + 1);
      }
    });
  }, [queryClient]);

  const status: SystemStatus = !isBrowserOnline
    ? "offline"
    : consecutiveNetworkFailures >= 3
      ? "degraded"
      : "online";

  return { status, label: STATUS_LABELS[status] };
}
