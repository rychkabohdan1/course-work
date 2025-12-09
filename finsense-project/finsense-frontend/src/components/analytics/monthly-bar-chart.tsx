"use client";

import {useMemo} from "react";
import {Transaction, TransactionType} from "@/types";
import {BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from "recharts";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {format} from "date-fns";

interface MonthlyBarChartProps {
    transactions: Transaction[];
}

export function MonthlyBarChart({transactions}: MonthlyBarChartProps) {
    const data = useMemo(() => {
        const grouped = transactions.reduce((acc, t) => {
            const date = new Date(t.timestamp);
            const key = format(date, "yyyy-MM"); // Ключ для сортування
            const label = format(date, "MMM yyyy"); // Гарна назва для осі X

            if (!acc[key]) {
                acc[key] = {name: label, income: 0, expense: 0, dateKey: key};
            }

            if (t.type === TransactionType.INCOME) {
                acc[key].income += t.amount;
            } else if (t.type === TransactionType.EXPENSE) {
                acc[key].expense += t.amount;
            }
            return acc;
        }, {} as Record<string, { name: string; income: number; expense: number; dateKey: string }>);

        return Object.values(grouped).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    }, [transactions]);

    return (
        <Card className="col-span-4 lg:col-span-3">
            <CardHeader>
                <CardTitle>Monthly Income vs Expenses</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0"/>
                            <XAxis
                                dataKey="name"
                                stroke="#64748B"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#64748B"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `₴${value}`}
                            />
                            <Tooltip
                                cursor={{fill: '#F1F5F9'}}
                                contentStyle={{
                                    backgroundColor: "#fff",
                                    borderRadius: "8px",
                                    border: "1px solid #e2e8f0"
                                }}
                                formatter={(value: number) => `₴${value.toFixed(0)}`}
                            />
                            <Legend/>
                            {/* Використовуємо кольори з Tailwind конфігу */}
                            <Bar dataKey="income" name="Income" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={50}/>
                            <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={50}/>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}