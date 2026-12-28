import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 100;

export const PHONE_REQUIRED_MESSAGE = "Phone number is required.";
export const PHONE_INVALID_MESSAGE =
  "Enter a valid Bangladeshi mobile number (e.g. 01712345678).";

/**
 * Mirrors `bin-smart-server/src/lib/auth-policy.ts`, including the accepted
 * BD mobile forms and local 11-digit normalization. Phone is contact data,
 * never a login key.
 */
export function normalizePhone(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const compact = input.trim().replace(/[\s\-().]/g, "");
  if (/^01[3-9]\d{8}$/.test(compact)) return compact;
  if (/^(?:\+?880)1[3-9]\d{8}$/.test(compact)) return `0${compact.slice(-10)}`;
  return null;
}

export function normalizeName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const normalized = input.trim().replace(/\s+/g, " ");
  if (normalized.length === 0 || normalized.length > NAME_MAX_LENGTH) return null;
  return normalized;
}

export function passwordPolicyError(input: unknown): string | null {
  if (typeof input !== "string" || input.length === 0) {
    return "Password is required.";
  }
  if (input.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (input.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }
  if (!/\p{L}/u.test(input) || !/\d/.test(input)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(254, "Email address is too long.")
  .pipe(z.email("Enter a valid email address."));

export const nameSchema = z
  .string()
  .trim()
  .min(1, "Full name is required.")
  .max(NAME_MAX_LENGTH, `Full name must be ${NAME_MAX_LENGTH} characters or fewer.`)
  .refine((value) => normalizeName(value) !== null, "Full name is required.");

export const phoneSchema = z
  .string()
  .trim()
  .min(1, PHONE_REQUIRED_MESSAGE)
  .refine(
    (value) => normalizePhone(value) !== null,
    PHONE_INVALID_MESSAGE,
  );

export const strongPasswordSchema = z
  .string()
  .min(1, "Password is required.")
  .superRefine((value, ctx) => {
    const message = passwordPolicyError(value);
    if (message) ctx.addIssue({ code: "custom", message });
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Password is required.")
    .max(PASSWORD_MAX_LENGTH, "Password is too long."),
});

export const ACCOUNT_TYPE_OPTIONS = [
  {
    value: "customer",
    label: "Customer",
    description: "Request waste pickups, pay after weight confirmation and track recycling.",
  },
  {
    value: "operator",
    label: "Operator",
    description: "Collect assigned pickups, record weights and log recycling.",
  },
] as const;

export const accountTypeSchema = z.enum(["customer", "operator"], {
  error: "Choose customer or operator.",
});

export const registerSchema = z
  .object({
    accountType: accountTypeSchema,
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const completeProfileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required.")
      .max(PASSWORD_MAX_LENGTH, "Current password is too long."),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "New passwords do not match.",
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from your current one.",
  });

export interface ProfileFormValues {
  name: string;
  phone: string;
}

/**
 * Self-profile details. Customers must keep a valid phone; staff may leave
 * the phone blank in the form to keep the number already on file. Email is
 * read-only and is never part of this schema or the PATCH payload.
 */
export function profileSchema(phoneRequired: boolean) {
  return z
    .object({
      name: nameSchema,
      phone: z.string().trim(),
    })
    .superRefine((values, ctx) => {
      if (values.phone.length === 0) {
        if (phoneRequired) {
          ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: PHONE_REQUIRED_MESSAGE,
          });
        }
        return;
      }
      if (normalizePhone(values.phone) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: PHONE_INVALID_MESSAGE,
        });
      }
    });
}

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type CompleteProfileValues = z.infer<typeof completeProfileSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
