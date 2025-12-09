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

import {Tag, Plus, Trash2, Loader2, Lock, Edit2, AlertTriangle} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Category} from "@/types";
import {useCategoriesManager} from "@/hooks/use-categories-manager";

export function CategoriesManager() {
    const {
        categories,
        isLoading,
        createCategory,
        updateCategory,
        deleteCategory,
        isCreating,
        isUpdating,
        isDeleting
    } = useCategoriesManager();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newCatName, setNewCatName] = useState("");
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [editCatName, setEditCatName] = useState("");
    const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCatName.trim()) return;

        createCategory(newCatName, {
            onSuccess: () => {
                setNewCatName("");
                setIsCreateOpen(false);
            }
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCategory || !editCatName.trim()) return;

        updateCategory({id: editingCategory.id, name: editCatName}, {
            onSuccess: () => setEditingCategory(null)
        });
    };

    const handleDelete = () => {
        if (!deletingCategory) return;

        deleteCategory(deletingCategory.id, {
            onSuccess: () => setDeletingCategory(null)
        });
    };

    const startEditing = (cat: Category) => {
        setEditingCategory(cat);
        setEditCatName(cat.name);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Categories</CardTitle>
                    <CardDescription>Manage transaction categories. Global categories cannot be
                        modified.</CardDescription>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm">
                            <Plus className="mr-2 h-4 w-4"/> Add Category
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Category</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreate} className="space-y-4 mt-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Category Name</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g. Games"
                                    value={newCatName}
                                    onChange={(e) => setNewCatName(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isCreating}>
                                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Category
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Category</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleUpdate} className="space-y-4 mt-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-cat-name">Category Name</Label>
                                <Input
                                    id="edit-cat-name"
                                    value={editCatName}
                                    onChange={(e) => setEditCatName(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isUpdating}>
                                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Save Changes
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={!!deletingCategory} onOpenChange={(open) => !open && setDeletingCategory(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-100 rounded-full">
                                    <AlertTriangle className="h-6 w-6 text-red-600"/>
                                </div>
                                <div>
                                    <DialogTitle>Delete Category?</DialogTitle>
                                    <DialogDescription className="mt-2">
                                        Are you sure you want to delete <strong>{deletingCategory?.name}</strong>?
                                        <br/>
                                        This action cannot be undone.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDeletingCategory(null)}>Cancel</Button>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Delete Category
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin"/></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {categories?.map((cat) => {
                            const isGlobal = cat.user_id === null;
                            return (
                                <div key={cat.id}
                                     className="flex items-center justify-between p-3 border rounded-lg bg-white hover:shadow-sm transition-shadow">
                                    <div className="flex items-center gap-2">
                                        <Tag className={`h-4 w-4 ${isGlobal ? 'text-slate-400' : 'text-blue-500'}`}/>
                                        <span className="font-medium text-slate-900">{cat.name}</span>
                                        {isGlobal && <Badge variant="secondary"
                                                            className="text-[10px] bg-slate-100 text-slate-500">Global</Badge>}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        {isGlobal ? (
                                            <Lock className="h-4 w-4 text-slate-300"/>
                                        ) : (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                    onClick={() => startEditing(cat)}
                                                >
                                                    <Edit2 className="h-4 w-4"/>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                    onClick={() => setDeletingCategory(cat)}
                                                >
                                                    <Trash2 className="h-4 w-4"/>
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                        {categories?.length === 0 && (
                            <p className="text-center text-muted-foreground col-span-2 py-4">No categories found.</p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}