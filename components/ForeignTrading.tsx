"use client";

import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface ForeignTrade {
  date: string;
  buyVolume: number;
  buyValue: number;
  sellVolume: number;
  sellValue: number;
  netVolume: number;
  netValue: number;
}

interface ForeignTradingProps {
  symbol: string;
}

export default function ForeignTrading({ symbol }: ForeignTradingProps) {
  const [trades, setTrades] = useState<ForeignTrade[]>([]);
  const [timeRange, setTimeRange] = useState<"1D" | "1W" | "1M">("1W");

  useEffect(() => {
    // Generate fake foreign trading data
    const generateData = () => {
      const days = timeRange === "1D" ? 1 : timeRange === "1W" ? 7 : 30;
      const data: ForeignTrade[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const buyVolume = Math.floor(Math.random() * 500000) + 50000;
        const sellVolume = Math.floor(Math.random() * 500000) + 50000;
        const avgPrice = 50000 + Math.random() * 50000;

        data.push({
          date: date.toISOString().split("T")[0],
          buyVolume,
          buyValue: buyVolume * avgPrice,
          sellVolume,
          sellValue: sellVolume * avgPrice,
          netVolume: buyVolume - sellVolume,
          netValue: (buyVolume - sellVolume) * avgPrice,
        });
      }

      setTrades(data);
    };

    generateData();
  }, [symbol, timeRange]);

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)}B`;
    }
    if (Math.abs(num) >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    }
    return num.toFixed(0);
  };

  const totalNetVolume = trades.reduce((sum, t) => sum + t.netVolume, 0);
  const totalNetValue = trades.reduce((sum, t) => sum + t.netValue, 0);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Giao dịch Khối ngoại - {symbol}
          </h3>
          <div className="flex space-x-1">
            {(["1D", "1W", "1M"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                  timeRange === range
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-3">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg p-3 border border-green-200 dark:border-green-700">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  NN Mua ròng
                </div>
                <div
                  className={`text-lg font-bold ${
                    totalNetVolume > 0
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-600"
                  }`}
                >
                  {totalNetVolume > 0 ? "+" : ""}
                  {formatNumber(totalNetVolume)}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {totalNetValue > 0 ? "+" : ""}
                  {formatNumber(totalNetValue)} VNĐ
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 rounded-lg p-3 border border-red-200 dark:border-red-700">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  NN Bán ròng
                </div>
                <div
                  className={`text-lg font-bold ${
                    totalNetVolume < 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-gray-600"
                  }`}
                >
                  {totalNetVolume < 0 ? "" : ""}
                  {formatNumber(Math.abs(totalNetVolume))}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {formatNumber(Math.abs(totalNetValue))} VNĐ
                </div>
              </div>
              <TrendingDown className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        {/* Trading Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-2 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                  Ngày
                </th>
                <th className="px-2 py-2 text-right font-semibold text-green-600 dark:text-green-400">
                  Mua (KL)
                </th>
                <th className="px-2 py-2 text-right font-semibold text-red-600 dark:text-red-400">
                  Bán (KL)
                </th>
                <th className="px-2 py-2 text-right font-semibold text-blue-600 dark:text-blue-400">
                  Mua-Bán
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {trades.map((trade, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-2 py-2 text-gray-900 dark:text-white font-medium">
                    {new Date(trade.date).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <div className="text-green-600 dark:text-green-400 font-semibold">
                      {formatNumber(trade.buyVolume)}
                    </div>
                    <div className="text-gray-500 text-[10px]">
                      {formatNumber(trade.buyValue)}
                    </div>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <div className="text-red-600 dark:text-red-400 font-semibold">
                      {formatNumber(trade.sellVolume)}
                    </div>
                    <div className="text-gray-500 text-[10px]">
                      {formatNumber(trade.sellValue)}
                    </div>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <div
                      className={`font-bold ${
                        trade.netVolume > 0
                          ? "text-green-600 dark:text-green-400"
                          : trade.netVolume < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-yellow-600 dark:text-yellow-400"
                      }`}
                    >
                      {trade.netVolume > 0 ? "+" : ""}
                      {formatNumber(trade.netVolume)}
                    </div>
                    <div className="text-gray-500 text-[10px]">
                      {trade.netValue > 0 ? "+" : ""}
                      {formatNumber(trade.netValue)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Chart visualization */}
        <div className="mt-4 h-24 flex items-end space-x-1">
          {trades.map((trade, idx) => {
            const maxAbsNet = Math.max(
              ...trades.map((t) => Math.abs(t.netVolume))
            );
            const height = (Math.abs(trade.netVolume) / maxAbsNet) * 100;

            return (
              <div
                key={idx}
                className="flex-1 flex flex-col justify-end items-center group relative"
              >
                <div
                  className={`w-full rounded-t transition-all duration-300 ${
                    trade.netVolume > 0
                      ? "bg-green-500 dark:bg-green-600 group-hover:bg-green-600"
                      : trade.netVolume < 0
                      ? "bg-red-500 dark:bg-red-600 group-hover:bg-red-600"
                      : "bg-gray-400 dark:bg-gray-600"
                  }`}
                  style={{ height: `${height}%` }}
                >
                  {/* Tooltip */}
                  <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                    {new Date(trade.date).toLocaleDateString("vi-VN")}
                    <br />
                    {trade.netVolume > 0 ? "+" : ""}
                    {formatNumber(trade.netVolume)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
