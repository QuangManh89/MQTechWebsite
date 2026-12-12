# MQTech Content Changelog v1.0

- **Mã tài liệu:** `MQTECH-LOG-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 10)
- **Nguyên tắc:** Không thay đổi ngày cập nhật chỉ để làm mới bề mặt. Mọi thay đổi đáng kể về chuẩn biên tập, bài viết hoặc chính sách đều phải ghi rõ **ngày, mã bài/tài liệu, lý do, tóm tắt thay đổi và người phê duyệt**.

---

## 1. Lịch sử phiên bản bộ tiêu chuẩn

| Ngày | Phiên bản | Thay đổi | Lý do | Người duyệt |
| :---: | :---: | :--- | :--- | :--- |
| 12/12/2026 | `v1.0` | Khởi tạo trọn bộ 11 tài liệu `docs/content-standard/` (Phase 1 Foundation & Phase 2 Business Facts Registry), kiểm kê chính xác 36 URL canonical live; chủ tiệm xác nhận `BF-12` (giá linh kiện SSD/RAM chưa gồm công) & `BF-13` (bản quyền phần mềm thương mại) và bàn giao bộ chuẩn sang Content Agent `724f0594`. | Xây dựng hệ thống kiểm soát chất lượng nội dung sau đánh giá biên tập `12/12/2026` (`6,5/10`). | Chủ tiệm MQTech |
| 12/12/2026 | `v1.1-registry` | Hoàn tất duyệt Phase 2 (`BF-14` → `BF-20`): bỏ `"bảo toàn dữ liệu 100%"` thay bằng quy trình 5 bước, giá pin gồm công thay & miễn phí đi lại nội thành, chưa hỗ trợ ngoại thành/Hòa Phú, BH tại tiệm & tận nơi, ưu đãi đặt lịch online áp cho dịch vụ & linh kiện, xác nhận email `lienhe@suamaytinhbmt.id.vn` & Fanpage; phát hiện 4 điểm cần đồng bộ trên `/admin/bang-gia` (`SSD/RAM` theo `BF-12`, Pin từ `400k`, Kiểm tra tại nhà `50k`, đối chiếu BH Pin MacBook `BF-18b`). | Đóng Phase 2 — mở khóa đầy đủ cho Phase 3 (Critical Risk Mitigation). | Chủ tiệm MQTech |
| 12/12/2026 | `v1.2-registry` | Chủ tiệm chốt dứt điểm `BF-18b`: BH Pin MacBook **`3 – 6 tháng`** (sửa mọi chỗ `6–12 tháng`); Mainboard Laptop **`3 – 6 tháng`**, Mainboard PC **`3 tháng`**; **Vệ sinh máy & Cài Windows không bảo hành, chỉ hỗ trợ `1 tuần`**. Hoàn tất **20/20** mục kinh doanh chính trong Registry. | Loại bỏ hoàn toàn mâu thuẫn chính sách bảo hành trước khi bước vào Phase 3–6. | Chủ tiệm MQTech |

---

## 2. Nhật ký cập nhật nội dung bài viết & trang dịch vụ

| Ngày | Mã bài / URL | Giai đoạn | Tóm tắt thay đổi thực chất | Điểm trước → sau | Người thực hiện | Người duyệt (Human Gate) |
| :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| 11/12/2026 | `/` , `/index`, `/dich-vu/sua-may-tinh-tai-nha-bmt`, `/dich-vu/sua-laptop-windows`, 6 bài cụm pin & dịch vụ | Pre-v1.0 | Sửa lỗi canonical `/index` + 308 redirect; đồng bộ `og:site_name`, `twitter` card, `<ol start>`, tên phường sau `01/07/2025`, chính sách phí kiểm tra `50.000đ` tại nhà, gỡ bảng giá cũ ở bài #26 (`laptop-sac-khong-vao-pin`), gỡ cụm `"15 Phút"` / `"Hơn 85%"`. | — | Source & Content Agent | Chủ tiệm MQTech |
| 12/12/2026 | `/`, `/dich-vu/[slug]`, `/kiem-tra-may-tinh`, `ArticleBody.tsx`, `BenchmarkTester.tsx`, `KeyboardTester.tsx`, `/admin/bai-viet` | Pre-Phase 6 (Sync Registry v1.2) | Đồng bộ toàn bộ code live theo `Business Facts Registry v1.2`: sửa BH pin MacBook (`3–6 tháng`), BH bàn phím (`3–6 tháng`), vệ sinh & cài Windows (`không bảo hành, hỗ trợ 1 tuần`); bỏ toàn bộ `"bảo toàn/giữ nguyên 100% dữ liệu"` → quy trình 5 bước (`BF-14`); cập nhật Win 10 EOL (`14/10/2025`) & bản quyền phần mềm (`BF-13`); bỏ `"miễn phí công lắp đặt"` SSD/RAM (`BF-12`); bỏ số liệu tuyệt đối `"10–20°C"`, `"10–15°C"`, `"gấp 5 lần"`, `"keo khô 6–12 tháng"`; sửa template chèn Bảng/FAQ trong `/admin/bai-viet`. | — | Source Agent | Chủ tiệm MQTech |
| *(Chờ Phase 3)* | `MQ-23` (`/bai-viet/sua-loi-chia-se-may-in-mang-lan-...`) | Phase 3 | *Dự kiến xử lý rủi ro Registry `RpcAuthnLevelPrivacyEnabled = 0` theo luồng Quality Gate.* | — | — | *Chờ duyệt* |
