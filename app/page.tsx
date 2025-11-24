"use client";

import MarketOverview from "@/components/MarketOverview";
import MarketHeatmap from "@/components/MarketHeatmap";
import Navbar from "@/components/Navbar";
import OrderForm from "@/components/OrderForm";
import StockCard from "@/components/StockCard";
import stocksData from "@/data/stocks.json";
import { Filter, LayoutGrid, List, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

/*
  app/page.tsx - Trang chủ (Home)
  - Mục đích: hiển thị MarketOverview, MarketHeatmap, bảng giá (table/grid), OrderForm và tin tức nổi bật.
  - Luồng dữ liệu: khởi tạo từ `data/stocks.json` rồi mô phỏng cập nhật realtime trên client bằng `useEffect`.
  - Ghi chú: Các comment trong file này giải thích từng phần (state, useEffect, render).
*/
export default function Home() {
  // State chính của trang
  // `stocks`: dữ liệu các mã chứng khoán (nguồn truth cho table và heatmap)
  const [stocks, setStocks] = useState(stocksData.stocks);
  // `news`: tin tức, dùng phần Tin nổi bật
  const [news, setNews] = useState(stocksData.news);
  // `indices`: các chỉ số thị trường (VN-Index...)
  const [indices, setIndices] = useState(stocksData.marketIndices);

  // UI state: lọc, sắp xếp, chế độ hiển thị
  const [selectedSector, setSelectedSector] = useState("all");
  const [sortBy, setSortBy] = useState<"changePercent" | "volume" | "name">(
    "changePercent"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // `priceFlashes`: map symbol -> 'up'|'down' để chỉ highlight ô số thay đổi (không highlight cả hàng)
  const [priceFlashes, setPriceFlashes] = useState<
    Record<string, "up" | "down" | "none">
  >({});

  // `selectedStock`: stock hiện đang được chọn (để prefill OrderForm)
  // Lưu ý: nếu `stocks` rỗng thì `stocks[0]` là undefined -> kiểm tra trong OrderForm
  const [selectedStock, setSelectedStock] = useState(stocks[0]);

  // Realistic realtime price updates - like real trading floor
  useEffect(() => {
    // Realtime simulation (client-only)
    // - Tạo một số interval để mô phỏng tick nhỏ, biến động lớn và cập nhật indices
    // - Lưu ý: chạy trên client, không chạy trên server-side render
    const intervals: NodeJS.Timeout[] = [];

    // --- Fast continuous updates (những tick nhỏ, ~800-1500ms) ---
    // Mục tiêu: cập nhật nhiều mã nhỏ lẻ tạo cảm giác sàn giao dịch 'sống'
    const fastInterval = setInterval(() => {
      setStocks((prevStocks) => {
        const newFlashes: Record<string, "up" | "down" | "none"> = {};

        const updatedStocks = prevStocks.map((stock) => {
          // Chỉ cập nhật 40-70% mã trong mỗi tick để giảm số lượng thay đổi đồng loạt
          if (Math.random() > 0.6) return stock;

          // Volatility tùy theo giá: cổ phiếu lớn thường ít biến động hơn
          let volatility = 0.3; // phần trăm dùng để tính biên độ
          if (stock.currentPrice > 100000) volatility = 0.2;
          if (stock.currentPrice < 20000) volatility = 0.5;

          // Tick size: 10 VND cho giá nhỏ, 50 VND cho giá lớn
          const tickSize = stock.currentPrice < 50000 ? 10 : 50;
          const maxTicks = Math.floor(
            (stock.currentPrice * volatility) / 100 / tickSize
          );
          const randomTicks = Math.floor((Math.random() - 0.5) * 2 * maxTicks);
          const newPrice = stock.currentPrice + randomTicks * tickSize;

          // Giới hạn giá theo trần/sàn (±7% từ previousClose)
          const ceiling = stock.previousClose * 1.07;
          const floor = stock.previousClose * 0.93;
          const boundedPrice = Math.max(floor, Math.min(ceiling, newPrice));

          // Tính thay đổi và phần trăm
          const priceChange = boundedPrice - stock.previousClose;
          const percentChange = (priceChange / stock.previousClose) * 100;

          // Đánh dấu direction để animation (chỉ ô số được highlight)
          if (boundedPrice > stock.currentPrice) {
            newFlashes[stock.symbol] = "up";
          } else if (boundedPrice < stock.currentPrice) {
            newFlashes[stock.symbol] = "down";
          }

          // Cập nhật high/low intraday và volume giả lập
          const newHigh = Math.max(stock.highPrice, boundedPrice);
          const newLow = Math.min(stock.lowPrice, boundedPrice);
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

        // Ánh xạ flash sẽ reset sau ~600ms để animation ngắn (glow sót lại)
        setPriceFlashes(newFlashes);
        setTimeout(() => setPriceFlashes({}), 600);

        return updatedStocks;
      });
    }, 1000 + Math.random() * 500);

    intervals.push(fastInterval);

    // --- Periodic larger movements (every 3-5s) ---
    // Mục tiêu: thỉnh thoảng có 1-3 mã bị đẩy giá mạnh hơn để tạo "spike" thị trường
    const largeInterval = setInterval(() => {
      setStocks((prevStocks) => {
        const newFlashes: Record<string, "up" | "down" | "none"> = {};
        const numStocksToMove = Math.floor(Math.random() * 3) + 1;
        const stockIndices = new Set<number>();

        while (stockIndices.size < numStocksToMove) {
          stockIndices.add(Math.floor(Math.random() * prevStocks.length));
        }

        const updatedStocks = prevStocks.map((stock, index) => {
          if (!stockIndices.has(index)) return stock;

          // Biến động lớn hơn: vài phần trăm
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
    }, 3000 + Math.random() * 2000);

    intervals.push(largeInterval);

    // --- Cập nhật các chỉ số thị trường (indices) mỗi 2-3s ---
    const indicesInterval = setInterval(() => {
      setIndices((prevIndices) =>
        prevIndices.map((index) => {
          const randomChange = (Math.random() - 0.5) * 0.8; // nhỏ
          const newValue = index.value * (1 + randomChange / 100);
          const change = newValue - (index.value - index.change);
          const percentChange = (change / (index.value - index.change)) * 100;

          return {
            ...index,
            value: parseFloat(newValue.toFixed(2)),
            change: parseFloat(change.toFixed(2)),
            changePercent: parseFloat(percentChange.toFixed(2)),
          };
        })
      );
    }, 2000 + Math.random() * 1000);

    intervals.push(indicesInterval);

    // Cleanup: clear tất cả intervals khi component unmount
    return () => {
      intervals.forEach((interval) => clearInterval(interval));
    };
  }, []);

  const sectors = [
    "all",
    ...Array.from(new Set(stocksData.stocks.map((s) => s.sector))),
  ];

  const filteredAndSortedStocks = stocks
    .filter(
      (stock) => selectedSector === "all" || stock.sector === selectedSector
    )
    .sort((a, b) => {
      if (sortBy === "name") {
        return sortOrder === "asc"
          ? a.symbol.localeCompare(b.symbol)
          : b.symbol.localeCompare(a.symbol);
      }

      const aValue = a[sortBy] as number;
      const bValue = b[sortBy] as number;
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    });

  const toggleSort = (field: "changePercent" | "volume" | "name") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="max-w-full px-4 py-4">
        {/* Market Overview */}
        <section className="mb-4">
          <MarketOverview indices={indices} />
        </section>

        {/* Market Heatmap */}
        <section className="mb-4">
          <MarketHeatmap stocks={stocks} />
        </section>

        {/* Main Layout: Table + Order Form + News */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Stock Table - Takes 9 columns */}
          <div className="lg:col-span-9">
            {/* Filters and View Mode */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 mb-3 border border-gray-200 dark:border-gray-700">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    Ngành:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {sectors.map((sector) => (
                      <button
                        key={sector}
                        onClick={() => setSelectedSector(sector)}
                        className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                          selectedSector === sector
                            ? "bg-red-600 text-white shadow-md"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                      >
                        {sector === "all" ? "Tất cả" : sector}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode("table")}
                    className={`p-1.5 rounded transition-all ${
                      viewMode === "table"
                        ? "bg-red-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded transition-all ${
                      viewMode === "grid"
                        ? "bg-red-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Stock Table */}
            {viewMode === "table" ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-700 sticky top-0 z-20">
                      <tr className="text-xs">
                        <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-gray-300 sticky left-0 bg-gray-100 dark:bg-gray-700 z-30">
                          Mã CK
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-purple-600 dark:text-purple-400">
                          Trần
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-cyan-600 dark:text-cyan-400">
                          Sàn
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-yellow-600 dark:text-yellow-400">
                          TC
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-gray-900 dark:text-white">
                          Giá
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                          +/-
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                          %
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                          KL
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-green-600 dark:text-green-400">
                          Cao
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-red-600 dark:text-red-400">
                          Thấp
                        </th>
                        <th className="px-2 py-2 text-center font-medium text-gray-600 dark:text-gray-400">
                          Mở cửa
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAndSortedStocks.map((stock) => (
                        <tr
                          key={stock.id}
                          onClick={() => setSelectedStock(stock)}
                          className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer border-b border-gray-200 dark:border-gray-700 transition-colors"
                        >
                          <td className="px-3 py-2 sticky left-0 bg-inherit z-10">
                            <span
                              className={`font-bold text-sm ${
                                stock.change > 0
                                  ? "text-green-600"
                                  : stock.change < 0
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              }`}
                            >
                              {stock.symbol}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-semibold text-purple-600 dark:text-purple-400">
                            {(stock.previousClose * 1.07).toFixed(2)}
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                            {(stock.previousClose * 0.93).toFixed(2)}
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-semibold text-yellow-600 dark:text-yellow-400">
                            {stock.previousClose.toFixed(2)}
                          </td>
                          <td className="px-2 py-2 text-center text-sm font-bold">
                            <span
                              className={`inline-block px-2 py-1 rounded transition-all duration-300 ${
                                stock.change > 0
                                  ? "text-green-600"
                                  : stock.change < 0
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              } ${
                                priceFlashes[stock.symbol] === "up"
                                  ? "number-glow-up"
                                  : priceFlashes[stock.symbol] === "down"
                                  ? "number-glow-down"
                                  : ""
                              }`}
                            >
                              {stock.currentPrice.toLocaleString("vi-VN")}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-semibold">
                            <span
                              className={`inline-block px-2 py-1 rounded transition-all duration-300 ${
                                stock.change > 0
                                  ? "text-green-600"
                                  : stock.change < 0
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              } ${
                                priceFlashes[stock.symbol] === "up"
                                  ? "number-glow-up"
                                  : priceFlashes[stock.symbol] === "down"
                                  ? "number-glow-down"
                                  : ""
                              }`}
                            >
                              {stock.change > 0 ? "+" : ""}
                              {stock.change.toFixed(2)}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-semibold">
                            <span
                              className={`inline-block px-2 py-1 rounded transition-all duration-300 ${
                                stock.change > 0
                                  ? "text-green-600"
                                  : stock.change < 0
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              } ${
                                priceFlashes[stock.symbol] === "up"
                                  ? "number-glow-up"
                                  : priceFlashes[stock.symbol] === "down"
                                  ? "number-glow-down"
                                  : ""
                              }`}
                            >
                              {stock.change > 0 ? "+" : ""}
                              {stock.changePercent.toFixed(2)}%
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-xs text-gray-600 dark:text-gray-400">
                            {(stock.volume / 1000000).toFixed(2)}M
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-medium text-green-600 dark:text-green-400">
                            {stock.highPrice.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-2 py-2 text-center text-xs font-medium text-red-600 dark:text-red-400">
                            {stock.lowPrice.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-2 py-2 text-center text-xs text-gray-600 dark:text-gray-400">
                            {stock.openPrice.toLocaleString("vi-VN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredAndSortedStocks.map((stock) => (
                  <div key={stock.id} onClick={() => setSelectedStock(stock)}>
                    <StockCard stock={stock} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - Order Form + Top News */}
          <div className="lg:col-span-3 space-y-4">
            {/* Order Form */}
            <OrderForm stock={selectedStock} />

            {/* Quick News */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-red-600" />
                Tin nổi bật
              </h3>
              <div className="space-y-3">
                {news.slice(0, 3).map((newsItem) => (
                  <div
                    key={newsItem.id}
                    className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-0"
                  >
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2 hover:text-red-600 cursor-pointer">
                      {newsItem.title}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {newsItem.summary}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {newsItem.source}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">
                        {new Date(newsItem.publishedAt).toLocaleDateString(
                          "vi-VN"
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-8">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-gray-600 dark:text-gray-400 text-sm">
            <p>
              © 2025 FE Stock. Dữ liệu chỉ mang tính chất tham khảo. Cập nhật
              realtime mỗi 3 giây
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
