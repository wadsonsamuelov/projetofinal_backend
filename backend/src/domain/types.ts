export type User = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: "admin" | "user";
  created_at: string;
};

export type Account = {
  id: number;
  user_id: number;
  name: string;
  type: "checking" | "savings" | "cash" | "card";
  initial_balance: number;
  created_at: string;
};

export type Transaction = {
  id: number;
  user_id: number;
  account_id: number;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
};
