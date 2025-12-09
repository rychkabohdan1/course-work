"use client";

import {useQuery} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {Account, Category} from "@/types";

export function useAccounts() {
    return useQuery<Account[]>({
        queryKey: ["accounts"],
        queryFn: async () => {
            const res = await api.get("/accounts");
            return res.data;
        },
    });
}

export function useCategories() {
    return useQuery<Category[]>({
        queryKey: ["categories"],
        queryFn: async () => {
            const res = await api.get("/categories");
            return res.data;
        },
    });
}