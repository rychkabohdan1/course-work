"use client";

import {OverviewChart} from "@/components/dashboard/overview-chart";
import {CategoryPieChart} from "@/components/analytics/category-pie-chart";
import {MonthlyBarChart} from "@/components/analytics/monthly-bar-chart";
import {Calendar as CalendarIcon, Loader2} from "lucide-react";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useAnalyticsData} from "@/hooks/use-analytics-data";


export default function AnalyticsPage() {
    const {
        forecast,
        forecastMonths,
        setForecastMonths,
        safeTransactions,
        isTxLoading,
        isForecastLoading,
    } = useAnalyticsData();

    if (isTxLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-8 pb-10 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Analytics & Forecasts</h2>
                    <p className="text-muted-foreground mt-1">Deep dive into your financial data and future trends.</p>
                </div>
            </div>

            <Card className="shadow-sm border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between border-b bg-slate-50/50 py-4">
                    <div className="space-y-1">
                        <CardTitle>AI Expense Forecast</CardTitle>
                        <p className="text-sm text-muted-foreground">Predictive analysis based on your spending
                            habits</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select value={forecastMonths} onValueChange={setForecastMonths}>
                            <SelectTrigger className="w-[140px] bg-white">
                                <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground"/>
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="3">3 Months</SelectItem>
                                <SelectItem value="6">6 Months</SelectItem>
                                <SelectItem value="12">12 Months</SelectItem>
                                <SelectItem value="24">24 Months</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent className="pl-2 pt-6">
                    {isForecastLoading ? (
                        <div className="h-[400px] flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                        </div>
                    ) : forecast && forecast.length > 0 ? (
                        <div className="h-[400px] w-full">
                            <OverviewChart data={forecast}/>
                        </div>
                    ) : (
                        <div
                            className="h-[400px] flex flex-col items-center justify-center text-muted-foreground bg-slate-50 rounded-md border border-dashed border-slate-200 m-4">
                            <p>Not enough data to generate a forecast.</p>
                            <p className="text-xs mt-2">Try adding more transactions or retraining the model in
                                settings.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-1">
                <MonthlyBarChart transactions={safeTransactions}/>
            </div>

            <div className="grid gap-6 md:grid-cols-1">
                <CategoryPieChart transactions={safeTransactions}/>
            </div>
        </div>
    );
}