import { z } from "zod";

/** Alineado con validación en API (p. ej. `app/api/users/create/route.ts`) */
export const EMAIL_FORMAT_MESSAGE = "Formato de email inválido";

/** Correo obligatorio: login, recuperación, alta/edición de usuario */
export const requiredEmailSchema = z
  .string()
  .trim()
  .min(1, EMAIL_FORMAT_MESSAGE)
  .email(EMAIL_FORMAT_MESSAGE);
