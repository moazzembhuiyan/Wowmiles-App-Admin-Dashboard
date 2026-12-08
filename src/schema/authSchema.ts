import * as z from "zod";

/** A required string: an untouched field is `undefined`, so the type error gets the same message. */
export const required = (message: string) => z.string({ error: message }).trim().min(1, message);

const email = required("Enter your email address.").email("Enter a valid email address.");

/** Same rules as the backend and the design: 10+ characters, a number and a capital letter. */
export const newPassword = z
  .string({ error: "Enter a new password." })
  .min(10, "Use at least 10 characters.")
  .regex(/\d/, "Add at least one number.")
  .regex(/[A-Z]/, "Add at least one capital letter.");

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Enter your password." }).min(1, "Enter your password."),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPassSchema = z.object({ email });
export type ForgotPassValues = z.infer<typeof forgotPassSchema>;

const repeat = z.string({ error: "Repeat the new password." }).min(1, "Repeat the new password.");

export const resetPassSchema = z
  .object({ password: newPassword, confirmPassword: repeat })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "The passwords do not match." });
export type ResetPassValues = z.infer<typeof resetPassSchema>;

export const changePassSchema = z
  .object({
    currentPassword: z.string({ error: "Enter your current password." }).min(1, "Enter your current password."),
    password: newPassword,
    confirmPassword: repeat,
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "The passwords do not match." })
  .refine((v) => v.password !== v.currentPassword, { path: ["password"], message: "Choose a password you have not used here." });
export type ChangePassValues = z.infer<typeof changePassSchema>;
