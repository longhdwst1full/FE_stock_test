"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import StockCard from "@/components/StockCard";
import stocksData from "@/data/stocks.json";
import { Star, Trash2, AlertCircle } from "lucide-react";

export default function Watchlist() {
  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>([]);
  const [stocks, setStocks] = useState(stocksData.stocks);

  useEffect(() => {
    const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
    setWatchlistSymbols(watchlist);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks((prevStocks) =>
        prevStocks.map((stock) => {
          const randomChange = (Math.random() - 0.5) * 2;
          const newPrice = stock.currentPrice * (1 + randomChange / 100);
          const priceChange = newPrice - stock.previousClose;
          const percentChange = (priceChange / stock.previousClose) * 100;

          return {
            ...stock,
            currentPrice: Math.round(newPrice),
            change: Math.round(priceChange),
            changePercent: parseFloat(percentChange.toFixed(2)),
          };
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const watchlistStocks = stocks.filter((stock) =>
    watchlistSymbols.includes(stock.symbol)
  );

  const removeFromWatchlist = (symbol: string) => {
    const newWatchlist = watchlistSymbols.filter((s) => s !== symbol);
    setWatchlistSymbols(newWatchlist);
    localStorage.setItem("watchlist", JSON.stringify(newWatchlist));
  };

  const clearWatchlist = () => {
    if (confirm("Bạn có chắc muốn xóa toàn bộ danh mục theo dõi?")) {
      setWatchlistSymbols([]);
      localStorage.setItem("watchlist", JSON.stringify([]));
    }
  };

  const totalValue = watchlistStocks.reduce(
    (sum, stock) => sum + stock.currentPrice,
    0
  );

  const avgChange =
    watchlistStocks.length > 0
      ? watchlistStocks.reduce((sum, stock) => sum + stock.changePercent, 0) /
        watchlistStocks.length
      : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-900 rounded-xl shadow-lg p-6 text-white mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Star className="w-8 h-8 mr-3 fill-current" />
              <h1 className="text-3xl font-bold">Danh mục theo dõi</h1>
            </div>
            {watchlistStocks.length > 0 && (
              <button
                onClick={clearWatchlist}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-medium transition-colors flex items-center"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Xóa tất cả
              </button>
            )}
          </div>

          {watchlistStocks.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-sm opacity-90 mb-1">Số lượng cổ phiếu</div>
                <div className="text-2xl font-bold">
                  {watchlistStocks.length}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-sm opacity-90 mb-1">
                  Tổng giá trị hiện tại
                </div>
                <div className="text-2xl font-bold">
                  {new Intl.NumberFormat("vi-VN").format(totalValue)} VND
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-sm opacity-90 mb-1">
                  % Thay đổi trung bình
                </div>
                <div
                  className={`text-2xl font-bold ${
                    avgChange >= 0 ? "text-green-300" : "text-red-300"
                  }`}
                >
                  {avgChange >= 0 ? "+" : ""}
                  {avgChange.toFixed(2)}%
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Watchlist Content */}
        {watchlistStocks.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-200 dark:border-gray-700">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Danh mục trống
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Bạn chưa thêm cổ phiếu nào vào danh mục theo dõi.
            </p>
            <a
              href="/"
              className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              Khám phá cổ phiếu
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {watchlistStocks.map((stock) => (
              <div key={stock.id} className="relative group">
                <StockCard stock={stock} />
                <button
                  onClick={() => removeFromWatchlist(stock.symbol)}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                  title="Xóa khỏi danh mục"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        {watchlistStocks.length > 0 && (
          <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 mb-2">
              💡 Mẹo sử dụng
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              <li>• Giá cổ phiếu được cập nhật tự động mỗi 5 giây</li>
              <li>• Click vào card cổ phiếu để xem chi tiết</li>
              <li>• Di chuột vào card để hiện nút xóa</li>
              <li>• Dữ liệu danh mục được lưu trên trình duyệt của bạn</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
