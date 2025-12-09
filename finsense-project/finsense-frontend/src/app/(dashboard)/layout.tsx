"use client";

import React, {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {Sidebar} from "@/components/layout/sidebar";
import {Header} from "@/components/layout/header";
import {Loader2} from "lucide-react";

export default function DashboardLayout({
                                            children,
                                        }: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            router.push("/login");
        } else {
            setIsAuthorized(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!isAuthorized) {
        return (
            <div className="h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            </div>
        );
    }

    return (
        <div className="h-full relative bg-gray-50">
            <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-[80]">
                <Sidebar/>
            </div>

            <main className="md:pl-72 h-full flex flex-col">
                <Header/>
                <div className="flex-1 p-8 overflow-y-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}