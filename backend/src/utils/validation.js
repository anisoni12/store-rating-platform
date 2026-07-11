const { z } = require("zod");

const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;

const nameSchema = z.string().min(20, "Name must be at least 20 characters").max(60, "Name must be at most 60 characters");
const addressSchema = z.string().max(400, "Address must be at most 400 characters");
const emailSchema = z.string().email("Invalid email address");
const passwordSchema = z.string().regex(
  passwordRegex,
  "Password must be 8 to 16 characters, include one uppercase letter and one special character"
);

const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

const updatePasswordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: passwordSchema,
});

const adminCreateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  address: addressSchema,
  role: z.enum(["ADMIN", "USER", "STORE_OWNER"]),
});

const createStoreSchema = z.object({
  name: z.string().min(1).max(100),
  email: emailSchema,
  address: addressSchema,
  ownerId: z.number().int().optional().nullable(),
});

const ratingSchema = z.object({
  storeId: z.number().int(),
  value: z.number().int().min(1).max(5),
});

module.exports = {
  signupSchema,
  loginSchema,
  updatePasswordSchema,
  adminCreateUserSchema,
  createStoreSchema,
  ratingSchema,
};
