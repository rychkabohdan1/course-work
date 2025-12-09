"use client";

import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {AxiosError} from "axios";
import {useRouter} from "next/navigation";
import {useUser} from "@/hooks/use-user";
import {api} from "@/lib/api";
import {useEffect} from "react";

const profileSchema = z.object({
    full_name: z.string().min(2, "Full name must be at least 2 characters"),
});

const passwordSchema = z.object({
    old_password: z.string().min(1, "Current password is required"),
    new_password: z.string().min(6, "New password must be at least 6 characters"),
    confirm_password: z.string().min(6, "Confirm password must be at least 6 characters"),
}).refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type PasswordFormValues = z.infer<typeof passwordSchema>;

export function useProfileSettingsLogic() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {user} = useUser();

    const profileForm = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {full_name: ""},
        mode: "onChange",
    });

    const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordSchema),
        defaultValues: {
            old_password: "",
            new_password: "",
            confirm_password: "",
        },
    });

    useEffect(() => {
        if (user) {
            profileForm.reset({full_name: user.full_name || ""});
        }
    }, [user, profileForm]);

    const updateProfileMutation = useMutation({
        mutationFn: async (data: ProfileFormValues) => {
            await api.put("/users/me", data);
        },
        onSuccess: () => {
            toast.success("Profile updated successfully");
            queryClient.invalidateQueries({queryKey: ["user", "me"]});
        },
        onError: (error: Error) => {
            let detail = "Failed to update profile";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }

            toast.error(detail);
        },
    });

    const changePasswordMutation = useMutation({
        mutationFn: async (data: PasswordFormValues) => {
            await api.put("/users/me/password", {
                old_password: data.old_password,
                new_password: data.new_password,
            });
        },
        onSuccess: () => {
            toast.success("Password updated successfully");
            passwordForm.reset();
        },
        onError: (error: Error) => {
            let detail = "Failed to update password";

            if (error instanceof AxiosError) {
                detail = error.response?.data?.detail || detail;
            }

            toast.error(detail);
        },
    });

    const retrainModelMutation = useMutation({
        mutationFn: async () => {
            await api.post("/ml/retrain");
        },
        onSuccess: () => {
            toast.success("AI Retraining started. Your forecast will update shortly.");
        },
        onError: (error: Error) => {
            console.error(error);
            toast.error("Failed to start training process.");
        },
    });

    const deleteAccountMutation = useMutation({
        mutationFn: async (deletePassword: string) => {
            await api.delete("/users/me", {
                data: {password: deletePassword}
            });
        },
        onSuccess: () => {
            toast.success("Account deleted. Goodbye!");
            localStorage.removeItem("token");
            router.push("/login");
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
        profileForm,
        passwordForm,
        user,
        onProfileSubmit: profileForm.handleSubmit((data) => updateProfileMutation.mutate(data)),
        onPasswordSubmit: passwordForm.handleSubmit((data) => changePasswordMutation.mutate(data)),
        retrainModel: retrainModelMutation.mutate,
        deleteAccount: deleteAccountMutation.mutate,
        isUpdatingProfile: updateProfileMutation.isPending,
        isChangingPassword: changePasswordMutation.isPending,
        isRetraining: retrainModelMutation.isPending,
        isDeletingAccount: deleteAccountMutation.isPending,
        isProfileDirty: profileForm.formState.isDirty,
    };
}