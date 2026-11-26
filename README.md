# 🎵 Spotify Clone (Turborepo)

Dự án **Spotify Clone** được xây dựng với:

- **Monorepo**: [Turborepo](https://turbo.build/repo)
- **Backend**: Node.js (Express/NestJS) + MongoDB
- **Frontend**: Next.js (React)
- **Auth**: [Clerk](https://clerk.com/)
- **Cloudinary**: Lưu trữ media (ảnh, nhạc)

---

## 🚀 Cấu trúc dự án

```
.
├── apps
│   ├── backend     # Node.js + MongoDB (API)
│   └── frontend    # Next.js (client)
├── package.json    # Scripts để chạy toàn bộ dự án
├── turbo.json      # Turbo pipeline config
└── README.md
```

---

## ⚙️ Yêu cầu môi trường

- Node.js >= 18
- npm >= 9
- MongoDB (local hoặc Atlas)
- Tài khoản [Clerk](https://clerk.com/) để quản lý user authentication
- Tài khoản [Cloudinary](https://cloudinary.com/) để upload media

---

## 📦 Cài đặt

### 1. Clone project

```bash
git clone https://github.com/quangnguyentan/spotify_clone.git
cd spotify_clone
```

### 2. Cài đặt dependencies

```bash
npm install
```

---

## ⚙️ Cấu hình môi trường

Tạo `apps/backend/.env` và `apps/frontend/.env.local` từ các file `.env.example`
tương ứng. Dùng publishable key và secret key của cùng một Clerk application.
Không commit các file env chứa khóa thật.

Frontend dùng `NEXT_PUBLIC_BACKEND_URL` làm origin backend (không thêm `/api`).
Backend dùng `FRONTEND_URLS` làm danh sách origin frontend, phân tách bằng dấu
phẩy.

---

## 🚀 Chạy dự án

Chạy tại thư mục root:

```bash
npm run dev
```

- **Backend**: `http://localhost:8080`
- **Frontend**: `http://localhost:3000`

Turbo sẽ tự động chạy song song cả **frontend** và **backend**.

---

## 🖼️ Tích hợp Cloudinary

- Đăng ký tài khoản [Cloudinary](https://cloudinary.com/)
- Lấy `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Cập nhật vào `apps/backend/.env`

---

## 🔑 Tích hợp Clerk

- Đăng ký tài khoản [Clerk](https://clerk.com/)
- Đặt `CLERK_PUBLISHABLE_KEY` và `CLERK_SECRET_KEY` cho backend.
- Đặt `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` và `CLERK_SECRET_KEY` cho frontend.
- Hai ứng dụng phải dùng key thuộc cùng một Clerk application.

## 🚀 Deploy Vercel và Render

- **Render (backend):** đặt `FRONTEND_URLS` thành URL Vercel đầy đủ, ví dụ
  `https://your-app.vercel.app`. Có thể thêm nhiều origin, phân tách bằng dấu phẩy.
  Cấu hình thêm `MONGODB_URI`, `MONGODB_DB_NAME`, Clerk, Cloudinary và `ADMIN_EMAIL`.
  Render tự cấp `PORT`.
- **Vercel (frontend):** đặt `NEXT_PUBLIC_BACKEND_URL` thành origin Render,
  ví dụ `https://your-api.onrender.com`, cùng `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  và `CLERK_SECRET_KEY` trong Project Settings → Environment Variables.
- Sau khi đổi biến, redeploy cả hai service. Không đặt secret key dưới tên biến
  `NEXT_PUBLIC_*`.

---
