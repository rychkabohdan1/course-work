"use client";

import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import {toast} from "sonner";
import {AxiosError} from "axios";
import {api} from "@/lib/api";

const registerSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    full_name: z.string().min(2, "Full name must be at least 2 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export function useRegisterLogic() {
    const router = useRouter();

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: "",
            full_name: "",
            password: "",
        },
    });

    const mutation = useMutation({
        mutationFn: async (data: RegisterFormValues) => {
            await api.post("/auth/register", data);
        },
        onSuccess: () => {
            toast.success("Account created successfully! Please log in.");
            router.push("/login");
        },
        onError: (error: Error) => {
            console.error(error);
            let detail = "Failed to register. Please try again.";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }
            toast.error(detail);
        },
    });

    const onSubmit = form.handleSubmit((data) => mutation.mutate(data));

    return {
        form,
        onSubmit,
        isLoading: mutation.isPending,
        errors: form.formState.errors,
        register: form.register,
    };
}