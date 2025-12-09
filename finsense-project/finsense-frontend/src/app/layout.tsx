import type {Metadata} from "next";
import {Inter} from "next/font/google";
import "./globals.css";
import {Toaster} from "@/components/ui/sonner";
import {cn} from "@/lib/utils";
import QueryProvider from "@/components/providers/query-provider";
import React from "react";

const inter = Inter({subsets: ["latin"], variable: "--font-sans"});

export const metadata: Metadata = {
    title: "FinSense",
    description: "Smart Personal Finance Tracker",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
        <body className={cn(
            "min-h-screen bg-background font-sans antialiased",
            inter.variable
        )}>
        <QueryProvider>
            {children}
        </QueryProvider>
        <Toaster/>
        </body>
        </html>
    );
}