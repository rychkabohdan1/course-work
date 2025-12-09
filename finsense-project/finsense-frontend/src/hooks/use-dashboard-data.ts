"use client";

import {useQuery, useQueryClient} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {ForecastDataPoint, Transaction, BalanceDataPoint, Account} from "@/types";
import {useSearchParams} from "next/navigation";
import {useCallback} from "react";

export function useDashboardData() {
    const searchParams = useSearchParams();
    const accountId = searchParams.get("accountId");
    const queryClient = useQueryClient();

    const {data: forecast, isLoading: isForecastLoading} = useQuery<ForecastDataPoint[]>({
        queryKey: ["forecast"],
        queryFn: async () => {
            const res = await api.get("/ml/forecast?months=6");
            return res.data;
        },
        staleTime: 1000 * 60 * 5,
    });

    const {isLoading: isBalanceLoading} = useQuery<BalanceDataPoint[]>({
        queryKey: ["balance"],
        queryFn: async () => {
            const res = await api.get("/ml/balance");
            return res.data.map((b: { balance: string | number } & Record<string, unknown>) => ({
                ...b,
                balance: Number(b.balance)
            }));
        },
    });

    const {data: transactions, isLoading: isTransactionsLoading} = useQuery<Transaction[]>({
        queryKey: ["transactions"],
        queryFn: async () => {
            const res = await api.get("/transactions");
            return res.data.map((t: { amount: string | number } & Record<string, unknown>) => ({
                ...t,
                amount: Number(t.amount)
            }));
        },
    });

    const {data: accounts, isLoading: isAccountsLoading} = useQuery<Account[]>({
        queryKey: ["accounts"],
        queryFn: async () => {
            const res = await api.get("/accounts");
            return res.data;
        },
    });

    const refreshAll = useCallback(async () => {
        await Promise.all([
            queryClient.invalidateQueries({queryKey: ["forecast"]}),
            queryClient.invalidateQueries({queryKey: ["balance"]}),
            queryClient.invalidateQueries({queryKey: ["transactions"]}),
            queryClient.invalidateQueries({queryKey: ["accounts"]}),
        ]);
    }, [queryClient]);

    const filteredTransactions = transactions?.filter((t) => {
        if (!accountId) return true;
        return t.account_id === Number(accountId) || t.target_account_id === Number(accountId);
    });

    let currentBalance = 0;

    if (accounts) {
        if (accountId) {
            const account = accounts.find(a => a.id === Number(accountId));
            currentBalance = account ? Number(account.balance) : 0;
        } else {
            currentBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
        }
    }

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyStats = filteredTransactions?.reduce(
        (acc, t) => {
            const date = new Date(t.timestamp);

            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                if (t.type === "income") acc.income += t.amount;
                if (t.type === "expense") acc.expense += t.amount;
            }

            return acc;
        },
        {income: 0, expense: 0}
    ) || {income: 0, expense: 0};

    const netCashFlow = monthlyStats.income - monthlyStats.expense;

    const isLoading = isBalanceLoading || isTransactionsLoading || isAccountsLoading;

    return {
        forecast,
        isForecastLoading,
        transactions: filteredTransactions,
        currentBalance,
        monthlyStats,
        netCashFlow,
        isLoading,
        refreshAll,
    };
}