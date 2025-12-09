"use client";

import {useDashboardData} from "@/hooks/use-dashboard-data";
import {OverviewChart} from "@/components/dashboard/overview-chart";
import {SmartInsights} from "@/components/dashboard/smart-insights";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Loader2, Wallet, TrendingUp, TrendingDown, DollarSign, RefreshCw} from "lucide-react";
import {format} from "date-fns";
import {Transaction} from "@/types";
import {Button} from "@/components/ui/button";
import {useState} from "react";

export default function DashboardPage() {
    const {
        forecast,
        isForecastLoading,
        transactions,
        currentBalance,
        monthlyStats,
        netCashFlow,
        isLoading,
        refreshAll
    } = useDashboardData();

    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refreshAll();
        setTimeout(() => setIsRefreshing(false), 500);
    };

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h2>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="gap-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}/>
                        {isRefreshing ? "Syncing..." : "Refresh Data"}
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Balance</CardTitle>
                        <Wallet className="h-4 w-4 text-primary"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">₴{currentBalance.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">Current available funds</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Income</CardTitle>
                        <TrendingUp className="h-4 w-4 text-income"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">₴{monthlyStats.income.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">This month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Expenses</CardTitle>
                        <TrendingDown className="h-4 w-4 text-expense"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">₴{monthlyStats.expense.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">This month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Net Flow</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-income' : 'text-expense'}`}>
                            {netCashFlow >= 0 ? '+' : ''}₴{netCashFlow.toFixed(2)}
                        </div>
                        <p className="text-xs text-muted-foreground">Income - Expenses</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                <Card className="col-span-4 shadow-sm">
                    <CardHeader>
                        <CardTitle>Financial Forecast (6 Months)</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        {isForecastLoading ? (
                            <div className="h-[350px] flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                            </div>
                        ) : forecast && forecast.length > 0 ? (
                            <OverviewChart data={forecast}/>
                        ) : (
                            <div
                                className="h-[350px] flex items-center justify-center text-muted-foreground bg-secondary/30 rounded-md">
                                Not enough data for forecast yet.
                            </div>
                        )}
                    </CardContent>
                </Card>

                <SmartInsights
                    currentBalance={currentBalance}
                    monthlyExpense={monthlyStats.expense}
                    forecast={forecast || []}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-1">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {transactions?.slice(0, 5).map((t: Transaction) => (
                                <div key={t.id}
                                     className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-primary">
                                            {t.category?.name?.[0] || "?"}
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none text-slate-900">
                                                {t.description || "No description"}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {format(new Date(t.timestamp), "dd MMM yyyy, HH:mm")} • {t.category?.name || "Uncategorized"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className={`font-medium ${
                                        t.type === 'income' ? 'text-income' :
                                            t.type === 'expense' ? 'text-expense' : 'text-slate-600'
                                    }`}>
                                        {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}
                                        ₴{t.amount.toFixed(2)}
                                    </div>
                                </div>
                            ))}

                            {(!transactions || transactions.length === 0) && (
                                <div className="text-center text-muted-foreground py-4">
                                    No transactions found.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}