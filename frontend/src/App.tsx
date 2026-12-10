import { FormEvent, useEffect, useState } from "react";

type Account = { id: number; name: string; type: string; initial_balance: number };
type Transaction = { id: number; account_id: number; type: "income" | "expense"; amount: number; category: string; description: string; date: string };

const api = async (path: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("fintrack_token");
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) throw new Error(body.detail || "Erro na solicitação.");
  return body;
};

const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("fintrack_token"));
  const [email, setEmail] = useState("demo@fintrack.local");
  const [password, setPassword] = useState("Fintrack!2026");
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dashboard, setDashboard] = useState({ income: 0, expense: 0, balance: 0 });
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] = useState("checking");
  const [accountBalance, setAccountBalance] = useState("0");
  const [transactionForm, setTransactionForm] = useState({
    accountId: "", type: "expense", amount: "", category: "", description: "", date: new Date().toISOString().slice(0, 10)
  });

  const load = async () => {
    try {
      const [accountRows, transactionRows, summary] = await Promise.all([
        api("/accounts"), api("/transactions?limit=100"), api("/dashboard")
      ]);
      setAccounts(accountRows);
      setTransactions(transactionRows.data);
      setDashboard(summary);
    } catch (e) { setError((e as Error).message); }
  };

  useEffect(() => { if (token) load(); }, [token]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const body = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("fintrack_token", body.token);
      setToken(body.token);
    } catch (e) { setError((e as Error).message); }
  };

  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    localStorage.removeItem("fintrack_token");
    setToken(null);
  };

  const createAccount = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api("/accounts", { method: "POST", body: JSON.stringify({ name: accountName, type: accountType, initialBalance: Math.round(Number(accountBalance) * 100) }) });
      setAccountName("");
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const deleteAccount = async (id: number) => {
    try { await api(`/accounts/${id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError((e as Error).message); }
  };

  const createTransaction = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api("/transactions", { method: "POST", body: JSON.stringify({
        ...transactionForm, accountId: Number(transactionForm.accountId), amount: Math.round(Number(transactionForm.amount) * 100)
      }) });
      await load();
      setTransactionForm((old) => ({ ...old, amount: "", category: "", description: "" }));
    } catch (e) { setError((e as Error).message); }
  };

  const deleteTransaction = async (id: number) => {
    try { await api(`/transactions/${id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError((e as Error).message); }
  };

  if (!token) return (
    <main className="login-page">
      <form className="login-card" onSubmit={login}>
        <div className="brand">Fintrack</div>
        <h1>Bem-vindo</h1>
        <p>Gerencie suas finanças pessoais.</p>
        {error && <div className="error">{error}</div>}
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button type="submit">Entrar</button>
      </form>
    </main>
  );

  return (
    <main>
      <header><div className="brand">Fintrack</div><button className="logout" onClick={logout}>Sair</button></header>
      {error && <div className="error">{error}</div>}
      <section className="summary">
        <article><span>Saldo</span><strong>{money(dashboard.balance)}</strong></article>
        <article><span>Receitas</span><strong className="income">{money(dashboard.income)}</strong></article>
        <article><span>Despesas</span><strong className="expense">{money(dashboard.expense)}</strong></article>
      </section>
      <section className="grid">
        <div className="card">
          <h2>Nova conta</h2>
          <form onSubmit={createAccount} className="form-grid">
            <input placeholder="Nome da conta" value={accountName} onChange={(e) => setAccountName(e.target.value)} required />
            <select value={accountType} onChange={(e) => setAccountType(e.target.value)}>
              <option value="checking">Conta corrente</option><option value="savings">Poupança</option><option value="cash">Dinheiro</option><option value="card">Cartão</option>
            </select>
            <input type="number" step="0.01" min="0" placeholder="Saldo inicial" value={accountBalance} onChange={(e) => setAccountBalance(e.target.value)} required />
            <button>Criar conta</button>
          </form>
          <div className="list">{accounts.map((item) => <div key={item.id}><span>{item.name}</span><button className="danger" onClick={() => deleteAccount(item.id)}>Excluir</button></div>)}</div>
        </div>
        <div className="card">
          <h2>Nova transação</h2>
          <form onSubmit={createTransaction} className="form-grid">
            <select value={transactionForm.accountId} onChange={(e) => setTransactionForm({ ...transactionForm, accountId: e.target.value })} required>
              <option value="">Conta</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </select>
            <select value={transactionForm.type} onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value as "income" | "expense" })}>
              <option value="income">Receita</option><option value="expense">Despesa</option>
            </select>
            <input type="number" step="0.01" min="0.01" placeholder="Valor" value={transactionForm.amount} onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })} required />
            <input placeholder="Categoria" value={transactionForm.category} onChange={(e) => setTransactionForm({ ...transactionForm, category: e.target.value })} required />
            <input placeholder="Descrição" value={transactionForm.description} onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })} />
            <input type="date" value={transactionForm.date} onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })} required />
            <button>Registrar</button>
          </form>
        </div>
      </section>
      <section className="card transactions">
        <h2>Transações</h2>
        <div className="table">{transactions.map((item) => <div key={item.id} className="row">
          <span>{item.date}</span><span>{item.category}</span><span>{item.description || "-"}</span>
          <strong className={item.type}>{money(item.amount)}</strong>
          <button className="danger" onClick={() => deleteTransaction(item.id)}>Excluir</button>
        </div>)}</div>
      </section>
    </main>
  );
}
