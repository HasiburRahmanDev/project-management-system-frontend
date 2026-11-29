import z from "zod";

// Mirrors backend src/app/module/auth/auth.validation.ts (same limits and
// messages), plus client-only UX checks such as password confirmation.

const password = z
  .string()
  .min(8, "Password must be at least 8 characters long");

export const loginSchema = z.object({
  email: z.email("Email is not correct"),
  password,
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email("Email is not correct"),
    password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.email("Email is not correct"),
});

export const resetPasswordSchema = z
  .object({
    email: z.email("Email is not correct"),
    otp: z
      .string()
      .length(6, "OTP must be 6 digits")
      .regex(/^\d+$/, "OTP must contain only digits"),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const profileImageSchema = z
  .instanceof(File, { message: "Choose an image" })
  .refine((f) => f.type.startsWith("image/"), "File must be an image")
  .refine((f) => f.size <= MAX_IMAGE_BYTES, "Image must be 5 MB or smaller");

export type TLogin = z.infer<typeof loginSchema>;
export type TRegister = z.infer<typeof registerSchema>;
export type TForgotPassword = z.infer<typeof forgotPasswordSchema>;
export type TResetPassword = z.infer<typeof resetPasswordSchema>;
