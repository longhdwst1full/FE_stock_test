"use client";

import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Stock {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  sector: string;
}

interface MarketHeatmapProps {
  stocks: Stock[];
}

export default function MarketHeatmap({ stocks }: MarketHeatmapProps) {
  const [hoveredStock, setHoveredStock] = useState<string | null>(null);

  // Calculate size based on market cap (relative to total)
  const totalMarketCap = stocks.reduce((sum, s) => sum + s.marketCap, 0);

  const getStockSize = (stock: Stock) => {
    const percentage = (stock.marketCap / totalMarketCap) * 100;
    return Math.max(percentage, 1); // Minimum 1% to be visible
  };

  const getColorByChange = (changePercent: number) => {
    if (changePercent >= 6.5) return "bg-purple-600"; // Ceiling
    if (changePercent >= 5) return "bg-purple-500";
    if (changePercent >= 3) return "bg-green-600";
    if (changePercent >= 2) return "bg-green-500";
    if (changePercent >= 1) return "bg-green-400";
    if (changePercent > 0) return "bg-green-300";
    if (changePercent === 0) return "bg-yellow-500"; // Reference
    if (changePercent > -1) return "bg-red-300";
    if (changePercent > -2) return "bg-red-400";
    if (changePercent > -3) return "bg-red-500";
    if (changePercent > -5) return "bg-red-600";
    if (changePercent > -6.5) return "bg-purple-500";
    return "bg-cyan-600"; // Floor
  };

  const getTextColor = (changePercent: number) => {
    if (Math.abs(changePercent) > 2) return "text-white";
    return "text-gray-900";
  };

  // Group by sector
  const groupedBySector = stocks.reduce((acc, stock) => {
    if (!acc[stock.sector]) {
      acc[stock.sector] = [];
    }
    acc[stock.sector].push(stock);
    return acc;
  }, {} as Record<string, Stock[]>);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Bản đồ nhiệt thị trường
        </h3>
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-purple-600 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Trần</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Tăng</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Ref</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Giảm</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-cyan-600 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">Sàn</span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="space-y-3">
        {Object.entries(groupedBySector).map(([sector, sectorStocks]) => (
          <div key={sector}>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              {sector}
            </div>
            <div className="flex flex-wrap gap-1">
              {sectorStocks.map((stock) => {
                const size = getStockSize(stock);
                const isHovered = hoveredStock === stock.symbol;

                return (
                  <div
                    key={stock.id}
                    style={{
                      flexBasis: `${size}%`,
                      minWidth: "60px",
                      height: isHovered ? "120px" : "80px",
                    }}
                    className={`
                      ${getColorByChange(stock.changePercent)} 
                      ${getTextColor(stock.changePercent)}
                      rounded-lg p-2 cursor-pointer
                      transition-all duration-300 ease-out
                      hover:scale-105 hover:shadow-lg hover:z-10
                      relative group
                      ${isHovered ? "ring-4 ring-blue-500" : ""}
                    `}
                    onMouseEnter={() => setHoveredStock(stock.symbol)}
                    onMouseLeave={() => setHoveredStock(null)}
                  >
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        <div className="font-bold text-sm truncate">
                          {stock.symbol}
                        </div>
                        <div className="text-xs opacity-90 truncate">
                          {stock.name}
                        </div>
                      </div>

                      <div className="mt-auto">
                        <div className="flex items-center space-x-1">
                          {stock.changePercent > 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : stock.changePercent < 0 ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : null}
                          <span className="font-bold text-sm">
                            {stock.changePercent > 0 ? "+" : ""}
                            {stock.changePercent.toFixed(2)}%
                          </span>
                        </div>
                        <div className="text-xs opacity-80">
                          {stock.currentPrice.toLocaleString("vi-VN")}
                        </div>
                      </div>
                    </div>

                    {/* Hover tooltip */}
                    {isHovered && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-xl z-20 whitespace-nowrap">
                        <div className="font-bold">
                          {stock.symbol} - {stock.name}
                        </div>
                        <div className="mt-1 space-y-1">
                          <div>
                            Giá: {stock.currentPrice.toLocaleString("vi-VN")}
                          </div>
                          <div>
                            Thay đổi: {stock.change > 0 ? "+" : ""}
                            {stock.change.toFixed(0)} (
                            {stock.changePercent > 0 ? "+" : ""}
                            {stock.changePercent.toFixed(2)}%)
                          </div>
                          <div>KL: {(stock.volume / 1000000).toFixed(2)}M</div>
                          <div>
                            Vốn hóa: {(stock.marketCap / 1000000000).toFixed(0)}
                            B
                          </div>
                        </div>
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                          <div className="border-8 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Stats Summary */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-5 gap-4 text-center text-sm">
          <div>
            <div className="text-purple-600 dark:text-purple-400 font-bold text-lg">
              {stocks.filter((s) => s.changePercent >= 6.5).length}
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-xs">Trần</div>
          </div>
          <div>
            <div className="text-green-600 dark:text-green-400 font-bold text-lg">
              {
                stocks.filter(
                  (s) => s.changePercent > 0 && s.changePercent < 6.5
                ).length
              }
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-xs">Tăng</div>
          </div>
          <div>
            <div className="text-yellow-600 dark:text-yellow-400 font-bold text-lg">
              {stocks.filter((s) => s.changePercent === 0).length}
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-xs">
              Tham chiếu
            </div>
          </div>
          <div>
            <div className="text-red-600 dark:text-red-400 font-bold text-lg">
              {
                stocks.filter(
                  (s) => s.changePercent < 0 && s.changePercent > -6.5
                ).length
              }
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-xs">Giảm</div>
          </div>
          <div>
            <div className="text-cyan-600 dark:text-cyan-400 font-bold text-lg">
              {stocks.filter((s) => s.changePercent <= -6.5).length}
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-xs">Sàn</div>
          </div>
        </div>
      </div>
    </div>
  );
}
