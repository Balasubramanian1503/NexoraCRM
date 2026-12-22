import { z } from "zod";

const email = z.string().trim().email().max(255).transform((value) => value.toLowerCase());
export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
  portal: z.enum(["ADMIN", "USER"])
}).strict();

// Public registration is deliberately restricted to standard USER accounts.
export const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password: z.string().min(12).max(128)
}).strict();
export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email,
  phone: z.string().trim().max(30).optional().nullable(),
  company: z.string().trim().max(120).optional().nullable(),
  status: z.enum(["LEAD", "ACTIVE", "INACTIVE"]).default("LEAD"),
  notes: z.string().trim().max(2000).optional().nullable()
});
export const updateCustomerSchema = createCustomerSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);
export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password: z.string().min(12).max(128),
  role: z.enum(["ADMIN", "USER"]).default("USER")
});
