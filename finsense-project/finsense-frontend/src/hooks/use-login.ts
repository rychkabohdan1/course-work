"use client";

import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import {toast} from "sonner";
import {AxiosError} from "axios";
import {api} from "@/lib/api";

const loginSchema = z.object({
    username: z.string().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export function useLoginLogic() {
    const router = useRouter();

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });

    const mutation = useMutation({
        mutationFn: async (data: LoginFormValues) => {
            const formData = new FormData();

            formData.append("username", data.username);
            formData.append("password", data.password);

            const response = await api.post("/auth/token", formData, {
                headers: {"Content-Type": "application/x-www-form-urlencoded"},
            });

            return response.data;
        },
        onSuccess: (data) => {
            localStorage.setItem("token", data.access_token);
            localStorage.setItem("refreshToken", data.refresh_token);
            toast.success("Login successful!");
            router.push("/");
        },
        onError: (error: Error) => {
            console.error(error);
            let detail = "Failed to login. Please check your credentials.";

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