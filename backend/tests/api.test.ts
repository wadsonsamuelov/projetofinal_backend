import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import supertest from "supertest";
import { createApp } from "../src/api/app.js";

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fintrack-"));
  const { app, db } = createApp({
    databasePath: path.join(dir, "test.db"),
    jwtSecret: "test-secret-with-at-least-32-characters",
    jwtExpiresIn: "1h",
    corsOrigin: "*",
    demoEmail: "demo@fintrack.local",
    demoPassword: "Fintrack!2026"
  });
  return { request: supertest(app), db, dir };
}

async function login(request: ReturnType<typeof supertest>) {
  const response = await request.post("/api/auth/login").send({ email: "demo@fintrack.local", password: "Fintrack!2026" });
  assert.equal(response.status, 200);
  return response.body.token as string;
}

test("login aceita credenciais válidas", async () => {
  const { request, db, dir } = setup();
  const response = await request.post("/api/auth/login").send({ email: "demo@fintrack.local", password: "Fintrack!2026" });
  assert.equal(response.status, 200);
  assert.ok(response.body.token);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("login rejeita credenciais inválidas", async () => {
  const { request, db, dir } = setup();
  const response = await request.post("/api/auth/login").send({ email: "demo@fintrack.local", password: "senha-incorreta" });
  assert.equal(response.status, 401);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("recurso protegido rejeita acesso sem autenticação", async () => {
  const { request, db, dir } = setup();
  const response = await request.get("/api/accounts");
  assert.equal(response.status, 401);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("cria conta válida", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const response = await request.post("/api/accounts").set("Authorization", `Bearer ${token}`).send({ name: "Poupança", type: "savings", initialBalance: 10000 });
  assert.equal(response.status, 201);
  assert.equal(response.body.name, "Poupança");
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("rejeita dados inválidos ao criar conta", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const response = await request.post("/api/accounts").set("Authorization", `Bearer ${token}`).send({ name: "", type: "invalid", initialBalance: -1 });
  assert.equal(response.status, 400);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("lista contas", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const response = await request.get("/api/accounts").set("Authorization", `Bearer ${token}`);
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("atualiza conta", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const created = await request.post("/api/accounts").set("Authorization", `Bearer ${token}`).send({ name: "Viagem", type: "cash", initialBalance: 500 });
  const response = await request.put(`/api/accounts/${created.body.id}`).set("Authorization", `Bearer ${token}`).send({ name: "Viagem atualizada", type: "cash", initialBalance: 600 });
  assert.equal(response.status, 200);
  assert.equal(response.body.name, "Viagem atualizada");
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("retorna 404 para conta inexistente", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const response = await request.get("/api/accounts/999999").set("Authorization", `Bearer ${token}`);
  assert.equal(response.status, 404);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("cria, atualiza e exclui transação", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const accounts = await request.get("/api/accounts").set("Authorization", `Bearer ${token}`);
  const accountId = accounts.body[0].id;
  const created = await request.post("/api/transactions").set("Authorization", `Bearer ${token}`).send({
    accountId, type: "expense", amount: 2500, category: "Alimentação", description: "Mercado", date: "2026-12-10"
  });
  assert.equal(created.status, 201);
  const updated = await request.put(`/api/transactions/${created.body.id}`).set("Authorization", `Bearer ${token}`).send({
    accountId, type: "expense", amount: 3000, category: "Alimentação", description: "Mercado mensal", date: "2026-12-10"
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.amount, 3000);
  const deleted = await request.delete(`/api/transactions/${created.body.id}`).set("Authorization", `Bearer ${token}`);
  assert.equal(deleted.status, 204);
  db.close(); fs.rmSync(dir, { recursive: true });
});

test("impede excluir conta que possui transações", async () => {
  const { request, db, dir } = setup();
  const token = await login(request);
  const accounts = await request.get("/api/accounts").set("Authorization", `Bearer ${token}`);
  const accountId = accounts.body[0].id;
  await request.post("/api/transactions").set("Authorization", `Bearer ${token}`).send({
    accountId, type: "income", amount: 100, category: "Salário", description: "", date: "2026-12-10"
  });
  const deleted = await request.delete(`/api/accounts/${accountId}`).set("Authorization", `Bearer ${token}`);
  assert.equal(deleted.status, 409);
  db.close(); fs.rmSync(dir, { recursive: true });
});
