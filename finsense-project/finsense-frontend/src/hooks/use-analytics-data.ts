"use client";

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {api} from "@/lib/api";
import {ForecastDataPoint} from "@/types";
import {useTransactions} from "@/hooks/use-transactions";

export function useAnalyticsData() {
    const [forecastMonths, setForecastMonths] = useState("6");
    const {transactions, isLoading: isTxLoading} = useTransactions();
    const safeTransactions = transactions || [];

    const {data: forecast, isLoading: isForecastLoading} = useQuery<ForecastDataPoint[]>({
        queryKey: ["forecast", forecastMonths],
        queryFn: async () => {
            const res = await api.get(`/ml/forecast?months=${forecastMonths}`);
            return res.data;
        },
        enabled: safeTransactions.length > 0,
    });

    return {
        forecast,
        forecastMonths,
        setForecastMonths,
        safeTransactions,
        isTxLoading,
        isForecastLoading,
    };
}