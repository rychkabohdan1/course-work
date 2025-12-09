"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {cn} from "@/lib/utils";
import {
    LayoutDashboard,
    Receipt,
    Settings,
    PieChart,
    Wallet
} from "lucide-react";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
        color: "text-sky-600",
    },
    {
        label: "Transactions",
        icon: Receipt,
        href: "/transactions",
        color: "text-violet-600",
    },
    {
        label: "Analytics",
        icon: PieChart,
        href: "/analytics",
        color: "text-pink-600",
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/settings",
        color: "text-slate-600",
    },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-white border-r shadow-sm">
            <div className="px-3 py-2 flex-1">
                <Link href="/" className="flex items-center pl-3 mb-10">
                    <div className="relative h-8 w-8 mr-4">
                        <Wallet className="h-8 w-8 text-primary"/>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        FinSense
                    </h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => {
                        const isActive = pathname === route.href;

                        return (
                            <Link
                                key={route.href}
                                href={route.href}
                                className={cn(
                                    "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:bg-slate-100 rounded-lg transition duration-150",
                                    isActive
                                        ? "bg-blue-50 text-blue-700 border-r-4 border-blue-700"
                                        : "text-slate-600"
                                )}
                            >
                                <div className="flex items-center flex-1">
                                    <route.icon className={cn("h-5 w-5 mr-3", route.color)}/>
                                    <span className={cn(isActive && "font-bold")}>{route.label}</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div className="px-3 py-2 text-xs text-center text-slate-400">
                v1.0.0
            </div>
        </div>
    );
}