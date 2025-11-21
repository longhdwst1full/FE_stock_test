"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import PriceChart from "@/components/PriceChart";
import OrderBook from "@/components/OrderBook";
import ForeignTrading from "@/components/ForeignTrading";
import NewsCard from "@/components/NewsCard";
import stocksData from "@/data/stocks.json";
import historicalData from "@/data/historical-prices.json";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  DollarSign,
  Activity,
  Star,
  Building2,
  Calendar,
} from "lucide-react";

export default function StockDetail() {
  const params = useParams();
  const symbol = params.symbol as string;

  const [stock, setStock] = useState(
    stocksData.stocks.find((s) => s.symbol === symbol)
  );
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [priceHistory, setPriceHistory] = useState(
    historicalData[symbol as keyof typeof historicalData] || []
  );

  useEffect(() => {
    const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
    setIsInWatchlist(watchlist.includes(symbol));
  }, [symbol]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStock((prevStock) => {
        if (!prevStock) return prevStock;

        const randomChange = (Math.random() - 0.5) * 2;
        const newPrice = prevStock.currentPrice * (1 + randomChange / 100);
        const priceChange = newPrice - prevStock.previousClose;
        const percentChange = (priceChange / prevStock.previousClose) * 100;

        return {
          ...prevStock,
          currentPrice: Math.round(newPrice),
          change: Math.round(priceChange),
          changePercent: parseFloat(percentChange.toFixed(2)),
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const toggleWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
    if (isInWatchlist) {
      const newWatchlist = watchlist.filter((s: string) => s !== symbol);
      localStorage.setItem("watchlist", JSON.stringify(newWatchlist));
      setIsInWatchlist(false);
    } else {
      watchlist.push(symbol);
      localStorage.setItem("watchlist", JSON.stringify(watchlist));
      setIsInWatchlist(true);
    }
  };

  if (!stock) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-gray-600 dark:text-gray-400">
            Không tìm thấy mã cổ phiếu
          </p>
        </div>
      </div>
    );
  }

  const isPositive = stock.change >= 0;
  const relatedNews = stocksData.news.filter((n) =>
    n.relatedStocks.includes(symbol)
  );

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("vi-VN").format(num);
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1000000000000) {
      return `${(num / 1000000000000).toFixed(2)} nghìn tỷ`;
    }
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)} tỷ`;
    }
    return formatNumber(num);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Stock Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stock.symbol}
                </h1>
                <span className="px-3 py-1 text-sm rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                  {stock.exchange}
                </span>
              </div>
              <h2 className="text-xl text-gray-600 dark:text-gray-400 mb-1">
                {stock.fullName}
              </h2>
              <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center">
                  <Building2 className="w-4 h-4 mr-1" />
                  {stock.sector}
                </div>
                <span>•</span>
                <span>{stock.industry}</span>
              </div>
            </div>

            <button
              onClick={toggleWatchlist}
              className={`p-3 rounded-lg transition-all ${
                isInWatchlist
                  ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              } hover:shadow-md`}
            >
              <Star
                className={`w-6 h-6 ${isInWatchlist ? "fill-current" : ""}`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Price Info */}
            <div>
              <div className="flex items-baseline space-x-3 mb-3">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  {formatNumber(stock.currentPrice)}
                </span>
                <span className="text-lg text-gray-500 dark:text-gray-400">
                  VND
                </span>
              </div>

              <div
                className={`flex items-center space-x-2 p-3 rounded-lg ${
                  isPositive
                    ? "bg-green-50 dark:bg-green-900/20"
                    : "bg-red-50 dark:bg-red-900/20"
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="w-5 h-5 text-success" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-danger" />
                )}
                <span
                  className={`text-xl font-semibold ${
                    isPositive ? "text-success" : "text-danger"
                  }`}
                >
                  {isPositive ? "+" : ""}
                  {formatNumber(stock.change)}
                </span>
                <span
                  className={`text-xl font-semibold ${
                    isPositive ? "text-success" : "text-danger"
                  }`}
                >
                  ({isPositive ? "+" : ""}
                  {stock.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Giá mở cửa
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatNumber(stock.openPrice)}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Giá đóng cửa
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatNumber(stock.previousClose)}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Cao nhất
                </div>
                <div className="text-lg font-semibold text-success">
                  {formatNumber(stock.highPrice)}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Thấp nhất
                </div>
                <div className="text-lg font-semibold text-danger">
                  {formatNumber(stock.lowPrice)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Price Chart & Order Book Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Price Chart - Takes 2/3 width */}
          <div className="lg:col-span-2">
            {priceHistory.length > 0 && (
              <PriceChart data={priceHistory} symbol={symbol} />
            )}
          </div>

          {/* Order Book - Takes 1/3 width */}
          <div className="lg:col-span-1">
            <OrderBook
              symbol={stock.symbol}
              currentPrice={stock.currentPrice}
              previousClose={stock.previousClose}
            />
          </div>
        </div>

        {/* Foreign Trading */}
        <div className="mb-8">
          <ForeignTrading symbol={stock.symbol} />
        </div>

        {/* Detailed Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trading Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <BarChart3 className="w-5 h-5 text-primary-600 mr-2" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Thông tin giao dịch
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Khối lượng
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatLargeNumber(stock.volume)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Giá trị giao dịch
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatLargeNumber(stock.totalVolume)} VND
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  KL TB (10 ngày)
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatLargeNumber(stock.avgVolume)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Cao 52 tuần
                </span>
                <span className="font-semibold text-success">
                  {formatNumber(stock.week52High)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">
                  Thấp 52 tuần
                </span>
                <span className="font-semibold text-danger">
                  {formatNumber(stock.week52Low)}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <DollarSign className="w-5 h-5 text-primary-600 mr-2" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Thông tin tài chính
              </h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Vốn hóa
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatLargeNumber(stock.marketCap)} VND
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">P/E</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {stock.pe.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">EPS</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatNumber(stock.eps)} VND
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Cổ tức</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatNumber(stock.dividend)} VND
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Tỷ suất cổ tức
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {stock.dividendYield.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600 dark:text-gray-400">Beta</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {stock.beta.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related News */}
        {relatedNews.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Tin tức liên quan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedNews.map((newsItem) => (
                <NewsCard key={newsItem.id} news={newsItem} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
