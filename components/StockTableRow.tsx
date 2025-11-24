"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, Minus, Pin } from "lucide-react";

/*
  StockTableRow.tsx
  - Component để render 1 hàng trong bảng chứng khoán (bảng chuyên nghiệp)
  - File này chứa nhiều hiệu ứng nhỏ (animation) để chỉ highlight chính xác ô số thay đổi,
    kèm theo logic ghim (pin), format số và các helper màu.
  - Comment bên dưới giải thích từng phần (props, state, effects, helpers, JSX)
*/

// ----- Interfaces / Props -----
interface Stock {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  change: number; // chênh lệch so với previousClose
  changePercent: number;
  volume: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  previousClose: number; // giá tham chiếu (reference)
  sector: string;
}

interface StockTableRowProps {
  // `stock` là object dữ liệu của 1 mã
  stock: Stock;
  // `priceFlash` điều khiển highlight tạm thời (được set ở parent khi giá thay đổi)
  priceFlash: "up" | "down" | "none";
}

export default function StockTableRow({
  stock,
  priceFlash,
}: StockTableRowProps) {
  // ----- Local UI state -----
  // `isPinned`: quản lý trạng thái ghim mã (lưu vào localStorage)
  const [isPinned, setIsPinned] = useState(false);

  // `prevPrice` dùng để so sánh giá cũ -> nếu currentPrice thay đổi sẽ phát animation riêng
  const [prevPrice, setPrevPrice] = useState(stock.currentPrice);
  // `priceAnimation`: animation (bounce up/down) cho ô Giá khớp khi currentPrice thay đổi
  const [priceAnimation, setPriceAnimation] = useState<"up" | "down" | "none">(
    "none"
  );

  // Track previous values của các trường để biết khi nào cần nháy animation
  const [prevCeiling, setPrevCeiling] = useState(stock.previousClose * 1.07);
  const [prevFloor, setPrevFloor] = useState(stock.previousClose * 0.93);
  const [prevReference, setPrevReference] = useState(stock.previousClose);
  const [prevHigh, setPrevHigh] = useState(stock.highPrice);
  const [prevLow, setPrevLow] = useState(stock.lowPrice);
  const [prevVolume, setPrevVolume] = useState(stock.volume);

  // Các trạng thái animation cho từng ô (ceiling, floor, reference, high, low, volume)
  const [ceilingAnim, setCeilingAnim] = useState<"up" | "down" | "none">(
    "none"
  );
  const [floorAnim, setFloorAnim] = useState<"up" | "down" | "none">("none");
  const [refAnim, setRefAnim] = useState<"up" | "down" | "none">("none");
  const [highAnim, setHighAnim] = useState<"up" | "down" | "none">("none");
  const [lowAnim, setLowAnim] = useState<"up" | "down" | "none">("none");
  const [volumeAnim, setVolumeAnim] = useState<"up" | "down" | "none">("none");

  useEffect(() => {
    const pinnedStocks = JSON.parse(
      localStorage.getItem("pinnedStocks") || "[]"
    );
    setIsPinned(pinnedStocks.includes(stock.symbol));
  }, [stock.symbol]);

  // Ghi chú: effect trên chỉ chạy khi `stock.symbol` thay đổi, dùng để khởi tạo trạng thái ghim ban đầu

  useEffect(() => {
    if (stock.currentPrice !== prevPrice) {
      setPriceAnimation(stock.currentPrice > prevPrice ? "up" : "down");
      setTimeout(() => setPriceAnimation("none"), 800);
      setPrevPrice(stock.currentPrice);
    }
  }, [stock.currentPrice, prevPrice]);

  // Ghi chú: effect này kích hoạt animation bounce cho ô Giá khớp
  // - So sánh `prevPrice` để biết hướng tăng/giảm
  // - Sau ~800ms reset animation

  // Track ceiling price changes
  useEffect(() => {
    const ceiling = stock.previousClose * 1.07;
    if (ceiling !== prevCeiling) {
      setCeilingAnim(ceiling > prevCeiling ? "up" : "down");
      setTimeout(() => setCeilingAnim("none"), 800);
      setPrevCeiling(ceiling);
    }
  }, [stock.previousClose, prevCeiling]);

  // Ghi chú: Tương tự cho floor, reference, high, low, volume — mỗi effect so sánh giá trị cũ

  // Track floor price changes
  useEffect(() => {
    const floor = stock.previousClose * 0.93;
    if (floor !== prevFloor) {
      setFloorAnim(floor > prevFloor ? "up" : "down");
      setTimeout(() => setFloorAnim("none"), 800);
      setPrevFloor(floor);
    }
  }, [stock.previousClose, prevFloor]);

  // Track reference price changes
  useEffect(() => {
    if (stock.previousClose !== prevReference) {
      setRefAnim(stock.previousClose > prevReference ? "up" : "down");
      setTimeout(() => setRefAnim("none"), 800);
      setPrevReference(stock.previousClose);
    }
  }, [stock.previousClose, prevReference]);

  // Track high price changes
  useEffect(() => {
    if (stock.highPrice !== prevHigh) {
      setHighAnim(stock.highPrice > prevHigh ? "up" : "down");
      setTimeout(() => setHighAnim("none"), 800);
      setPrevHigh(stock.highPrice);
    }
  }, [stock.highPrice, prevHigh]);

  // Track low price changes
  useEffect(() => {
    if (stock.lowPrice !== prevLow) {
      setLowAnim(stock.lowPrice > prevLow ? "up" : "down");
      setTimeout(() => setLowAnim("none"), 800);
      setPrevLow(stock.lowPrice);
    }
  }, [stock.lowPrice, prevLow]);

  // Track volume changes
  useEffect(() => {
    if (stock.volume !== prevVolume) {
      setVolumeAnim(stock.volume > prevVolume ? "up" : "down");
      setTimeout(() => setVolumeAnim("none"), 800);
      setPrevVolume(stock.volume);
    }
  }, [stock.volume, prevVolume]);

  const togglePin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const pinnedStocks = JSON.parse(
      localStorage.getItem("pinnedStocks") || "[]"
    );
    if (isPinned) {
      const newPinned = pinnedStocks.filter((s: string) => s !== stock.symbol);
      localStorage.setItem("pinnedStocks", JSON.stringify(newPinned));
      setIsPinned(false);
    } else {
      pinnedStocks.push(stock.symbol);
      localStorage.setItem("pinnedStocks", JSON.stringify(pinnedStocks));
      setIsPinned(true);
    }
  };

  // Ghi chú togglePin:
  // - Dùng localStorage để lưu danh sách mã được ghim (pinnedStocks)
  // - preventDefault + stopPropagation để click vào nút ghim không kích hoạt `Link`/navigaton của hàng

  const isPositive = stock.change > 0;
  const isNegative = stock.change < 0;
  const isFloor = stock.currentPrice <= stock.previousClose * 0.93;
  const isCeiling = stock.currentPrice >= stock.previousClose * 1.07;
  const isReference = stock.change === 0;

  const getPriceColor = () => {
    if (isCeiling) return "text-purple-600 dark:text-purple-400 font-bold";
    if (isFloor) return "text-cyan-600 dark:text-cyan-400 font-bold";
    if (isReference) return "text-yellow-600 dark:text-yellow-400 font-bold";
    if (isPositive) return "text-green-600 dark:text-green-400";
    if (isNegative) return "text-red-600 dark:text-red-400";
    return "text-gray-900 dark:text-white";
  };

  // Ghi chú getPriceColor():
  // - Quy ước màu theo tiêu chuẩn: tím=trần, cyan=sàn, vàng=tham chiếu, xanh=tăng, đỏ=giảm
  // - Hàm trả về chuỗi class Tailwind để áp dụng style cho ô giá

  const getBgColor = () => {
    if (isCeiling) return "border-l-4 border-purple-600";
    if (isFloor) return "border-l-4 border-cyan-600";
    return "";
  };

  const getFlashClass = () => {
    if (priceFlash === "up") return "price-flash-up";
    if (priceFlash === "down") return "price-flash-down";
    return "";
  };

  const getPriceAnimationClass = () => {
    if (priceAnimation === "up") return "animate-bounce-up";
    if (priceAnimation === "down") return "animate-bounce-down";
    return "";
  };

  const getAnimationClass = (anim: "up" | "down" | "none") => {
    if (anim === "up") return "animate-bounce-up";
    if (anim === "down") return "animate-bounce-down";
    return "";
  };

  const getNumberGlowClass = (anim: "up" | "down" | "none") => {
    if (anim === "up") return "number-glow-up";
    if (anim === "down") return "number-glow-down";
    return "";
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("vi-VN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  // Ghi chú định dạng số:
  // - formatNumber: hiển thị 2 chữ số thập phân phù hợp cho giá (VND) trong demo
  // - formatVolume: chuyển volume thành K/M để dễ đọc

  const formatVolume = (vol: number) => {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(2)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(2)}K`;
    return vol.toString();
  };

  return (
    <Link href={`/stock/${stock.symbol}`}>
      <tr
        className={`bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer border-b border-gray-200 dark:border-gray-700 ${getBgColor()}`}
      >
        {/* Mã CK */}
        <td className="px-4 py-2.5 sticky left-0 bg-inherit z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={togglePin}
                className={`p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors ${
                  isPinned ? "text-yellow-500" : "text-gray-400"
                }`}
                title={isPinned ? "Bỏ ghim" : "Ghim"}
              >
                <Pin
                  className="w-3 h-3"
                  fill={isPinned ? "currentColor" : "none"}
                />
              </button>
              <span className={`font-bold text-sm ${getPriceColor()}`}>
                {stock.symbol}
              </span>
              {isCeiling && (
                <span className="text-xs text-purple-600 dark:text-purple-400">
                  TC
                </span>
              )}
              {isFloor && (
                <span className="text-xs text-cyan-600 dark:text-cyan-400">
                  SÀN
                </span>
              )}
            </div>
          </div>
        </td>

        {/* Trần */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-semibold text-purple-600 dark:text-purple-400 ${getAnimationClass(
              ceilingAnim
            )} ${getNumberGlowClass(
              ceilingAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.previousClose * 1.07)}
          </span>
        </td>

        {/* Sàn */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-semibold text-cyan-600 dark:text-cyan-400 ${getAnimationClass(
              floorAnim
            )} ${getNumberGlowClass(
              floorAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.previousClose * 0.93)}
          </span>
        </td>

        {/* TC (Tham chiếu) */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-semibold text-yellow-600 dark:text-yellow-400 ${getAnimationClass(
              refAnim
            )} ${getNumberGlowClass(
              refAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.previousClose)}
          </span>
        </td>

        {/* Giá 3 */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">-</span>
        </td>

        {/* KL 3 */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
        </td>

        {/* Giá 2 */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">-</span>
        </td>

        {/* KL 2 */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
        </td>

        {/* Giá 1 */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`text-sm font-medium ${
              isPositive ? "text-green-600" : "text-red-600"
            }`}
          >
            {formatNumber(stock.currentPrice * 0.999)}
          </span>
        </td>

        {/* KL 1 */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatVolume(stock.volume * 0.1)}
          </span>
        </td>

        {/* Giá khớp */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-bold ${getPriceColor()} ${getPriceAnimationClass()} ${getNumberGlowClass(
              priceAnimation
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.currentPrice)}
          </span>
        </td>

        {/* KL khớp */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {formatVolume(stock.volume * 0.05)}
          </span>
        </td>

        {/* +/- */}
        <td className="px-3 py-2.5 text-center">
          <div className="flex items-center justify-center space-x-1">
            {isPositive && <TrendingUp className="w-3 h-3 text-green-600" />}
            {isNegative && <TrendingDown className="w-3 h-3 text-red-600" />}
            {isReference && <Minus className="w-3 h-3 text-yellow-600" />}
            <span className={`text-sm font-semibold ${getPriceColor()}`}>
              {isPositive ? "+" : ""}
              {formatNumber(stock.change)}
            </span>
          </div>
        </td>

        {/* +/- (%) */}
        <td className="px-3 py-2.5 text-center">
          <span className={`text-sm font-semibold ${getPriceColor()}`}>
            {isPositive ? "+" : ""}
            {stock.changePercent.toFixed(2)}%
          </span>
        </td>

        {/* Giá 1 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`text-sm font-medium ${
              isNegative ? "text-red-600" : "text-green-600"
            }`}
          >
            {formatNumber(stock.currentPrice * 1.001)}
          </span>
        </td>

        {/* KL 1 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatVolume(stock.volume * 0.12)}
          </span>
        </td>

        {/* Giá 2 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">-</span>
        </td>

        {/* KL 2 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
        </td>

        {/* Giá 3 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">-</span>
        </td>

        {/* KL 3 (Bán) */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
        </td>

        {/* Tổng KL */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-medium text-gray-900 dark:text-white ${getAnimationClass(
              volumeAnim
            )} ${getNumberGlowClass(
              volumeAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatVolume(stock.volume)}
          </span>
        </td>

        {/* Cao */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-medium text-green-600 dark:text-green-400 ${getAnimationClass(
              highAnim
            )} ${getNumberGlowClass(
              highAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.highPrice)}
          </span>
        </td>

        {/* Thấp */}
        <td className="px-3 py-2.5 text-center">
          <span
            className={`inline-block text-sm font-medium text-red-600 dark:text-red-400 ${getAnimationClass(
              lowAnim
            )} ${getNumberGlowClass(
              lowAnim
            )} transition-all duration-300 px-2 py-1 rounded`}
          >
            {formatNumber(stock.lowPrice)}
          </span>
        </td>

        {/* TB */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatNumber((stock.highPrice + stock.lowPrice) / 2)}
          </span>
        </td>

        {/* NN mua */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatVolume(stock.volume * 0.15)}
          </span>
        </td>

        {/* NN bán */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatVolume(stock.volume * 0.08)}
          </span>
        </td>

        {/* Room */}
        <td className="px-3 py-2.5 text-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">-</span>
        </td>
      </tr>
    </Link>
  );
}
