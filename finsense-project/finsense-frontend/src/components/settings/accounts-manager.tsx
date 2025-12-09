"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogDescription
} from "@/components/ui/dialog";

import {CreditCard, Plus, Trash2, Loader2, Edit2, AlertTriangle} from "lucide-react";
import {Account} from "@/types";
import {useAccountsManager} from "@/hooks/use-accounts-manager";

export function AccountsManager() {
    const {
        accounts,
        isLoading,
        createAccount,
        updateAccount,
        deleteAccount,
        isCreating,
        isUpdating,
        isDeleting
    } = useAccountsManager();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newAccountName, setNewAccountName] = useState("");
    const [editingAccount, setEditingAccount] = useState<Account | null>(null);
    const [editAccountName, setEditAccountName] = useState("");
    const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();

        if (!newAccountName.trim()) return;

        createAccount(newAccountName, {
            onSuccess: () => {
                setNewAccountName("");
                setIsCreateOpen(false);
            }
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingAccount || !editAccountName.trim()) return;

        updateAccount({id: editingAccount.id, name: editAccountName}, {
            onSuccess: () => setEditingAccount(null)
        });
    };

    const handleDelete = () => {
        if (!deletingAccount) return;

        deleteAccount(deletingAccount.id, {
            onSuccess: () => setDeletingAccount(null)
        });
    };

    const startEditing = (acc: Account) => {
        setEditingAccount(acc);
        setEditAccountName(acc.name);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Your Accounts</CardTitle>
                    <CardDescription>Manage your bank accounts and cards.</CardDescription>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm">
                            <Plus className="mr-2 h-4 w-4"/> Add Account
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Account</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreate} className="space-y-4 mt-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Account Name</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g. Monobank White"
                                    value={newAccountName}
                                    onChange={(e) => setNewAccountName(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isCreating}>
                                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Account
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={!!editingAccount} onOpenChange={(open) => !open && setEditingAccount(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Account</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleUpdate} className="space-y-4 mt-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-name">Account Name</Label>
                                <Input
                                    id="edit-name"
                                    value={editAccountName}
                                    onChange={(e) => setEditAccountName(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isUpdating}>
                                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Changes
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={!!deletingAccount} onOpenChange={(open) => !open && setDeletingAccount(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-100 rounded-full">
                                    <AlertTriangle className="h-6 w-6 text-red-600"/>
                                </div>
                                <div>
                                    <DialogTitle>Delete Account?</DialogTitle>
                                    <DialogDescription className="mt-2">
                                        Are you sure you want to delete <strong>{deletingAccount?.name}</strong>?
                                        <br/>
                                        This will also delete <strong>all transactions</strong> associated with this
                                        account. This action cannot be undone.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDeletingAccount(null)}>Cancel</Button>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Delete Account
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin"/></div>
                ) : (
                    <div className="space-y-4">
                        {accounts?.map((acc) => (
                            <div key={acc.id}
                                 className="flex items-center justify-between p-4 border rounded-lg bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-full border">
                                        <CreditCard className="h-5 w-5 text-primary"/>
                                    </div>
                                    <div>
                                        <p className="font-medium">{acc.name}</p>
                                        <p className="text-sm text-muted-foreground">Currency: {acc.currency || "UAH"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700 mr-2">
                    {Number(acc.balance).toLocaleString("en-US", {
                        style: "currency",
                        currency: acc.currency || "UAH"
                    })}
                  </span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-primary"
                                        onClick={() => startEditing(acc)}
                                    >
                                        <Edit2 className="h-4 w-4"/>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive"
                                        onClick={() => setDeletingAccount(acc)}
                                    >
                                        <Trash2 className="h-4 w-4"/>
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {accounts?.length === 0 && (
                            <p className="text-center text-muted-foreground py-4">No accounts found.</p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}