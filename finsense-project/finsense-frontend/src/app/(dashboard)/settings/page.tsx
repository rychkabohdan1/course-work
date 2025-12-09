"use client";

import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Separator} from "@/components/ui/separator";
import {AccountsManager} from "@/components/settings/accounts-manager";
import {CategoriesManager} from "@/components/settings/categories-manager";
import {ProfileSettings} from "@/components/settings/profile-settings";

export default function SettingsPage() {
    return (
        <div className="flex-1 space-y-6 max-w-5xl">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h2>
                <p className="text-muted-foreground">Manage your account, preferences, and finances.</p>
            </div>

            <Separator/>

            <Tabs defaultValue="general" className="w-full">
                <TabsList
                    className="grid w-full grid-cols-3 max-w-[500px] h-auto p-1 bg-slate-100/50 border border-slate-200 rounded-xl">
                    <TabsTrigger
                        value="general"
                        className="rounded-lg py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                    >
                        General
                    </TabsTrigger>
                    <TabsTrigger
                        value="accounts"
                        className="rounded-lg py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                    >
                        Accounts
                    </TabsTrigger>
                    <TabsTrigger
                        value="categories"
                        className="rounded-lg py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                    >
                        Categories
                    </TabsTrigger>
                </TabsList>

                <div className="mt-8">
                    <TabsContent value="general"
                                 className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                        <ProfileSettings/>
                    </TabsContent>

                    <TabsContent value="accounts"
                                 className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                        <AccountsManager/>
                    </TabsContent>

                    <TabsContent value="categories"
                                 className="space-y-4 animate-in fade-in-50 slide-in-from-left-2 duration-300">
                        <CategoriesManager/>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}