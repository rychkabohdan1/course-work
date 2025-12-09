"use client";

import {useState} from "react";
import {useTransactions} from "@/hooks/use-transactions";
import {columns} from "./columns";
import {DataTable} from "./data-table";
import {Loader2, Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {TransactionForm} from "@/components/transactions/transaction-form";

export default function TransactionsPage() {
    const {transactions, isLoading} = useTransactions();
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Transactions</h2>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4"/> Add Transaction
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Add New Transaction</DialogTitle>
                            <DialogDescription>
                                Record your income, expense, or transfer manually.
                            </DialogDescription>
                        </DialogHeader>

                        <TransactionForm onSuccess={() => setIsDialogOpen(false)}/>

                    </DialogContent>
                </Dialog>
            </div>

            <div className="container mx-auto py-2">
                <DataTable columns={columns} data={transactions || []}/>
            </div>
        </div>
    );
}