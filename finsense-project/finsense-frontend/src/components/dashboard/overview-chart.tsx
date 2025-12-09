"use client";

import {ForecastDataPoint} from "@/types";

import {
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    ComposedChart,
    Area
} from "recharts";

import {format} from "date-fns";

interface OverviewChartProps {
    data: ForecastDataPoint[];
}

export function OverviewChart({data}: OverviewChartProps) {
    const interval = data.length > 12 ? "preserveStartEnd" : 0;

    return (
        <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={data} margin={{top: 10, right: 10, left: 10, bottom: 0}}>
                <defs>
                    <linearGradient id="fillForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0"/>

                <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => format(new Date(value), "MMM yyyy")}
                    interval={interval}
                    padding={{left: 10, right: 10}}
                />

                <YAxis
                    stroke="#64748B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `₴${value}`}
                    width={60}
                />

                <Tooltip
                    contentStyle={{
                        backgroundColor: "#fff",
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                    }}
                    labelStyle={{color: "#1e293b", fontWeight: "bold", marginBottom: "4px"}}
                    labelFormatter={(label) => format(new Date(label), "MMMM d, yyyy")}
                    formatter={(value: number, name: string) => {
                        const formattedValue = new Intl.NumberFormat('uk-UA', {
                            style: 'currency',
                            currency: 'UAH',
                            maximumFractionDigits: 0
                        }).format(value);

                        let displayName = name;
                        if (name === "predicted_amount") displayName = "Forecast";
                        if (name === "lower_bound") displayName = "Minimum";
                        if (name === "upper_bound") displayName = "Maximum";

                        return [formattedValue, displayName];
                    }}
                />

                <Area
                    type="monotone"
                    dataKey={(d) => [d.lower_bound, d.upper_bound]}
                    stroke="none"
                    fill="#93C5FD"
                    fillOpacity={0.25}
                    name="Confidence Range"
                    tooltipType="none"
                />

                <Line
                    type="monotone"
                    dataKey="lower_bound"
                    stroke="#10B981"
                    strokeWidth={0}
                    dot={false}
                    activeDot={{r: 4, fill: "#10B981"}}
                    name="Minimum"
                />

                <Line
                    type="monotone"
                    dataKey="upper_bound"
                    stroke="#EF4444"
                    strokeWidth={0}
                    dot={false}
                    activeDot={{r: 4, fill: "#EF4444"}}
                    name="Maximum"
                />

                <Line
                    type="monotone"
                    dataKey="predicted_amount"
                    stroke="#2563EB"
                    strokeWidth={3}
                    dot={{r: 4, fill: "#2563EB", strokeWidth: 2, stroke: "#fff"}}
                    activeDot={{r: 6, strokeWidth: 0}}
                    name="Forecast"
                />

            </ComposedChart>
        </ResponsiveContainer>
    );
}