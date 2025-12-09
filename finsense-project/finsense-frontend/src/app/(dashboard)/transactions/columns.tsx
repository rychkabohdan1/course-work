"use client";

import {ColumnDef} from "@tanstack/react-table";
import {Transaction} from "@/types";
import {format} from "date-fns";
import {ArrowUpDown} from "lucide-react";
import {Button} from "@/components/ui/button";
import {RowActions} from "./row-actions";

export const columns: ColumnDef<Transaction>[] = [
    {
        accessorKey: "timestamp",
        header: ({column}) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Date
                    <ArrowUpDown className="ml-2 h-4 w-4"/>
                </Button>
            );
        },
        cell: ({row}) => {
            return <div
                className="pl-4 text-slate-700">{format(new Date(row.getValue("timestamp")), "dd MMM yyyy")}</div>;
        },
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({row}) => <div
            className="font-medium text-slate-900">{row.getValue("description") || "No description"}</div>,
    },
    {
        accessorKey: "category",
        header: "Category",
        cell: ({row}) => {
            const category = row.original.category;
            return (
                <div
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                    {category?.name || "Uncategorized"}
                </div>
            );
        },
    },
    {
        accessorKey: "amount",
        header: () => <div className="text-right">Amount</div>,
        cell: ({row}) => {
            const amount = parseFloat(row.getValue("amount"));
            const type = row.original.type;

            const colorClass = type === 'income' ? 'text-income' : type === 'expense' ? 'text-expense' : 'text-slate-600';
            const prefix = type === 'income' ? '+' : type === 'expense' ? '-' : '';

            const formatted = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UAH",
            }).format(amount);

            return <div className={`text-right font-bold ${colorClass}`}>{prefix}{formatted}</div>;
        },
    },
    {
        id: "actions",
        cell: ({row}) => <RowActions transaction={row.original}/>,
    },
];