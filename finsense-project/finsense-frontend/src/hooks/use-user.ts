"use client";

import {useQuery} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {User} from "@/types";

export function useUser() {
    const {data: user, isLoading, isError} = useQuery<User>({
        queryKey: ["user", "me"],
        queryFn: async () => {
            const res = await api.get("/users/me");
            return res.data;
        },
        retry: false,
    });

    return {user, isLoading, isError};
}