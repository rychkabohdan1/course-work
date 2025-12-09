"use client";

import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {Account} from "@/types";
import {toast} from "sonner";
import {AxiosError} from "axios";

export function useAccountsManager() {
    const queryClient = useQueryClient();

    const {data: accounts, isLoading} = useQuery<Account[]>({
        queryKey: ["accounts"],
        queryFn: async () => {
            const res = await api.get("/accounts");
            return res.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: async (name: string) => {
            await api.post("/accounts/", {name});
        },
        onSuccess: () => {
            toast.success("Account created successfully");
            queryClient.invalidateQueries({queryKey: ["accounts"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to create account";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }

            toast.error(detail);
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({id, name}: { id: number; name: string }) => {
            await api.put(`/accounts/${id}`, {name});
        },
        onSuccess: () => {
            toast.success("Account updated successfully");
            queryClient.invalidateQueries({queryKey: ["accounts"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to update account";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }

            toast.error(detail);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/accounts/${id}`);
        },
        onSuccess: () => {
            toast.success("Account deleted");
            queryClient.invalidateQueries({queryKey: ["accounts"]});
            queryClient.invalidateQueries({queryKey: ["transactions"]});
            queryClient.invalidateQueries({queryKey: ["balance"]});
            queryClient.invalidateQueries({queryKey: ["forecast"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to delete account";
            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }
            toast.error(detail);
        },
    });

    return {
        accounts,
        isLoading,
        createAccount: createMutation.mutate,
        updateAccount: updateMutation.mutate,
        deleteAccount: deleteMutation.mutate,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
}