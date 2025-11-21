# FE Stock - Ứng dụng Chứng khoán Việt Nam

Ứng dụng web theo dõi thị trường chứng khoán Việt Nam với dữ liệu realtime (giả lập), được xây dựng bằng Next.js 14, TypeScript, và Tailwind CSS.

## 🚀 Tính năng

### 📊 Tổng quan thị trường
- Hiển thị 3 chỉ số chính: VN-INDEX, HNX-INDEX, UPCOM-INDEX
- Cập nhật giá tự động mỗi 5 giây
- Thống kê số mã tăng/giảm/tham chiếu
- Hiển thị khối lượng và giá trị giao dịch

### 💹 Danh sách cổ phiếu
- Hiển thị 15+ mã cổ phiếu phổ biến (VNM, VIC, VHM, VCB, FPT, HPG...)
- Cập nhật giá realtime với hiệu ứng animation
- Lọc theo ngành: Tài chính, Bất động sản, Công nghệ, Năng lượng...
- Sắp xếp theo: % thay đổi, khối lượng, tên
- Card hiển thị đẹp mắt với thông tin đầy đủ

### 📈 Trang chi tiết cổ phiếu
- Biểu đồ giá 5 ngày với Recharts
- Thông tin giao dịch: KL, giá trị, cao/thấp 52 tuần
- Thông tin tài chính: P/E, EPS, cổ tức, vốn hóa
- Tin tức liên quan
- Thêm/xóa khỏi danh mục theo dõi

### ⭐ Danh mục theo dõi (Watchlist)
- Lưu trữ cổ phiếu yêu thích
- Thống kê tổng hợp danh mục
- Xóa từng mã hoặc xóa tất cả
- Dữ liệu lưu trong localStorage

### 📰 Tin tức
- 8+ tin tức giả lập thực tế
- Lọc theo danh mục: Thị trường, Doanh nghiệp, Chính sách
- Lọc theo thời gian: Hôm nay, 7 ngày, 30 ngày
- Hiển thị mã cổ phiếu liên quan

### 🎨 Giao diện
- Dark mode / Light mode
- Responsive design (mobile, tablet, desktop)
- Animations mượt mà
- Icons đẹp từ Lucide React
- Màu sắc chuyên nghiệp

## 🛠️ Công nghệ sử dụng

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date**: date-fns

## 📦 Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Chạy development server:
```bash
npm run dev
```

3. Mở trình duyệt tại: [http://localhost:3000](http://localhost:3000)

## 📁 Cấu trúc dự án

```
FE_stock/
├── app/
│   ├── layout.tsx          # Layout chính
│   ├── page.tsx            # Trang chủ
│   ├── globals.css         # CSS global
│   ├── stock/
│   │   └── [symbol]/
│   │       └── page.tsx    # Trang chi tiết cổ phiếu
│   ├── watchlist/
│   │   └── page.tsx        # Trang danh mục theo dõi
│   └── news/
│       └── page.tsx        # Trang tin tức
├── components/
│   ├── Navbar.tsx          # Navigation bar
│   ├── StockCard.tsx       # Card hiển thị cổ phiếu
│   ├── PriceChart.tsx      # Biểu đồ giá
│   ├── NewsCard.tsx        # Card tin tức
│   └── MarketOverview.tsx  # Tổng quan thị trường
├── data/
│   ├── stocks.json         # Dữ liệu cổ phiếu & tin tức
│   └── historical-prices.json  # Lịch sử giá
└── package.json
```

## 📊 Dữ liệu mẫu

### Cổ phiếu (15 mã)
- **Ngân hàng**: VCB, TCB, CTG
- **Bất động sản**: VIC, VHM, VRE
- **Công nghệ**: FPT
- **Tiêu dùng**: VNM, MSN, SAB
- **Công nghiệp**: HPG
- **Bán lẻ**: MWG
- **Năng lượng**: GAS, PLX, POW

### Tin tức (8 bài)
- Tin thị trường
- Tin doanh nghiệp
- Tin chính sách
- Kết quả kinh doanh
- Dự án mới
- Hợp đồng xuất khẩu

## 🔄 Tính năng Realtime

- Giá cổ phiếu cập nhật mỗi 3-5 giây
- Biến động ngẫu nhiên trong khoảng ±2%
- Animation khi giá thay đổi
- Chỉ số thị trường cũng cập nhật theo

## 🌙 Dark Mode

- Tự động lưu preference
- Toggle dễ dàng trên Navbar
- Toàn bộ components hỗ trợ dark mode

## 📱 Responsive

- Mobile: 1 cột
- Tablet: 2 cột
- Desktop: 3-4 cột
- Navigation thu gọn trên mobile

## 🎯 Build & Deploy

Build production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## 📝 Lưu ý

- Dữ liệu là giả lập, chỉ mang tính chất demo
- Giá cập nhật realtime là random, không phản ánh thị trường thực
- Danh mục theo dõi lưu trong localStorage của trình duyệt
- Phù hợp cho mục đích học tập và demo

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Hãy tạo issue hoặc pull request.

## 📄 License

MIT License - Tự do sử dụng cho mục đích cá nhân và thương mại.

---

**Phát triển bởi FE Stock Team** 🚀
