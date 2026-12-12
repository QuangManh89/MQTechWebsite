# MQTech SEO & Local SEO Guidelines v1.0

- **Mã tài liệu:** `MQTECH-SEO-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 06)
- **Mục đích:** Bảo đảm tối ưu SEO và Local SEO tại Buôn Ma Thuột một cách trung thực, không ăn thịt từ khóa (cannibalization) và không đánh đổi chất lượng để chạy theo điểm số công cụ.

---

## 1. Quy tắc Search Intent & Kiến trúc nội dung

- **Mỗi URL chỉ nhắm 1 Search Intent chính.** Trước khi tạo bài mới, bắt buộc đối chiếu [MQTech_Content_Audit_Tracker.md](./MQTech_Content_Audit_Tracker.md).
- **Phân định 5 vai trò rõ ràng:**
  1. **Pillar Article:** Tổng quan đầy đủ cho 1 chủ đề dịch vụ/sửa chữa lớn (VD: `/bai-viet/thay-pin-laptop-buon-ma-thuot`), giữ bảng giá chuẩn + quy trình + link xuống các bài nhánh.
  2. **Supporting Article:** Đi sâu 1 lỗi cụ thể hoặc 1 dòng máy (VD: bài chẩn đoán `sạc không vào pin` #26 hoặc bài dòng máy `Dell`), link về Pillar bằng anchor mô tả rõ đích đến — **không lặp lại bảng giá đầy đủ gây lệch số liệu**.
  3. **Service Page (`/dich-vu/...`):** Trang đặt dịch vụ cốt lõi, không để bài blog trùng tên/trùng ý định cạnh tranh trực tiếp với trang dịch vụ.
  4. **Location Article:** Chỉ duy trì khi có thông tin địa bàn, phạm vi di chuyển, bối cảnh phục vụ thực sự khác biệt — **cấm nhân bản bài chỉ bằng cách thay tên phường/đường**.
  5. **Case Study:** Bài ca sửa chữa thực tế gắn model cụ thể, bổ trợ độ tin cậy và link tự nhiên về Pillar/Service Page.

---

## 2. Quy chuẩn Local SEO tại Buôn Ma Thuột

### 2.1. Chuẩn phạm vi phục vụ tận nhà & đơn vị hành chính sau sáp nhập (`01/07/2025`)
- **3 phường MQTech hiện PHỤC VỤ TẬN NHÀ (`BF-06`):**
  - **Phường Tân Lập** *(trụ sở cửa hàng MQTech)*.
  - **Phường Tân An**.
  - **Phường Buôn Ma Thuột** *(hợp nhất từ Thành Công, Tân Tiến, Tân Thành, Tự An, Tân Lợi và xã Cư Êbur)*.
- **Khu vực CHƯA hỗ trợ tận nhà (`BF-17` — khách có thể mang máy trực tiếp đến cửa hàng):**
  - **Phường Thành Nhất** *(bao gồm Khánh Xuân cũ)*, **Phường Ea Kao**, **Xã Hòa Phú** và các vùng ngoại thành/huyện lân cận.
- **Cách viết tự nhiên (vừa đúng hành chính vừa đúng phạm vi thực tế):**
  - Viết dạng: `"Phường Tân Lập, Phường Tân An và Phường Buôn Ma Thuột (khu vực Tân Lợi, Tự An, Tân Thành, Thành Công, Tân Tiến cũ)"`.
  - Không liệt kê Phường Thành Nhất, Phường Ea Kao, Xã Hòa Phú hay cụm "toàn TP. Buôn Ma Thuột" vào phạm vi sửa tận nhà.

### 2.2. Chống nhồi từ khóa địa phương
- Bài kiến thức/hướng dẫn sửa lỗi (VD: `Excel Not Responding`, `Laptop chơi game nóng`, `Lỗi máy in LAN`) **không cần** nhồi `"Buôn Ma Thuột"` hay danh sách phường vào ngay câu mở đầu hoặc mọi tiêu đề phụ.
- Chỉ nhắc địa bàn Buôn Ma Thuột tại phần tư vấn hỗ trợ/CTA khi người đọc cần kỹ thuật viên kiểm tra trực tiếp.
- Không dựng chi nhánh, cơ sở hay khu vực phục vụ không tồn tại.

---

## 3. Quy tắc Kỹ thuật On-page & Quản lý bài trùng lặp

1. **Title & Template:** Website sử dụng `title.template = "%s | MQTech BMT"` (`+13 ký tự`). Không tự gõ thêm `| MQTech BMT` vào trường `seoTitle` trong Admin để tránh lặp hậu tố.
2. **Không tự bịa số liệu SEO:** Không ghi lượng tìm kiếm hay mức độ cạnh tranh nếu không có dữ liệu kiểm chứng từ Google Search Console / công cụ đo thực tế.
3. **FAQ & Schema:** Chỉ viết FAQ cho những câu khách hàng thực sự hỏi; nội dung JSON-LD phải khớp 100% văn bản hiển thị trên trang. Không thêm FAQ/Schema chỉ để nhồi từ khóa.
4. **Liên kết nội bộ:** Đặt link nơi người đọc thực sự cần đọc tiếp (VD: từ bài chẩn đoán sang bảng giá trụ cột, từ trang dịch vụ sang bài hướng dẫn liên quan).
5. **Xử lý bài trùng lặp (An toàn URL):**
   - **Tuyệt đối không xóa bài tùy tiện** khi thấy trùng chủ đề.
   - Quy trình bắt buộc: Kiểm tra trạng thái index, impressions/clicks trong Search Console, internal links đang trỏ tới → sau đó mới chọn 1 trong 4 hướng: `REVISE` (tách rõ góc tiếp cận), `MERGE` + `301 REDIRECT`, hoặc `RETIRE` có kế hoạch và ghi vào [MQTech_Content_Changelog.md](./MQTech_Content_Changelog.md).
