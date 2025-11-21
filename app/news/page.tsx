"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import NewsCard from "@/components/NewsCard";
import stocksData from "@/data/stocks.json";
import { Filter, Calendar } from "lucide-react";

export default function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTimeRange, setSelectedTimeRange] = useState("all");

  const categories = ["all", "market", "company", "policy"];
  const timeRanges = [
    { value: "all", label: "Tất cả" },
    { value: "today", label: "Hôm nay" },
    { value: "week", label: "7 ngày" },
    { value: "month", label: "30 ngày" },
  ];

  const filterNewsByTime = (news: typeof stocksData.news) => {
    if (selectedTimeRange === "all") return news;

    const now = new Date();
    const newsDate = (dateStr: string) => new Date(dateStr);

    return news.filter((item) => {
      const date = newsDate(item.publishedAt);
      const diffMs = now.getTime() - date.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      if (selectedTimeRange === "today") return diffDays < 1;
      if (selectedTimeRange === "week") return diffDays < 7;
      if (selectedTimeRange === "month") return diffDays < 30;
      return true;
    });
  };

  const filteredNews = filterNewsByTime(
    stocksData.news.filter(
      (news) => selectedCategory === "all" || news.category === selectedCategory
    )
  );

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      all: "Tất cả",
      market: "Thị trường",
      company: "Doanh nghiệp",
      policy: "Chính sách",
    };
    return labels[category] || category;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tin tức & Phân tích
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Cập nhật tin tức mới nhất về thị trường chứng khoán Việt Nam
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Filter */}
            <div>
              <div className="flex items-center mb-3">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Danh mục
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedCategory === category
                        ? "bg-primary-600 text-white shadow-md"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {getCategoryLabel(category)}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Range Filter */}
            <div>
              <div className="flex items-center mb-3">
                <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Thời gian
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {timeRanges.map((range) => (
                  <button
                    key={range.value}
                    onClick={() => setSelectedTimeRange(range.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedTimeRange === range.value
                        ? "bg-primary-600 text-white shadow-md"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            Tìm thấy{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {filteredNews.length}
            </span>{" "}
            tin tức
          </p>
        </div>

        {/* News Grid */}
        {filteredNews.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Không tìm thấy tin tức phù hợp với bộ lọc
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((newsItem) => (
              <NewsCard key={newsItem.id} news={newsItem} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
