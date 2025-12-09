"use client";

import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {ForecastDataPoint} from "@/types";
import {AlertTriangle, CheckCircle2, Info} from "lucide-react";
import {Progress} from "@/components/ui/progress";
import {cn} from "@/lib/utils";

interface SmartInsightsProps {
    currentBalance: number;
    monthlyExpense: number;
    forecast: ForecastDataPoint[];
}

export function SmartInsights({currentBalance, monthlyExpense, forecast}: SmartInsightsProps) {
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    let targetPoint = forecast.find(f => f.date.startsWith(currentMonthStr));

    if (!targetPoint && forecast.length > 0) {
        targetPoint = forecast[0];
    }

    const currentForecast = targetPoint?.predicted_amount || 0;

    if (!currentForecast) return null;

    const today = new Date();
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const daysLeft = Math.max(1, lastDayOfMonth.getDate() - today.getDate() + 1);
    const remainingBudget = Math.max(0, currentForecast - monthlyExpense);
    const dailySafeSpend = remainingBudget / daysLeft;
    const budgetUsage = Math.min(100, (monthlyExpense / currentForecast) * 100);
    const isBudgetExceeded = monthlyExpense > currentForecast;
    const isLowBalance = currentBalance < remainingBudget;
    const isHighUsage = budgetUsage > 85 && !isBudgetExceeded;
    const isDangerState = isBudgetExceeded;
    const isWarningState = !isDangerState && (isLowBalance || isHighUsage);

    const progressColorClass = isDangerState
        ? "[&>*]:bg-red-500"
        : isWarningState
            ? "[&>*]:bg-yellow-500"
            : "[&>*]:bg-green-500";

    return (
        <Card className={cn(
            "col-span-4 lg:col-span-3 border-l-4 shadow-sm h-full transition-colors",
            isDangerState ? "border-l-red-500 bg-red-50/10" : "border-l-primary"
        )}>
            <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                    <SparklesIcon className={cn("h-5 w-5", isDangerState ? "text-red-500" : "text-primary")}/>
                    AI Financial Insights
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Daily Safe-to-Spend</p>
                        <div className="flex items-baseline gap-2">
                            <span
                                className={cn("text-2xl font-bold", isDangerState ? "text-red-600" : "text-slate-900")}>
                                {isDangerState && remainingBudget <= 0 ? "₴0" : `₴${dailySafeSpend.toFixed(0)}`}
                            </span>
                            <span className="text-xs text-muted-foreground">/ day</span>
                        </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground max-w-[150px]">
                        Based on forecast
                        of <b>₴{currentForecast.toFixed(0)}</b> for {new Date(targetPoint!.date).toLocaleString('default', {month: 'long'})}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Forecast Usage</span>
                        <span
                            className={`font-medium ${isDangerState ? "text-red-500" : isWarningState ? "text-yellow-600" : "text-slate-700"}`}>
                            {budgetUsage.toFixed(0)}%
                        </span>
                    </div>

                    <Progress
                        value={budgetUsage}
                        className={cn("h-2", progressColorClass)}
                    />

                    <p className="text-xs text-muted-foreground pt-1">
                        Spent ₴{monthlyExpense.toFixed(0)} of ₴{currentForecast.toFixed(0)}.
                    </p>
                </div>

                {isBudgetExceeded && (
                    <div
                        className="flex items-start gap-2 p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-100">
                        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5"/>
                        <p>You have exceeded the predicted budget. Try to cut down expenses.</p>
                    </div>
                )}

                {!isDangerState && isLowBalance && (
                    <div
                        className="flex items-start gap-2 p-3 bg-yellow-50 text-yellow-700 rounded-md text-sm border border-yellow-100">
                        <Info className="h-5 w-5 shrink-0 mt-0.5"/>
                        <p>Warning: Your current balance is lower than remaining predicted expenses.</p>
                    </div>
                )}

                {!isDangerState && !isLowBalance && isHighUsage && (
                    <div
                        className="flex items-start gap-2 p-3 bg-yellow-50 text-yellow-700 rounded-md text-sm border border-yellow-100">
                        <Info className="h-5 w-5 shrink-0 mt-0.5"/>
                        <p>You have used {budgetUsage.toFixed(0)}% of your forecast. Be careful with spending.</p>
                    </div>
                )}

                {!isDangerState && !isWarningState && (
                    <div
                        className="flex items-start gap-2 p-3 bg-green-50 text-green-700 rounded-md text-sm border border-green-100">
                        <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5"/>
                        <p>Great! You are on track. Your balance covers the predicted expenses.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function SparklesIcon({className}: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path
                d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 21l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            <path d="M5 3v4"/>
            <path d="M9 5h4"/>
            <path d="M19 16v4"/>
            <path d="M17 18h4"/>
        </svg>
    )
}