"use client";

import {useRouter} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {LogOut} from "lucide-react";
import {toast} from "sonner";
import {AccountSwitcher} from "@/components/layout/account-switcher";

export function Header() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        queryClient.removeQueries();
        toast.success("Logged out successfully");
        router.push("/login");
    };

    return (
        <div className="border-b p-4 flex justify-between items-center bg-white sticky top-0 z-10">
            <div className="flex items-center gap-4">
                <div className="font-semibold text-lg text-slate-900 hidden md:block">Dashboard</div>
                <AccountSwitcher/>
            </div>

            <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground hidden md:inline-block">
          Welcome back!
        </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}
                        className="text-muted-foreground hover:text-destructive">
                    <LogOut className="h-4 w-4 mr-2"/>
                    Logout
                </Button>
            </div>
        </div>
    );
}