import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { supabaseConfig } from "@/lib/config";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { hasPermission, type UserRole } from "@/lib/permissions";
import { mapPostgresUniqueViolationMessage } from "@/lib/error-handler";

function mapAuthInviteErrorToUserMessage(raw: string): string {
  const m = raw.toLowerCase();
  if (
    m.includes("already been registered") ||
    m.includes("already registered") ||
    m.includes("user already exists") ||
    m.includes("email address is already")
  ) {
    return "Ya existe un usuario con ese correo electrónico.";
  }
  return raw;
}

const createUserSchema = z.object({
  email: z.string().email("Formato de email inválido"),
  full_name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100),
  role: z.enum(["Administrador", "Operador", "Consultor"], {
    errorMap: () => ({ message: "Rol inválido" }),
  }),
});

export async function POST(request: NextRequest) {
  try {
    // Authentication
    const supabase = await createServerSupabaseClient();
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        { error: "No autenticado. Inicie sesión para continuar." },
        { status: 401 }
      );
    }

    // Authorization — verify caller has create:users permission
    const { data: callerProfile, error: profileError } = await supabase
      .from("users")
      .select("role, organization_id")
      .eq("id", authUser.id)
      .single();

    if (profileError || !callerProfile?.organization_id) {
      return NextResponse.json(
        { error: "No se pudo verificar los permisos del usuario." },
        { status: 403 }
      );
    }

    if (!hasPermission(callerProfile.role as UserRole, "create:users")) {
      return NextResponse.json(
        { error: "No tiene permisos para crear usuarios." },
        { status: 403 }
      );
    }

    // Validate request body
    const body = await request.json();
    const validation = createUserSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }
    const { email, full_name, role } = validation.data;

    // Verify service role key is configured
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceKey) {
      console.error("❌ SUPABASE_SERVICE_ROLE_KEY no está configurada");
      return NextResponse.json(
        { error: "Configuración del servidor incompleta" },
        { status: 500 }
      );
    }

    // Create admin Supabase client
    const supabaseAdmin = createClient(supabaseConfig.url, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // 1. Create user in Supabase Auth (sends invitation email)
    const redirectUrl =
      process.env.NEXT_PUBLIC_SUPABASE_REDIRECT_URL ||
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
      `${request.headers.get("origin")}/auth/accept-invitation`;

    const { data: authData, error: inviteError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
        data: {
          full_name,
          role,
        },
        redirectTo: redirectUrl,
      });

    if (inviteError) {
      console.error("Error al crear usuario en Auth:", inviteError);
      return NextResponse.json(
        {
          error: inviteError.message
            ? mapAuthInviteErrorToUserMessage(inviteError.message)
            : "Error al crear usuario en el sistema de autenticación",
        },
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: "No se pudo crear el usuario en Auth" },
        { status: 500 }
      );
    }

    // 2. Create record in users table
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .insert({
        id: authData.user.id,
        email: email,
        full_name: full_name,
        role: role,
        is_active: true,
        organization_id: callerProfile.organization_id,
      })
      .select()
      .single();

    if (userError) {
      console.error("Error al crear usuario en tabla:", userError);

      // Roll back: delete the Auth user if table insert fails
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

    // 3. Success
    return NextResponse.json(
      {
        success: true,
        message:
          "Usuario creado exitosamente. Se ha enviado un email de invitación.",
        user: userData,
        auth_user_id: authData.user.id,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Error inesperado al crear usuario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
