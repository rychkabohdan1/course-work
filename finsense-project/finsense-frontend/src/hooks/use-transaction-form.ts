"use client";

import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {AxiosError} from "axios";
import {api} from "@/lib/api";
import {Transaction, TransactionType} from "@/types";
import {useAccounts, useCategories} from "@/hooks/use-reference-data";

const transactionSchema = z.object({
    amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
        message: "Amount must be a positive number",
    }),
    type: z.nativeEnum(TransactionType),
    description: z.string().optional(),
    date: z.date(),
    account_id: z.string().min(1, "Account is required"),
    category_id: z.string().optional(),
    target_account_id: z.string().optional(),
}).refine((data) => {
    if (data.type === TransactionType.TRANSFER && !data.target_account_id) {
        return false;
    }

    return !(data.type === TransactionType.TRANSFER && data.account_id === data.target_account_id);

}, {
    message: "Target account is required and must be different from source",
    path: ["target_account_id"],
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

interface UseTransactionFormProps {
    onSuccess: () => void;
    initialData?: Transaction;
}

export function useTransactionForm({onSuccess, initialData}: UseTransactionFormProps) {
    const queryClient = useQueryClient();

    const {data: accounts} = useAccounts();
    const {data: categories} = useCategories();

    const form = useForm<TransactionFormValues>({
        resolver: zodResolver(transactionSchema),
        defaultValues: {
            amount: initialData ? String(initialData.amount) : "",
            type: initialData ? initialData.type : TransactionType.EXPENSE,
            description: initialData?.description || "",
            date: initialData ? new Date(initialData.timestamp) : new Date(),
            account_id: initialData ? String(initialData.account_id) : "",
            category_id: initialData?.category_id ? String(initialData.category_id) : "",
            target_account_id: initialData?.target_account_id ? String(initialData.target_account_id) : "",
        },
    });

    const type = form.watch("type");

    const mutation = useMutation({
        mutationFn: async (data: TransactionFormValues) => {
            const payload = {
                amount: Number(data.amount),
                type: data.type,
                description: data.description,
                timestamp: data.date.toISOString(),
                account_id: Number(data.account_id),
                category_id: data.category_id ? Number(data.category_id) : null,
                target_account_id: data.target_account_id ? Number(data.target_account_id) : null,
            };

            if (initialData) {
                await api.put(`/transactions/${initialData.id}`, payload);
            } else {
                await api.post("/transactions/", payload);
            }
        },
        onSuccess: async () => {
            const action = initialData ? "updated" : "added";
            toast.success(`Transaction ${action} successfully`);

            await Promise.all([
                queryClient.invalidateQueries({queryKey: ["transactions"]}),
                queryClient.invalidateQueries({queryKey: ["balance"]}),
                queryClient.invalidateQueries({queryKey: ["forecast"]})
            ]);

            onSuccess();
            if (!initialData) form.reset();
        },
        onError: (error: Error) => {
            console.error(error);

            if (error instanceof AxiosError) {
                const detail = error.response?.data?.detail || "Failed to save transaction";
                toast.error(typeof detail === 'string' ? detail : "Failed to save transaction");
            } else {
                toast.error("An unknown error occurred");
            }
        },
    });

    const onSubmit = (data: TransactionFormValues) => {
        mutation.mutate(data);
    };

    return {
        form,
        onSubmit,
        accounts,
        categories,
        type,
        isPending: mutation.isPending,
    };
}