"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import StockTableRow from "@/components/StockTableRow";
import MarketHeatmap from "@/components/MarketHeatmap";
import OrderBook from "@/components/OrderBook";
import stocksData from "@/data/stocks.json";
import { Filter, Download, Settings, RefreshCw, Pin } from "lucide-react";

export default function TradingPage() {
  const [stocks, setStocks] = useState(stocksData.stocks);
  const [priceFlashes, setPriceFlashes] = useState<
    Record<string, "up" | "down" | "none">
  >({});
  const [selectedExchange, setSelectedExchange] = useState<
    "all" | "HOSE" | "HNX" | "UPCOM"
  >("HOSE");
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Realistic stock price simulation - like real trading floor
  useEffect(() => {
    if (!autoRefresh) return;

    // Update different stocks at different intervals for more realistic feel
    const intervals: NodeJS.Timeout[] = [];

    // Main fast update - updates random stocks every 500-1500ms
    const fastInterval = setInterval(() => {
      setStocks((prevStocks) => {
        const newFlashes: Record<string, "up" | "down" | "none"> = {};

        const updatedStocks = prevStocks.map((stock) => {
          // Only update 30-60% of stocks each tick for realistic feel
          const shouldUpdate = Math.random() > 0.5;
          if (!shouldUpdate) return stock;

          // Different volatility for different price ranges
          let volatility = 0.3; // Default 0.3%
          if (stock.currentPrice > 100000) volatility = 0.2; // Large cap - less volatile
          if (stock.currentPrice < 20000) volatility = 0.5; // Small cap - more volatile

          // Random tick up or down (Vietnamese stock: 0.01 increments)
          const tickSize = stock.currentPrice < 50000 ? 10 : 50;
          const maxTicks = Math.floor(
            (stock.currentPrice * volatility) / 100 / tickSize
          );
          const randomTicks = Math.floor((Math.random() - 0.5) * 2 * maxTicks);
          const newPrice = stock.currentPrice + randomTicks * tickSize;

          // Ensure price stays within ceiling/floor limits
          const ceiling = stock.previousClose * 1.07;
          const floor = stock.previousClose * 0.93;
          const boundedPrice = Math.max(floor, Math.min(ceiling, newPrice));

          // Calculate changes
          const priceChange = boundedPrice - stock.previousClose;
          const percentChange = (priceChange / stock.previousClose) * 100;

          // Determine flash direction
          if (boundedPrice > stock.currentPrice) {
            newFlashes[stock.symbol] = "up";
          } else if (boundedPrice < stock.currentPrice) {
            newFlashes[stock.symbol] = "down";
          }

          // Update high/low prices
          const newHigh = Math.max(stock.highPrice, boundedPrice);
          const newLow = Math.min(stock.lowPrice, boundedPrice);

          // Realistic volume increase (varies by trade)
          const volumeIncrease = Math.floor(Math.random() * 50000) + 1000;

          return {
            ...stock,
            currentPrice: Math.round(boundedPrice),
            change: Math.round(priceChange),
            changePercent: parseFloat(percentChange.toFixed(2)),
            highPrice: newHigh,
            lowPrice: newLow,
            volume: stock.volume + volumeIncrease,
          };
        });

        setPriceFlashes(newFlashes);
        setTimeout(() => setPriceFlashes({}), 600);

        return updatedStocks;
      });
    }, 800 + Math.random() * 400); // Random interval 800-1200ms

    intervals.push(fastInterval);

    // Periodic larger movements - every 3-5 seconds
    const largeMovementInterval = setInterval(() => {
      setStocks((prevStocks) => {
        const newFlashes: Record<string, "up" | "down" | "none"> = {};

        // Pick 1-3 random stocks for larger movement
        const numStocksToMove = Math.floor(Math.random() * 3) + 1;
        const stockIndices = new Set<number>();
        while (stockIndices.size < numStocksToMove) {
          stockIndices.add(Math.floor(Math.random() * prevStocks.length));
        }

        const updatedStocks = prevStocks.map((stock, index) => {
          if (!stockIndices.has(index)) return stock;

          // Larger movement: 0.5% - 2%
          const largeChange = (Math.random() - 0.5) * 3;
          const newPrice = stock.currentPrice * (1 + largeChange / 100);

          const ceiling = stock.previousClose * 1.07;
          const floor = stock.previousClose * 0.93;
          const boundedPrice = Math.max(floor, Math.min(ceiling, newPrice));

          const priceChange = boundedPrice - stock.previousClose;
          const percentChange = (priceChange / stock.previousClose) * 100;

          if (boundedPrice > stock.currentPrice) {
            newFlashes[stock.symbol] = "up";
          } else if (boundedPrice < stock.currentPrice) {
            newFlashes[stock.symbol] = "down";
          }

          const newHigh = Math.max(stock.highPrice, boundedPrice);
          const newLow = Math.min(stock.lowPrice, boundedPrice);
          const volumeSpike = Math.floor(Math.random() * 200000) + 50000;

          return {
            ...stock,
            currentPrice: Math.round(boundedPrice),
            change: Math.round(priceChange),
            changePercent: parseFloat(percentChange.toFixed(2)),
            highPrice: newHigh,
            lowPrice: newLow,
            volume: stock.volume + volumeSpike,
          };
        });

        setPriceFlashes(newFlashes);
        setTimeout(() => setPriceFlashes({}), 600);

        return updatedStocks;
      });
    }, 3000 + Math.random() * 2000); // Every 3-5 seconds

    intervals.push(largeMovementInterval);

    return () => {
      intervals.forEach((interval) => clearInterval(interval));
    };
  }, [autoRefresh]);

  const filteredStocks =
    selectedExchange === "all"
      ? stocks
      : stocks.filter((s) => s.exchange === selectedExchange);

  const marketStats = {
    total: filteredStocks.length,
    up: filteredStocks.filter((s) => s.change > 0).length,
    down: filteredStocks.filter((s) => s.change < 0).length,
    unchanged: filteredStocks.filter((s) => s.change === 0).length,
    ceiling: filteredStocks.filter(
      (s) => s.currentPrice >= s.previousClose * 1.069
    ).length,
    floor: filteredStocks.filter(
      (s) => s.currentPrice <= s.previousClose * 0.931
    ).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-4">
        {/* Market Heatmap */}
        <div className="mb-4">
          <MarketHeatmap stocks={stocks} />
        </div>

        {/* Header Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Bảng giá
              </h1>

              {/* Exchange Tabs */}
              <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {["HOSE", "HNX", "UPCOM", "all"].map((exchange) => (
                  <button
                    key={exchange}
                    onClick={() => setSelectedExchange(exchange as any)}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                      selectedExchange === exchange
                        ? "bg-red-600 text-white shadow-md"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {exchange === "all" ? "Tất cả" : exchange}
                  </button>
                ))}
              </div>

              {/* Market Stats */}
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    Tổng:
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {marketStats.total}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-purple-600 dark:text-purple-400">
                    TC:
                  </span>
                  <span className="font-semibold text-purple-600 dark:text-purple-400">
                    {marketStats.ceiling}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-green-600 dark:text-green-400">
                    Tăng:
                  </span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    {marketStats.up}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-yellow-600 dark:text-yellow-400">
                    Ref:
                  </span>
                  <span className="font-semibold text-yellow-600 dark:text-yellow-400">
                    {marketStats.unchanged}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-red-600 dark:text-red-400">Giảm:</span>
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    {marketStats.down}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-cyan-600 dark:text-cyan-400">Sàn:</span>
                  <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                    {marketStats.floor}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`p-2 rounded-lg transition-all ${
                  autoRefresh
                    ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
                title={
                  autoRefresh ? "Tắt tự động cập nhật" : "Bật tự động cập nhật"
                }
              >
                <RefreshCw
                  className={`w-5 h-5 ${autoRefresh ? "animate-spin" : ""}`}
                />
              </button>
              <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                <Filter className="w-5 h-5" />
              </button>
              <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                <Download className="w-5 h-5" />
              </button>
              <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content: Stock Table + Order Book */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Stock Table - Takes 2/3 width */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 dark:bg-gray-700 sticky top-0 z-20">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300 sticky left-0 bg-gray-100 dark:bg-gray-700 z-30">
                        CK
                      </th>
                      <th
                        colSpan={3}
                        className="px-3 py-3 text-center font-semibold text-gray-700 dark:text-gray-300 border-b-2 border-gray-300 dark:border-gray-600"
                      >
                        Tham chiếu
                      </th>
                      <th
                        colSpan={6}
                        className="px-3 py-3 text-center font-semibold text-green-700 dark:text-green-400 border-b-2 border-green-300 dark:border-green-600"
                      >
                        Khớp lệnh
                      </th>
                      <th
                        colSpan={2}
                        className="px-3 py-3 text-center font-semibold text-gray-700 dark:text-gray-300 border-b-2 border-gray-300 dark:border-gray-600"
                      >
                        Khớp
                      </th>
                      <th
                        colSpan={6}
                        className="px-3 py-3 text-center font-semibold text-red-700 dark:text-red-400 border-b-2 border-red-300 dark:border-red-600"
                      >
                        Bên bán
                      </th>
                      <th
                        colSpan={4}
                        className="px-3 py-3 text-center font-semibold text-gray-700 dark:text-gray-300 border-b-2 border-gray-300 dark:border-gray-600"
                      >
                        Tổng hợp
                      </th>
                      <th
                        colSpan={3}
                        className="px-3 py-3 text-center font-semibold text-gray-700 dark:text-gray-300 border-b-2 border-gray-300 dark:border-gray-600"
                      >
                        NN
                      </th>
                    </tr>
                    <tr className="text-xs">
                      <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400 sticky left-0 bg-gray-100 dark:bg-gray-700 z-30">
                        <Pin className="w-3 h-3 inline" />
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-purple-600 dark:text-purple-400">
                        Trần
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-cyan-600 dark:text-cyan-400">
                        Sàn
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-yellow-600 dark:text-yellow-400">
                        TC
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 3
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 3
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 2
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 2
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 1
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 1
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-900 dark:text-white">
                        Giá
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-900 dark:text-white">
                        KL
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        +/-
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        +/- (%)
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 1
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 1
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 2
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 2
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Giá 3
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        KL 3
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Tổng KL
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Cao
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Thấp
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        TB
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        NN mua
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        NN bán
                      </th>
                      <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                        Room
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStocks.map((stock) => (
                      <StockTableRow
                        key={stock.id}
                        stock={stock}
                        priceFlash={priceFlashes[stock.symbol] || "none"}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Order Book Sidebar - Takes 1/3 width */}
          <div className="lg:col-span-1">
            <OrderBook
              symbol={filteredStocks[0]?.symbol || "VNM"}
              currentPrice={filteredStocks[0]?.currentPrice || 0}
              previousClose={filteredStocks[0]?.previousClose || 0}
            />
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-100 dark:bg-purple-900/30 border-2 border-purple-600 rounded"></div>
              <span className="text-gray-700 dark:text-gray-300">Giá trần</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 border-2 border-green-600 rounded"></div>
              <span className="text-gray-700 dark:text-gray-300">Giá tăng</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-100 dark:bg-yellow-900/30 border-2 border-yellow-600 rounded"></div>
              <span className="text-gray-700 dark:text-gray-300">
                Giá tham chiếu
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-600 rounded"></div>
              <span className="text-gray-700 dark:text-gray-300">Giá giảm</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-cyan-100 dark:bg-cyan-900/30 border-2 border-cyan-600 rounded"></div>
              <span className="text-gray-700 dark:text-gray-300">Giá sàn</span>
            </div>
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300">
                Cập nhật mỗi 2 giây
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
