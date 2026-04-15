import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { supabaseConfig } from "@/lib/config";
import { mapPostgresUniqueViolationMessage } from "@/lib/error-handler";
import { DEFAULT_ORGANIZATION_ID } from "@/lib/tenant";

const setupSchema = z.object({
  email: z.string().email("Formato de email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  full_name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100),
});

export async function POST(request: NextRequest) {
  try {
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceKey) {
      return NextResponse.json(
        { error: "Configuración del servidor incompleta" },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(
      supabaseConfig.url,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { count, error: countError } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true });

    if (countError) {
      return NextResponse.json(
        { error: "Error al verificar estado del sistema" },
        { status: 500 }
      );
    }

    if (count && count > 0) {
      return NextResponse.json(
        { error: "El sistema ya fue configurado. Contacte al administrador." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = setupSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }
    const { email, password, full_name } = validation.data;

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          role: "Administrador",
        },
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || "Error al crear usuario en Auth" },
        { status: 400 }
      );
    }

    const { error: userError } = await supabaseAdmin
      .from("users")
      .insert({
        id: authData.user.id,
        email,
        full_name,
        role: "Administrador",
        is_active: true,
        organization_id: DEFAULT_ORGANIZATION_ID,
      });

    if (userError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      const duplicateMsg =
        userError.code === "23505"
          ? mapPostgresUniqueViolationMessage(userError)
          : null;
      return NextResponse.json(
        {
          error:
            duplicateMsg ||
            userError.message ||
            "No se pudo guardar el usuario. Si el problema continúa, contacte al administrador.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Administrador creado exitosamente. Ya puede iniciar sesión.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Error en setup inicial:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
