# Học Trình - Study Path

## Cấu trúc dự án

- `index.html`: trang chính, chứa khung các màn hình và thứ tự nạp chức năng.
- `giao-dien.css`: điểm vào CSS; nạp các tệp trong thư mục `giao-dien/`.
- `giao-dien/`: CSS đánh số theo thứ tự nạp: nền tảng, màn hình, thành phần, tinh chỉnh, màn hình nhỏ.
- `du-lieu-chuong-trinh.json`: dữ liệu chương trình học, tách riêng khỏi mã chức năng.
- `chuc-nang/00-nen-tang/`: trạng thái, dữ liệu, lưu trữ, tiện ích, tìm kiếm, điều hướng và khởi động.
- Các thư mục `01-...` đến `10-...`: chức năng theo thứ tự màn hình trên web: đăng nhập, tổng quan, lịch học, môn học, luyện tập, sổ lỗi sai, bản đồ kiến thức, thống kê, hồ sơ và phòng tập trung.

Thứ tự thẻ `<script>` trong `index.html` phản ánh thứ tự màn hình; các tiện ích nền tảng được nạp trước và `khoi-dong.js` luôn nạp cuối. Khi thêm chức năng, đặt file vào thư mục màn hình tương ứng và cập nhật thẻ `<script>`.

## Chạy dự án

Ứng dụng tải dữ liệu chương trình bằng `fetch`, vì vậy hãy chạy qua máy chủ web thay vì mở trực tiếp `index.html`. Trong thư mục dự án, chạy:

```powershell
python -m http.server 8000
```

Sau đó mở `http://localhost:8000`.
