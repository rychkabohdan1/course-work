export enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense",
    TRANSFER = "transfer",
}

export interface User {
    id: number;
    email: string;
    full_name?: string;
    is_active: boolean;
}

export interface Account {
    id: number;
    name: string;
    balance: number;
    currency: string;
    user_id: number;
}

export interface Category {
    id: number;
    name: string;
    user_id?: number | null;
}

export interface Transaction {
    id: number;
    amount: number;
    type: TransactionType;
    description?: string;
    timestamp: string;
    account_id: number;
    account?: Account;
    target_account_id?: number | null;
    target_account?: Account;
    category_id?: number | null;
    category?: Category;
    user_id: number;
}

export interface ForecastDataPoint {
    date: string;
    predicted_amount: number;
    lower_bound: number;
    upper_bound: number;
}

export interface BalanceDataPoint {
    date: string;
    balance: number;
}