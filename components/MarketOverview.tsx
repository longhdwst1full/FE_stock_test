'use client';

import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface MarketIndex {
  id: string;
  name: string;
  fullName: string;
  value: number;
  change: number;
  changePercent: number;
  volume: number;
  advancers: number;
  decliners: number;
  unchanged: number;
}

interface MarketOverviewProps {
  indices: MarketIndex[];
}

export default function MarketOverview({ indices }: MarketOverviewProps) {
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1000000000) {
      return `${(vol / 1000000000).toFixed(2)} Tỷ`;
    } else if (vol >= 1000000) {
      return `${(vol / 1000000).toFixed(2)} Tr`;
    }
    return vol.toString();
  };

  return (
    <div className="bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-900 rounded-xl shadow-lg p-6 text-white">
      <div className="flex items-center mb-6">
        <Activity className="w-6 h-6 mr-2" />
        <h2 className="text-xl font-bold">Tổng quan thị trường</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {indices.map((index) => {
          const isPositive = index.change >= 0;
          return (
            <div
              key={index.id}
              className="bg-white/10 backdrop-blur-sm rounded-lg p-4 hover:bg-white/20 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-sm font-medium opacity-90">{index.name}</h3>
                  <p className="text-2xl font-bold mt-1">{formatNumber(index.value)}</p>
                </div>
                {isPositive ? (
                  <TrendingUp className="w-5 h-5 text-green-300" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-red-300" />
                )}
              </div>

              <div className="flex items-center space-x-2 mb-3">
                <span className={`text-lg font-semibold ${isPositive ? 'text-green-300' : 'text-red-300'}`}>
                  {isPositive ? '+' : ''}{formatNumber(index.change)}
                </span>
                <span className={`text-sm ${isPositive ? 'text-green-300' : 'text-red-300'}`}>
                  ({isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%)
                </span>
              </div>

              <div className="space-y-2 text-sm opacity-90">
                <div className="flex justify-between">
                  <span>KL giao dịch:</span>
                  <span className="font-medium">{formatVolume(index.volume)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-300">Tăng:</span>
                  <span className="font-medium text-green-300">{index.advancers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-300">Giảm:</span>
                  <span className="font-medium text-red-300">{index.decliners}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-300">Tham chiếu:</span>
                  <span className="font-medium text-yellow-300">{index.unchanged}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
