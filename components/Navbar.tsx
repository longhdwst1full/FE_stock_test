"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Moon,
  Sun,
  Bell,
  Menu,
  ChevronDown,
  User,
  Settings,
} from "lucide-react";

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const isDarkMode = localStorage.getItem("darkMode") === "true";
    setIsDark(isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !isDark;
    setIsDark(newDarkMode);
    localStorage.setItem("darkMode", newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-red-600 to-red-700 dark:from-gray-900 dark:to-gray-800 shadow-lg">
      <div className="max-w-full px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-white rounded-lg blur-sm group-hover:blur-md transition-all"></div>
              <div className="relative bg-white rounded-lg p-2 shadow-lg">
                <svg className="w-8 h-8" viewBox="0 0 40 40" fill="none">
                  <rect width="40" height="40" rx="6" fill="#E31E24" />
                  <path d="M10 15L15 10L20 15L15 20L10 15Z" fill="white" />
                  <path
                    d="M20 15L25 10L30 15L25 20L20 15Z"
                    fill="white"
                    opacity="0.8"
                  />
                  <path
                    d="M15 25L20 20L25 25L20 30L15 25Z"
                    fill="white"
                    opacity="0.9"
                  />
                  <text
                    x="8"
                    y="35"
                    fill="white"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    SSI
                  </text>
                </svg>
              </div>
            </div>
            <div>
              <span className="text-xl font-bold text-white tracking-tight">
                iBoard
              </span>
              <div className="text-xs text-red-100">Stock Trading</div>
            </div>
          </Link>

          {/* Main Menu */}
          <div className="hidden lg:flex items-center space-x-1">
            <Link
              href="/"
              className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Bảng giá
            </Link>
            <Link
              href="/trading"
              className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Giao dịch cơ sở
            </Link>
            <button className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center">
              Giao dịch phái sinh <ChevronDown className="w-4 h-4 ml-1" />
            </button>
            <button className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center">
              Quản lý tài sản <ChevronDown className="w-4 h-4 ml-1" />
            </button>
            <button className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center">
              Dịch vụ & Tiện ích <ChevronDown className="w-4 h-4 ml-1" />
            </button>
            <Link
              href="/watchlist"
              className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Danh mục
            </Link>
            <Link
              href="/news"
              className="px-3 py-2 text-sm font-medium text-white hover:bg-red-700 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Tin tức
            </Link>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xs mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Tìm kiếm CK"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-white/30 dark:text-white"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-3">
            <button className="p-2 rounded-lg hover:bg-red-700 dark:hover:bg-gray-700 transition-colors">
              <Bell className="w-5 h-5 text-white" />
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-red-700 dark:hover:bg-gray-700 transition-colors"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-yellow-300" />
              ) : (
                <Moon className="w-5 h-5 text-white" />
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                <User className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-white hidden lg:block">
                  Tài khoản
                </span>
                <ChevronDown className="w-4 h-4 text-white" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2">
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Thông tin tài khoản
                  </Link>
                  <Link
                    href="/settings"
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Cài đặt
                  </Link>
                  <hr className="my-2 border-gray-200 dark:border-gray-700" />
                  <button className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>

            <button className="px-4 py-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors">
              Đăng nhập
            </button>

            <button className="lg:hidden p-2 rounded-lg hover:bg-red-700 dark:hover:bg-gray-700">
              <Menu className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
