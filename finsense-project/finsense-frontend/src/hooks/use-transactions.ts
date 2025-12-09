"use client";

import {useQuery} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {Transaction} from "@/types";
import {useSearchParams} from "next/navigation";

export function useTransactions() {
    const searchParams = useSearchParams();
    const accountId = searchParams.get("accountId");

    const {data: transactions, isLoading, isError, error} = useQuery<Transaction[]>({
        queryKey: ["transactions"],
        queryFn: async () => {
            const res = await api.get("/transactions");
            return res.data.map((t: { amount: string | number } & Record<string, unknown>) => ({
                ...t,
                amount: Number(t.amount)
            }));
        },
    });

    const filteredTransactions = transactions?.filter((t) => {
        if (!accountId) return true;

        return (
            t.account_id === Number(accountId) ||
            t.target_account_id === Number(accountId)
        );
    });

    return {
        transactions: filteredTransactions,
        isLoading,
        isError,
        error
    };
}