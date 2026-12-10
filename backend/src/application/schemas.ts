import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido").transform((v) => v.trim().toLowerCase()),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres")
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres").max(100),
  email: z.string().email("E-mail inválido").transform((v) => v.trim().toLowerCase()),
  password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres").max(72)
});

export const accountSchema = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(["checking", "savings", "cash", "card"]),
  initialBalance: z.number().int().min(0).max(100000000)
});

export const transactionSchema = z.object({
  accountId: z.number().int().positive(),
  type: z.enum(["income", "expense"]),
  amount: z.number().int().positive().max(100000000),
  category: z.string().trim().min(2).max(50),
  description: z.string().trim().max(200).default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve usar AAAA-MM-DD")
});
