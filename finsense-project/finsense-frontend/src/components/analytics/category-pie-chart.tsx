"use client";

import {useMemo} from "react";
import {Transaction, TransactionType} from "@/types";
import {PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend} from "recharts";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

interface CategoryPieChartProps {
    transactions: Transaction[];
}

// Палітра кольорів для категорій (синьо-блакитна гама)
const COLORS = [
    "#2563EB", // Primary Blue
    "#3B82F6", // Blue 500
    "#60A5FA", // Blue 400
    "#93C5FD", // Blue 300
    "#0F172A", // Slate 900
    "#334155", // Slate 700
    "#64748B", // Slate 500
    "#94A3B8", // Slate 400
];

export function CategoryPieChart({transactions}: CategoryPieChartProps) {
    const data = useMemo(() => {
        // 1. Фільтруємо тільки витрати
        const expenses = transactions.filter((t) => t.type === TransactionType.EXPENSE);

        // 2. Групуємо по категоріях
        const grouped = expenses.reduce((acc, t) => {
            const categoryName = t.category?.name || "Uncategorized";
            if (!acc[categoryName]) {
                acc[categoryName] = 0;
            }
            acc[categoryName] += t.amount;
            return acc;
        }, {} as Record<string, number>);

        // 3. Перетворюємо в масив для Recharts
        return Object.entries(grouped)
            .map(([name, value]) => ({name, value}))
            .sort((a, b) => b.value - a.value); // Сортуємо від найбільшого
    }, [transactions]);

    if (data.length === 0) {
        return (
            <Card className="col-span-4 h-[400px] flex items-center justify-center text-muted-foreground">
                No expense data available for analysis.
            </Card>
        );
    }

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Expenses by Category</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={80} // Робить графік "пончиком" (Donut Chart)
                                outerRadius={110}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0}/>
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number) => `₴${value.toFixed(2)}`}
                                contentStyle={{
                                    backgroundColor: "#fff",
                                    borderRadius: "8px",
                                    border: "1px solid #e2e8f0"
                                }}
                            />
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}