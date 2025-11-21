"use client";

import Link from "next/link";
import { Calendar, ExternalLink } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  author: string;
  publishedAt: string;
  category: string;
  relatedStocks: string[];
}

interface NewsCardProps {
  news: NewsItem;
}

export default function NewsCard({ news }: NewsCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins} phút trước`;
    } else if (diffHours < 24) {
      return `${diffHours} giờ trước`;
    } else {
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} ngày trước`;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      market:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
      company:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
      policy:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    };
    return (
      colors[category] ||
      "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start justify-between mb-3">
        <span
          className={`px-3 py-1 text-xs font-medium rounded-full ${getCategoryColor(
            news.category
          )}`}
        >
          {news.category === "market" && "Thị trường"}
          {news.category === "company" && "Doanh nghiệp"}
          {news.category === "policy" && "Chính sách"}
        </span>
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
          <Calendar className="w-3 h-3 mr-1" />
          {formatDate(news.publishedAt)}
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
        {news.title}
      </h3>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
        {news.summary}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-2">
          {news.relatedStocks.slice(0, 3).map((stock) => (
            <Link
              key={stock}
              href={`/stock/${stock}`}
              className="px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded hover:bg-primary-200 dark:hover:bg-primary-800/50 transition-colors"
            >
              {stock}
            </Link>
          ))}
          {news.relatedStocks.length > 3 && (
            <span className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">
              +{news.relatedStocks.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
          <span className="mr-1">{news.source}</span>
          <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
}
