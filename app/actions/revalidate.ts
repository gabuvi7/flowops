"use server";

import { revalidateTag } from "next/cache";

export async function revalidateTicketCache() {
  revalidateTag("tickets");
  revalidateTag("tickets-list");
}

export async function revalidateClientCache() {
  revalidateTag("clients");
  revalidateTag("clients-list");
}

export async function revalidateMaterialCache() {
  revalidateTag("materials");
  revalidateTag("materials-list");
  revalidateTag("low-stock");
}

export async function revalidateUserCache() {
  revalidateTag("users");
  revalidateTag("users-list");
}

export async function revalidateCashCache() {
  revalidateTag("cash-movements");
  revalidateTag("cash-list");
}

export async function revalidateDashboardCache() {
  revalidateTag("dashboard");
  revalidateTag("dashboard-stats");
}
