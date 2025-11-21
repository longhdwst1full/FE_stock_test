"use client";

import { useState, useEffect } from "react";

interface OrderBookLevel {
  price: number;
  volume: number;
  orders: number;
}

interface OrderBookProps {
  symbol: string;
  currentPrice: number;
  previousClose: number;
}

export default function OrderBook({
  symbol,
  currentPrice,
  previousClose,
}: OrderBookProps) {
  const [bidLevels, setBidLevels] = useState<OrderBookLevel[]>([]);
  const [askLevels, setAskLevels] = useState<OrderBookLevel[]>([]);

  // Generate fake order book data
  useEffect(() => {
    const generateOrderBook = () => {
      const ceiling = previousClose * 1.07;
      const floor = previousClose * 0.93;

      // Generate 10 bid levels (below current price)
      const bids: OrderBookLevel[] = [];
      for (let i = 0; i < 10; i++) {
        const price = currentPrice - (i + 1) * 100;
        if (price >= floor) {
          bids.push({
            price: Math.round(price / 10) * 10,
            volume: Math.floor(Math.random() * 500000) + 10000,
            orders: Math.floor(Math.random() * 50) + 5,
          });
        }
      }

      // Generate 10 ask levels (above current price)
      const asks: OrderBookLevel[] = [];
      for (let i = 0; i < 10; i++) {
        const price = currentPrice + (i + 1) * 100;
        if (price <= ceiling) {
          asks.push({
            price: Math.round(price / 10) * 10,
            volume: Math.floor(Math.random() * 500000) + 10000,
            orders: Math.floor(Math.random() * 50) + 5,
          });
        }
      }

      setBidLevels(bids);
      setAskLevels(asks);
    };

    generateOrderBook();
    const interval = setInterval(generateOrderBook, 3000);
    return () => clearInterval(interval);
  }, [currentPrice, previousClose]);

  const maxBidVolume = Math.max(...bidLevels.map((l) => l.volume), 1);
  const maxAskVolume = Math.max(...askLevels.map((l) => l.volume), 1);

  const getPriceColor = (price: number) => {
    if (price >= previousClose * 1.069)
      return "text-purple-600 dark:text-purple-400";
    if (price <= previousClose * 0.931)
      return "text-cyan-600 dark:text-cyan-400";
    if (price === previousClose) return "text-yellow-600 dark:text-yellow-400";
    if (price > previousClose) return "text-green-600 dark:text-green-400";
    return "text-red-600 dark:text-red-400";
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(2)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(0)}K`;
    return vol.toString();
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
          Sổ lệnh - {symbol}
        </h3>
      </div>

      <div className="p-3">
        {/* Header */}
        <div className="grid grid-cols-4 gap-2 text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
          <div className="text-left">Giá</div>
          <div className="text-right">KL</div>
          <div className="text-right">Tổng KL</div>
          <div className="text-right">Lệnh</div>
        </div>

        {/* Ask Levels (Sell orders - reversed to show highest first) */}
        <div className="space-y-1 mb-3">
          {[...askLevels]
            .reverse()
            .slice(0, 10)
            .map((level, idx) => {
              const percentage = (level.volume / maxAskVolume) * 100;
              const cumulativeVolume = askLevels
                .slice(0, askLevels.length - idx)
                .reduce((sum, l) => sum + l.volume, 0);

              return (
                <div
                  key={`ask-${idx}`}
                  className="relative grid grid-cols-4 gap-2 text-xs py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  {/* Background bar */}
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-red-100 dark:bg-red-900/30 rounded"
                    style={{ width: `${percentage}%` }}
                  ></div>

                  <div
                    className={`relative font-semibold ${getPriceColor(
                      level.price
                    )}`}
                  >
                    {level.price.toLocaleString("vi-VN")}
                  </div>
                  <div className="relative text-right text-gray-900 dark:text-white font-medium">
                    {formatVolume(level.volume)}
                  </div>
                  <div className="relative text-right text-gray-600 dark:text-gray-400">
                    {formatVolume(cumulativeVolume)}
                  </div>
                  <div className="relative text-right text-gray-600 dark:text-gray-400">
                    {level.orders}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Current Price */}
        <div className="py-3 my-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg border-2 border-blue-500">
          <div className="text-center">
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Giá khớp
            </div>
            <div className={`text-lg font-bold ${getPriceColor(currentPrice)}`}>
              {currentPrice.toLocaleString("vi-VN")}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {currentPrice > previousClose
                ? "↑"
                : currentPrice < previousClose
                ? "↓"
                : "−"}{" "}
              {(((currentPrice - previousClose) / previousClose) * 100).toFixed(
                2
              )}
              %
            </div>
          </div>
        </div>

        {/* Bid Levels (Buy orders) */}
        <div className="space-y-1 mt-3">
          {bidLevels.slice(0, 10).map((level, idx) => {
            const percentage = (level.volume / maxBidVolume) * 100;
            const cumulativeVolume = bidLevels
              .slice(0, idx + 1)
              .reduce((sum, l) => sum + l.volume, 0);

            return (
              <div
                key={`bid-${idx}`}
                className="relative grid grid-cols-4 gap-2 text-xs py-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
              >
                {/* Background bar */}
                <div
                  className="absolute right-0 top-0 bottom-0 bg-green-100 dark:bg-green-900/30 rounded"
                  style={{ width: `${percentage}%` }}
                ></div>

                <div
                  className={`relative font-semibold ${getPriceColor(
                    level.price
                  )}`}
                >
                  {level.price.toLocaleString("vi-VN")}
                </div>
                <div className="relative text-right text-gray-900 dark:text-white font-medium">
                  {formatVolume(level.volume)}
                </div>
                <div className="relative text-right text-gray-600 dark:text-gray-400">
                  {formatVolume(cumulativeVolume)}
                </div>
                <div className="relative text-right text-gray-600 dark:text-gray-400">
                  {level.orders}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-gray-600 dark:text-gray-400">Tổng KL Mua</div>
            <div className="text-green-600 dark:text-green-400 font-bold">
              {formatVolume(bidLevels.reduce((sum, l) => sum + l.volume, 0))}
            </div>
          </div>
          <div className="text-right">
            <div className="text-gray-600 dark:text-gray-400">Tổng KL Bán</div>
            <div className="text-red-600 dark:text-red-400 font-bold">
              {formatVolume(askLevels.reduce((sum, l) => sum + l.volume, 0))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
