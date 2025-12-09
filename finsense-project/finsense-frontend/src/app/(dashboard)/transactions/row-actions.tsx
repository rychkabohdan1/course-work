"use client";

import {MoreHorizontal, Trash, Edit, Loader2, AlertTriangle} from "lucide-react";
import {Button} from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {Transaction} from "@/types";
import {TransactionForm} from "@/components/transactions/transaction-form";
import {useRowActions} from "@/hooks/use-row-actions";

interface RowActionsProps {
    transaction: Transaction;
}

export function RowActions({transaction}: RowActionsProps) {
    const {
        isDeleteOpen,
        setIsDeleteOpen,
        isEditOpen,
        setIsEditOpen,
        isDeleting,
        handleEditSelect,
        handleDeleteSelect,
        deleteTransaction,
    } = useRowActions(transaction);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0" disabled={isDeleting}>
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4 text-slate-500"/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                        onClick={() => navigator.clipboard.writeText(transaction.id.toString())}
                    >
                        Copy Transaction ID
                    </DropdownMenuItem>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem
                        className="text-primary cursor-pointer"
                        onSelect={handleEditSelect}
                    >
                        <Edit className="mr-2 h-4 w-4"/> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive cursor-pointer bg-red-50 focus:bg-red-100"
                        onSelect={handleDeleteSelect}
                    >
                        <Trash className="mr-2 h-4 w-4"/> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-100 rounded-full">
                                <AlertTriangle className="h-6 w-6 text-red-600"/>
                            </div>
                            <div>
                                <DialogTitle>Delete Transaction?</DialogTitle>
                                <DialogDescription className="mt-2">
                                    This action cannot be undone. This will permanently delete this transaction from
                                    your history and recalculate your balance.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <DialogFooter className="mt-4 gap-2 sm:gap-0">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={deleteTransaction}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                            )}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Transaction</DialogTitle>
                        <DialogDescription>
                            Make changes to your transaction here. Click save when you&#39;re done.
                        </DialogDescription>
                    </DialogHeader>

                    <TransactionForm
                        initialData={transaction}
                        onSuccess={() => setIsEditOpen(false)}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}