# Ví Tiền 🧧

PWA quản lý chi tiêu ngày Tết & cuộc sống — chạy offline, dữ liệu lưu **cục bộ trên máy** (localStorage), không gửi đi đâu cả.

## Tính năng
- **Tổng quan** — số dư, biểu đồ chi theo nhóm, đặt ngân sách & cảnh báo.
- **Thu chi** — ghi sắm Tết, biếu quà, ăn uống, đi lại…
- **Lì xì** — theo dõi nhận & cho.
- **Tiết kiệm** — sổ tiết kiệm có kỳ hạn, tính lãi, lọc đang gửi / hết hạn.
- **Đi làm** — quỹ phép & lịch sử nghỉ, thông tin cá nhân, lương (Gross → Net: BHXH/BHYT/BHTN, công đoàn, thuế).
- **Tiền nhà** — ghi theo chỉ số đồng hồ điện/nước → tự tính tiền, đánh dấu đã đóng.
- **Thông báo** 🔔 — nhắc sổ đến hạn, ngân sách gần hết/vượt…
- **Chế độ tối**, cài như app (Add to Home Screen), hoạt động offline.
- **Sao lưu / nhập lại** dữ liệu qua file `.json` (trong ⚙️ Cài đặt).

## Công nghệ
HTML/CSS/JS thuần, không framework. PWA với `service-worker.js` (network-first) + `manifest.json`.

## Chạy thử
Mở bằng một web server tĩnh bất kỳ (vd: Live Server), rồi mở `index.html`.

---
© Lê Thị Ngọc Dung · Junnie
