import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import jwt, { JwtPayload } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import swaggerUi from "swagger-ui-express";
import Database from "better-sqlite3";
import { openDatabase, seedDemoUser } from "../infrastructure/database.js";
import { accountSchema, loginSchema, registerSchema, transactionSchema } from "../application/schemas.js";

type AppOptions = {
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: jwt.SignOptions["expiresIn"];
  corsOrigin: string;
  demoEmail: string;
  demoPassword: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; email: string; role: "admin" | "user" };
    }
  }
}

function cents(value: unknown) {
  return Number(value);
}

export function createApp(options: AppOptions) {
  const app = express();
  const db: Database.Database = openDatabase(options.databasePath);
  seedDemoUser(db, options.demoEmail, options.demoPassword);

  app.use(helmet());
  app.use(cors({ origin: options.corsOrigin === "*" ? "*" : options.corsOrigin.split(",").map((v) => v.trim()), credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  const problem = (res: Response, status: number, title: string, detail: string, extras: Record<string, unknown> = {}) =>
    res.status(status).json({ type: "about:blank", title, status, detail, ...extras });

  const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) return problem(res, 401, "Não autenticado", "Token Bearer ausente.");
    try {
      const payload = jwt.verify(header.slice(7), options.jwtSecret) as JwtPayload;
      if (!payload.sub) return problem(res, 401, "Não autenticado", "Token inválido.");
      req.user = { id: Number(payload.sub), email: String(payload.email), role: payload.role === "admin" ? "admin" : "user" };
      next();
    } catch {
      return problem(res, 401, "Não autenticado", "Token inválido ou expirado.");
    }
  };

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/api/auth/register", (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(parsed.data.email);
    if (existing) return problem(res, 409, "Conflito", "Já existe uma conta com este e-mail.");
    const result = db.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)")
      .run(parsed.data.name, parsed.data.email, bcrypt.hashSync(parsed.data.password, 12), "user");
    return res.status(201).json({ id: Number(result.lastInsertRowid), name: parsed.data.name, email: parsed.data.email });
  });

  app.post("/api/auth/login", (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(parsed.data.email) as any;
    if (!user || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
      return problem(res, 401, "Credenciais inválidas", "E-mail ou senha incorretos.");
    }
    const token = jwt.sign({ email: user.email, role: user.role }, options.jwtSecret, { subject: String(user.id), expiresIn: options.jwtExpiresIn });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });

  app.post("/api/auth/logout", authenticate, (_req, res) => res.status(204).send());

  app.use("/api", authenticate);

  app.get("/api/accounts", (req, res) => {
    const accounts = db.prepare("SELECT id,user_id,name,type,initial_balance,created_at FROM accounts WHERE user_id=? ORDER BY name")
      .all(req.user!.id);
    res.json(accounts);
  });

  app.post("/api/accounts", (req, res) => {
    const parsed = accountSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const duplicate = db.prepare("SELECT id FROM accounts WHERE user_id=? AND LOWER(name)=LOWER(?)").get(req.user!.id, parsed.data.name);
    if (duplicate) return problem(res, 409, "Conflito", "Já existe uma conta com este nome.");
    const result = db.prepare("INSERT INTO accounts (user_id,name,type,initial_balance) VALUES (?,?,?,?)")
      .run(req.user!.id, parsed.data.name, parsed.data.type, parsed.data.initialBalance);
    const account = db.prepare("SELECT * FROM accounts WHERE id=?").get(result.lastInsertRowid);
    res.status(201).json(account);
  });

  app.get("/api/accounts/:id", (req, res) => {
    const account = db.prepare("SELECT * FROM accounts WHERE id=? AND user_id=?").get(req.params.id, req.user!.id);
    if (!account) return problem(res, 404, "Não encontrado", "Conta não encontrada.");
    res.json(account);
  });

  app.put("/api/accounts/:id", (req, res) => {
    const parsed = accountSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const account = db.prepare("SELECT id FROM accounts WHERE id=? AND user_id=?").get(req.params.id, req.user!.id);
    if (!account) return problem(res, 404, "Não encontrado", "Conta não encontrada.");
    db.prepare("UPDATE accounts SET name=?,type=?,initial_balance=? WHERE id=?")
      .run(parsed.data.name, parsed.data.type, parsed.data.initialBalance, req.params.id);
    res.json(db.prepare("SELECT * FROM accounts WHERE id=?").get(req.params.id));
  });

  app.delete("/api/accounts/:id", (req, res) => {
    const account = db.prepare("SELECT id FROM accounts WHERE id=? AND user_id=?").get(req.params.id, req.user!.id);
    if (!account) return problem(res, 404, "Não encontrado", "Conta não encontrada.");
    const linked = db.prepare("SELECT id FROM transactions WHERE account_id=? LIMIT 1").get(req.params.id);
    if (linked) return problem(res, 409, "Conflito", "Conta possui transações. Remova-as antes de excluir a conta.");
    db.prepare("DELETE FROM accounts WHERE id=?").run(req.params.id);
    res.status(204).send();
  });

  app.get("/api/transactions", (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const type = req.query.type ? String(req.query.type) : null;
    if (type && !["income", "expense"].includes(type)) return problem(res, 400, "Dados inválidos", "Filtro type deve ser income ou expense.");
    const accountId = req.query.accountId ? Number(req.query.accountId) : null;
    const conditions = ["t.user_id = ?"];
    const values: unknown[] = [req.user!.id];
    if (type) { conditions.push("t.type = ?"); values.push(type); }
    if (accountId) { conditions.push("t.account_id = ?"); values.push(accountId); }
    const where = conditions.join(" AND ");
    const total = (db.prepare(`SELECT COUNT(*) as count FROM transactions t WHERE ${where}`).get(...values) as { count: number }).count;
    const rows = db.prepare(
      `SELECT t.*,a.name as account_name FROM transactions t JOIN accounts a ON a.id=t.account_id
       WHERE ${where} ORDER BY t.date DESC,t.id DESC LIMIT ? OFFSET ?`
    ).all(...values, limit, (page - 1) * limit);
    res.json({ data: rows, page, limit, total });
  });

  app.post("/api/transactions", (req, res) => {
    const parsed = transactionSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const account = db.prepare("SELECT id FROM accounts WHERE id=? AND user_id=?").get(parsed.data.accountId, req.user!.id);
    if (!account) return problem(res, 404, "Não encontrado", "Conta não encontrada.");
    const result = db.prepare(
      "INSERT INTO transactions (user_id,account_id,type,amount,category,description,date) VALUES (?,?,?,?,?,?,?)"
    ).run(req.user!.id, parsed.data.accountId, parsed.data.type, parsed.data.amount, parsed.data.category, parsed.data.description, parsed.data.date);
    res.status(201).json(db.prepare("SELECT * FROM transactions WHERE id=?").get(result.lastInsertRowid));
  });

  app.get("/api/transactions/:id", (req, res) => {
    const transaction = db.prepare("SELECT * FROM transactions WHERE id=? AND user_id=?").get(req.params.id, req.user!.id);
    if (!transaction) return problem(res, 404, "Não encontrado", "Transação não encontrada.");
    res.json(transaction);
  });

  app.put("/api/transactions/:id", (req, res) => {
    const parsed = transactionSchema.safeParse(req.body);
    if (!parsed.success) return problem(res, 400, "Dados inválidos", "Corrija os campos enviados.", { errors: parsed.error.flatten() });
    const transaction = db.prepare("SELECT id FROM transactions WHERE id=? AND user_id=?").get(req.params.id, req.user!.id);
    if (!transaction) return problem(res, 404, "Não encontrado", "Transação não encontrada.");
    const account = db.prepare("SELECT id FROM accounts WHERE id=? AND user_id=?").get(parsed.data.accountId, req.user!.id);
    if (!account) return problem(res, 404, "Não encontrado", "Conta não encontrada.");
    db.prepare("UPDATE transactions SET account_id=?,type=?,amount=?,category=?,description=?,date=? WHERE id=?")
      .run(parsed.data.accountId, parsed.data.type, parsed.data.amount, parsed.data.category, parsed.data.description, parsed.data.date, req.params.id);
    res.json(db.prepare("SELECT * FROM transactions WHERE id=?").get(req.params.id));
  });

  app.delete("/api/transactions/:id", (req, res) => {
    const result = db.prepare("DELETE FROM transactions WHERE id=? AND user_id=?").run(req.params.id, req.user!.id);
    if (result.changes === 0) return problem(res, 404, "Não encontrado", "Transação não encontrada.");
    res.status(204).send();
  });

  app.get("/api/dashboard", (req, res) => {
    const totals = db.prepare(
      "SELECT COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END),0) income, COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) expense FROM transactions WHERE user_id=?"
    ).get(req.user!.id) as { income: number; expense: number };
    const accountBalance = db.prepare(
      "SELECT COALESCE(SUM(a.initial_balance),0) + COALESCE((SELECT SUM(CASE WHEN type='income' THEN amount ELSE -amount END) FROM transactions WHERE user_id=?),0) AS balance FROM accounts a WHERE a.user_id=?"
    ).get(req.user!.id, req.user!.id) as { balance: number };
    res.json({ income: cents(totals.income), expense: cents(totals.expense), balance: cents(accountBalance.balance) });
  });

  const openApi = {
    openapi: "3.0.3",
    info: { title: "Fintrack API", version: "1.0.0", description: "API REST de finanças pessoais" },
    servers: [{ url: "/api" }],
    components: { securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
    security: [{ bearerAuth: [] }],
    paths: {}
  };
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApi));
  app.get("/openapi.json", (_req, res) => res.json(openApi));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    return problem(res, 500, "Erro interno", "Não foi possível processar a solicitação.");
  });

  return { app, db };
}
