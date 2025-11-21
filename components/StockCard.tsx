"use client";

import Link from "next/link";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Stock {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  sector: string;
}

interface StockCardProps {
  stock: Stock;
}

export default function StockCard({ stock }: StockCardProps) {
  const isPositive = stock.change >= 0;
  const priceColor = isPositive ? "text-success" : "text-danger";
  const bgColor = isPositive
    ? "bg-green-50 dark:bg-green-900/20"
    : "bg-red-50 dark:bg-red-900/20";

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("vi-VN").format(num);
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1000000) {
      return `${(vol / 1000000).toFixed(2)}M`;
    } else if (vol >= 1000) {
      return `${(vol / 1000).toFixed(2)}K`;
    }
    return vol.toString();
  };

  return (
    <Link href={`/stock/${stock.symbol}`}>
      <div className="stock-card bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 cursor-pointer transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {stock.symbol}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {stock.name}
            </p>
          </div>
          <span className="px-2 py-1 text-xs rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
            {stock.sector}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatNumber(stock.currentPrice)}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              VND
            </span>
          </div>

          <div
            className={`flex items-center space-x-2 ${bgColor} rounded-lg px-3 py-2`}
          >
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : (
              <TrendingDown className="w-4 h-4 text-danger" />
            )}
            <span className={`font-semibold ${priceColor}`}>
              {isPositive ? "+" : ""}
              {formatNumber(stock.change)}
            </span>
            <span className={`font-semibold ${priceColor}`}>
              ({isPositive ? "+" : ""}
              {stock.changePercent.toFixed(2)}%)
            </span>
          </div>

          <div className="flex justify-between text-sm pt-2 border-t border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">KL</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatVolume(stock.volume)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
