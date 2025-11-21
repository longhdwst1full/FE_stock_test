"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, Percent } from "lucide-react";

interface OrderFormProps {
  stock?: {
    symbol: string;
    currentPrice: number;
    name: string;
  };
}

export default function OrderForm({ stock }: OrderFormProps) {
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [priceType, setPriceType] = useState<"LO" | "MP" | "ATO" | "ATC">("LO");
  const [price, setPrice] = useState(stock?.currentPrice || 0);
  const [quantity, setQuantity] = useState(100);

  const totalValue = price * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(
      `Đặt lệnh ${orderType === "buy" ? "MUA" : "BÁN"} ${quantity} CP ${
        stock?.symbol || "N/A"
      } với giá ${price.toLocaleString("vi-VN")}`
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Đặt lệnh
          </h3>
          {stock && (
            <div className="text-right">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stock.symbol}
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {stock.currentPrice.toLocaleString("vi-VN")}
              </div>
            </div>
          )}
        </div>

        {/* Buy/Sell Toggle */}
        <div className="flex space-x-2">
          <button
            onClick={() => setOrderType("buy")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              orderType === "buy"
                ? "bg-green-600 text-white shadow-lg"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>MUA</span>
            </div>
          </button>
          <button
            onClick={() => setOrderType("sell")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              orderType === "sell"
                ? "bg-red-600 text-white shadow-lg"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <TrendingDown className="w-5 h-5" />
              <span>BÁN</span>
            </div>
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Price Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Loại lệnh
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["LO", "MP", "ATO", "ATC"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setPriceType(type as any)}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
                  priceType === type
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {priceType === "LO" && "Lệnh giới hạn - Đặt với giá cụ thể"}
            {priceType === "MP" && "Lệnh thị trường - Khớp ngay giá tốt nhất"}
            {priceType === "ATO" && "Khớp lệnh mở cửa"}
            {priceType === "ATC" && "Khớp lệnh đóng cửa"}
          </div>
        </div>

        {/* Price Input */}
        {priceType === "LO" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Giá đặt
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                step="100"
                min="0"
              />
            </div>
            <div className="mt-1 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setPrice((p) => Math.max(0, p - 100))}
                className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                -100
              </button>
              <button
                type="button"
                onClick={() => setPrice((p) => p + 100)}
                className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                +100
              </button>
              <button
                type="button"
                onClick={() => stock && setPrice(stock.currentPrice)}
                className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-800/50"
              >
                Giá thị trường
              </button>
            </div>
          </div>
        )}

        {/* Quantity Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Khối lượng
          </label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            step="100"
            min="100"
          />
          <div className="mt-1 flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(100, q - 100))}
              className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              -100
            </button>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 100)}
              className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              +100
            </button>
            <button
              type="button"
              onClick={() => setQuantity(1000)}
              className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              1,000
            </button>
          </div>
        </div>

        {/* Total Value */}
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Tổng giá trị
            </span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {totalValue.toLocaleString("vi-VN")} VND
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Phí giao dịch (0.15%)</span>
            <span>{(totalValue * 0.0015).toLocaleString("vi-VN")} VND</span>
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">Sức mua</span>
            <span className="font-semibold text-gray-900 dark:text-white">
              500,000,000 VND
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">Khả dụng</span>
            <span className="font-semibold text-green-600 dark:text-green-400">
              350,000,000 VND
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={`w-full py-3 rounded-lg font-bold text-white transition-all shadow-lg ${
            orderType === "buy"
              ? "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              : "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
          }`}
        >
          {orderType === "buy" ? "ĐẶT LỆNH MUA" : "ĐẶT LỆNH BÁN"}
        </button>
      </form>

      {/* Info */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/50">
        <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
          Lưu ý: Đây là demo, lệnh sẽ không được thực hiện thực tế
        </p>
      </div>
    </div>
  );
}
