"use client";

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {api} from "@/lib/api";
import {Transaction} from "@/types";

export function useRowActions(transaction: Transaction) {
    const queryClient = useQueryClient();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/transactions/${id}`);
        },
        onSuccess: () => {
            toast.success("Transaction deleted successfully");
            queryClient.invalidateQueries({queryKey: ["transactions"]});
            queryClient.invalidateQueries({queryKey: ["balance"]});
            queryClient.invalidateQueries({queryKey: ["forecast"]});
            setIsDeleteOpen(false);
        },
        onError: () => {
            toast.error("Failed to delete transaction");
        },
    });

    const handleEditSelect = (e: Event) => {
        e.preventDefault();
        setIsEditOpen(true);
    };

    const handleDeleteSelect = (e: Event) => {
        e.preventDefault();
        setIsDeleteOpen(true);
    };

    return {
        isDeleteOpen,
        setIsDeleteOpen,
        isEditOpen,
        setIsEditOpen,
        isDeleting: deleteMutation.isPending,

        handleEditSelect,
        handleDeleteSelect,

        deleteTransaction: () => deleteMutation.mutate(transaction.id),
    };
}