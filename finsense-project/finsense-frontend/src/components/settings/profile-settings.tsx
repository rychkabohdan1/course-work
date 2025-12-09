"use client";

import {useState} from "react";
import {Loader2, Shield, User as UserIcon, AlertTriangle, Sparkles, RefreshCw, Save} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import {useProfileSettingsLogic} from "@/hooks/use-profile-settings";

export function ProfileSettings() {
    const {
        user,
        profileForm,
        passwordForm,
        onProfileSubmit,
        onPasswordSubmit,
        retrainModel,
        deleteAccount,
        isUpdatingProfile,
        isChangingPassword,
        isRetraining,
        isDeletingAccount,
        isProfileDirty
    } = useProfileSettingsLogic();

    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deletePassword, setDeletePassword] = useState("");

    const handleDeleteConfirmation = () => {
        deleteAccount(deletePassword);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <UserIcon className="h-5 w-5 text-primary"/>
                        <CardTitle>Profile Information</CardTitle>
                    </div>
                    <CardDescription>Update your personal account details.</CardDescription>
                </CardHeader>
                <Form {...profileForm}>
                    <form onSubmit={onProfileSubmit}>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" value={user?.email || ""} disabled
                                       className="bg-slate-100 text-slate-500"/>
                            </div>

                            <FormField
                                control={profileForm.control}
                                name="full_name"
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe" {...field} />
                                        </FormControl>
                                        <FormMessage/>
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter className="border-t px-6 py-4 bg-slate-50/50 rounded-b-xl flex justify-end">
                            <Button type="submit" disabled={isUpdatingProfile || !isProfileDirty}>
                                {isUpdatingProfile ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                                ) : (
                                    <Save className="mr-2 h-4 w-4"/>
                                )}
                                Save Changes
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary"/>
                        <CardTitle>Analytics & AI</CardTitle>
                    </div>
                    <CardDescription>Manage your predictive models and data analysis.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50/50">
                        <div className="space-y-0.5">
                            <h3 className="text-base font-medium">Retrain Forecast Model</h3>
                            <p className="text-sm text-muted-foreground">
                                Update the AI model with your latest transactions to improve accuracy.
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => retrainModel()}
                            disabled={isRetraining}
                        >
                            {isRetraining ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                            ) : (
                                <RefreshCw className="mr-2 h-4 w-4"/>
                            )}
                            Retrain Now
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary"/>
                        <CardTitle>Security</CardTitle>
                    </div>
                    <CardDescription>Update your password to keep your account secure.</CardDescription>
                </CardHeader>
                <Form {...passwordForm}>
                    <form onSubmit={onPasswordSubmit}>
                        <CardContent className="space-y-4">
                            <FormField
                                control={passwordForm.control}
                                name="old_password"
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel>Current Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" placeholder="••••••••" {...field} />
                                        </FormControl>
                                        <FormMessage/>
                                    </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={passwordForm.control}
                                    name="new_password"
                                    render={({field}) => (
                                        <FormItem>
                                            <FormLabel>New Password</FormLabel>
                                            <FormControl>
                                                <Input type="password" placeholder="••••••••" {...field} />
                                            </FormControl>
                                            <FormMessage/>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={passwordForm.control}
                                    name="confirm_password"
                                    render={({field}) => (
                                        <FormItem>
                                            <FormLabel>Confirm New Password</FormLabel>
                                            <FormControl>
                                                <Input type="password" placeholder="••••••••" {...field} />
                                            </FormControl>
                                            <FormMessage/>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="border-t px-6 py-4 bg-slate-50/50 rounded-b-xl flex justify-end">
                            <Button type="submit" disabled={isChangingPassword}>
                                {isChangingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Change Password
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>

            <Card className="border-destructive/50">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive"/>
                        <CardTitle className="text-destructive">Danger Zone</CardTitle>
                    </div>
                    <CardDescription>Irreversible actions for your account.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Deleting your account will permanently remove all your data, including transactions history and
                        settings. This action cannot be undone.
                    </p>
                </CardContent>
                <CardFooter
                    className="border-t border-destructive/20 px-6 py-4 bg-red-50/30 rounded-b-xl flex justify-end">
                    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="destructive">Delete Account</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Are you absolutely sure?</DialogTitle>
                                <DialogDescription>
                                    This action cannot be undone. Please enter your password to confirm deletion.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                                <Label htmlFor="confirm-password">Password</Label>
                                <Input
                                    id="confirm-password"
                                    type="password"
                                    value={deletePassword}
                                    onChange={(e) => setDeletePassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="mt-2"
                                />
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                                <Button
                                    variant="destructive"
                                    onClick={() => handleDeleteConfirmation()}
                                    disabled={isDeletingAccount || !deletePassword}
                                >
                                    {isDeletingAccount && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                    Delete Account
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardFooter>
            </Card>
        </div>
    );
}