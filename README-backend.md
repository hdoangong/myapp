# Backend Đếm Cử Động Thai Nhi

Backend đơn giản để lưu trữ dữ liệu cho ứng dụng đếm cử động thai nhi.

## Cài đặt

1. Cài đặt Node.js (phiên bản 14 trở lên)
2. Clone repository
3. Cài đặt các gói phụ thuộc:

```bash
npm install
```

## Khởi động server

```bash
npm start
```

Hoặc để phát triển (với nodemon tự động khởi động lại khi có thay đổi):

```bash
npm run dev
```

Server sẽ chạy tại http://localhost:3000

## API Endpoints

### GET /api/movements
Lấy tất cả dữ liệu cử động thai nhi.

**Phản hồi:**
```json
{
  "YYYY-MM-DD": {
    "giờ (0-23)": ["timestamp1", "timestamp2", ...]
  }
}
```

### POST /api/movements
Lưu toàn bộ dữ liệu cử động thai nhi.

**Body Request:**
```json
{
  "YYYY-MM-DD": {
    "giờ (0-23)": ["timestamp1", "timestamp2", ...]
  }
}
```

**Phản hồi:**
```json
{
  "success": true,
  "message": "Dữ liệu đã được lưu thành công"
}
```

### POST /api/movements/add
Thêm một cử động mới.

**Body Request:**
```json
{
  "dateKey": "YYYY-MM-DD",
  "hourKey": 0-23,
  "timestamp": "ISO timestamp"
}
```

**Phản hồi:**
```json
{
  "success": true,
  "message": "Đã thêm cử động mới"
}
```

## Cấu trúc dữ liệu

Dữ liệu được lưu trữ trong file `data/movement_data.json` với cấu trúc:

```json
{
  "YYYY-MM-DD": {
    "giờ (0-23)": ["timestamp1", "timestamp2", ...]
  }
}
```

## Tích hợp với Frontend

1. Đặt các file frontend vào thư mục `public`
2. Thêm file `api-client.js` vào frontend để tương tác với API
3. Cập nhật script.js để sử dụng API client

## Triển khai lên Heroku

1. Tạo tài khoản Heroku
2. Cài đặt Heroku CLI
3. Đăng nhập vào Heroku CLI:
```bash
heroku login
```
4. Tạo ứng dụng Heroku:
```bash
heroku create ten-ung-dung
```
5. Đẩy code lên Heroku:
```bash
git push heroku main
```

## Lưu ý

- Backend này chỉ sử dụng file JSON để lưu trữ dữ liệu, phù hợp cho ứng dụng nhỏ và đơn giản
- Không có xác thực người dùng, nên chỉ phù hợp cho mục đích cá nhân
- Dữ liệu được lưu trữ trên server, giúp truy cập từ nhiều thiết bị khác nhau


