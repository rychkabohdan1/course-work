"use client";

import {useRouter, useSearchParams, usePathname} from "next/navigation";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {useAccounts} from "@/hooks/use-reference-data";
import {Loader2, Wallet} from "lucide-react";
import {cn} from "@/lib/utils";

interface AccountSwitcherProps {
    className?: string;
}

export function AccountSwitcher({className}: AccountSwitcherProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const {data: accounts, isLoading} = useAccounts();

    const currentAccountId = searchParams.get("accountId") || "all";

    const onSelect = (value: string) => {
        const params = new URLSearchParams(searchParams);

        if (value === "all") {
            params.delete("accountId");
        } else {
            params.set("accountId", value);
        }

        router.push(`${pathname}?${params.toString()}`);
    };

    if (isLoading) {
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground"/>;
    }

    return (
        <Select value={currentAccountId} onValueChange={onSelect}>
            <SelectTrigger
                className={cn(
                    "w-[180px] sm:w-[240px] bg-white border-slate-200",
                    className
                )}
            >
                <div className="flex items-center gap-2 truncate">
                    <Wallet className="h-4 w-4 text-slate-500"/>
                    <SelectValue placeholder="Select account"/>
                </div>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Accounts</SelectItem>
                {accounts?.map((account) => (
                    <SelectItem key={account.id} value={String(account.id)}>
                        {account.name}
                        <span className="text-muted-foreground ml-1">
              {account.currency ? `(${account.currency})` : "(UAH)"}
            </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}