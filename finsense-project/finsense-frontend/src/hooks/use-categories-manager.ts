"use client";

import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {Category} from "@/types";
import {toast} from "sonner";
import {AxiosError} from "axios";

export function useCategoriesManager() {
    const queryClient = useQueryClient();

    const {data: categories, isLoading} = useQuery<Category[]>({
        queryKey: ["categories"],
        queryFn: async () => {
            const res = await api.get("/categories");
            return res.data;
        },
    });

    const createMutation = useMutation({
        mutationFn: async (name: string) => {
            await api.post("/categories/", {name});
        },
        onSuccess: () => {
            toast.success("Category created successfully");
            queryClient.invalidateQueries({queryKey: ["categories"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to create category";
            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }
            toast.error(detail);
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({id, name}: { id: number; name: string }) => {
            await api.put(`/categories/${id}`, {name});
        },
        onSuccess: () => {
            toast.success("Category updated successfully");
            queryClient.invalidateQueries({queryKey: ["categories"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to update category";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }

            toast.error(detail);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/categories/${id}`);
        },
        onSuccess: () => {
            toast.success("Category deleted");
            queryClient.invalidateQueries({queryKey: ["categories"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to delete category";
            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }
            toast.error(detail);
        },
    });

    return {
        categories,
        isLoading,
        createCategory: createMutation.mutate,
        updateCategory: updateMutation.mutate,
        deleteCategory: deleteMutation.mutate,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
}