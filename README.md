# Ứng Dụng Đếm Cử Động Thai Nhi

Đây là ứng dụng web đơn giản giúp theo dõi và ghi nhận cử động của thai nhi. Ứng dụng được xây dựng bằng HTML, CSS và JavaScript thuần.

## Tính năng

- Ghi nhận thời gian cử động của thai nhi bằng cách nhấn nút
- Hiển thị số lần cử động trong ngày và trong giờ hiện tại
- Hiển thị lịch sử cử động theo bảng, phân loại theo ngày và giờ
- Tô đỏ các dòng có số lần cử động dưới 4 lần/giờ
- Xuất dữ liệu ra file PDF để đem đi khám thai
- Lưu dữ liệu vào file txt và localStorage

## Cách sử dụng

1. Mở file `index.html` trong trình duyệt
2. Mỗi khi thai nhi cử động, nhấn nút "Ghi Nhận Cử Động"
3. Xem thống kê và lịch sử cử động trong bảng
4. Nhấn nút "Xuất PDF" để tạo báo cáo PDF

## Cấu trúc dữ liệu

Dữ liệu được lưu trữ dưới dạng JSON với cấu trúc:

```json
{
  "YYYY-MM-DD": {
    "giờ (0-23)": ["timestamp1", "timestamp2", ...]
  }
}
```

## Lưu ý

- Dữ liệu được lưu trong localStorage của trình duyệt và có thể tải xuống dưới dạng file txt
- Các dòng được tô đỏ trong bảng thể hiện số lần cử động dưới 4 lần/giờ
- Báo cáo PDF bao gồm tất cả dữ liệu lịch sử cử động


