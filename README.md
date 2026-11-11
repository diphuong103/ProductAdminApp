# Mô Hình Store — Admin

Ứng dụng Expo/React Native quản lý sản phẩm mô hình, dùng Firebase Authentication + Cloud Firestore và imgbb để lưu ảnh. Các route được quản lý bằng Expo Router.

## Cấu trúc chính

```text
src/
├── app/                    # Expo Router screens
├── components/             # Admin layout, dialogs, product UI
├── features/               # Auth and product state hooks
├── lib/                    # Firebase, image upload, Excel export
├── services/               # Firestore CRUD and seed import
└── types/                  # Product data types
```

The admin app includes product CRUD, stock summaries, search and filters, and Excel export from the product list.

## Dữ liệu sản phẩm

Mỗi tài liệu trong collection `products` chỉ gồm bốn trường đề bài yêu cầu:

```json
{
  "name": "Mô hình Gundam",
  "price": 250000,
  "quantity": 5,
  "image": "https://i.ibb.co/..."
}
```

ID do Firestore cấp là document ID, không phải trường bổ sung của sản phẩm.

## Cấu hình dịch vụ

1. Tạo file `.env` cạnh `package.json` dựa trên `.env.example`.
2. Điền cấu hình Web app của Firebase vào các biến `EXPO_PUBLIC_FIREBASE_*`.
3. Bật Email/Password trong Firebase Authentication và tạo tài khoản admin.
4. Tạo API key ImgBB và điền vào `EXPO_PUBLIC_IMGBB_API_KEY` nếu muốn upload ảnh từ app.
5. Tạo collection Firestore tên `products`. Cấu hình Firestore Rules để chỉ admin đã xác thực được đọc/ghi.

Không đưa `.env`, service-account JSON hoặc khóa riêng vào GitHub. Firebase Admin SDK credentials chỉ dùng ở backend bảo mật, không dùng trong Expo client.

> Biến `EXPO_PUBLIC_*` được đóng gói trong ứng dụng client. Firebase Web API key không phải khóa quản trị, nhưng imgbb API key cũng có thể bị trích xuất từ app; với triển khai thực tế nên chuyển upload qua backend có kiểm soát.

## Cài đặt và chạy

```bash
npm install
npx expo start
```

Chạy ứng dụng web bằng `npm run web`.

## Kiểm tra mã nguồn

```bash
npx expo lint
npx tsc --noEmit
```
