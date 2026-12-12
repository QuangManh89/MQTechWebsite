# MQTech Article Templates v1.0

- **Mã tài liệu:** `MQTECH-TPL-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 05)
- **Nguyên tắc:** Không ép mọi bài viết vào chung một khuôn mẫu. Mỗi loại bài dùng cấu trúc phục vụ đúng nhu cầu người đọc và được quyền tùy biến khi có lý do hợp lý.

---

## Mẫu A — Bài Hướng Dẫn Kỹ Thuật (Troubleshooting / How-to)

**Mục tiêu:** Giúp người đọc tự chẩn đoán an toàn, xử lý bước đơn giản và biết chính xác điểm dừng.

1. **Mở bài vào thẳng triệu chứng:** Mô tả đúng hiện tượng người đọc đang thấy; nêu rõ bài viết giúp kiểm tra được gì và giới hạn xử lý. *(Không nhồi địa danh BMT hay bán dịch vụ ngay đoạn mở đầu).*
2. **Phân biệt nhanh các nguyên nhân dễ nhầm lẫn:** (VD: máy không lên nguồn vs có nguồn không xuất hình vs lỗi Windows; pin chai vs lỗi sạc/mainboard).
3. **Kiểm tra ban đầu (không rủi ro):** Các bước quan sát, kiểm tra dây/nguồn/cài đặt cơ bản.
4. **Các phương án xử lý theo thứ tự từ an toàn → chuyên sâu:**
   - Mỗi bước có thao tác cụ thể, rõ phiên bản HĐH áp dụng.
   - Bất kỳ thao tác có rủi ro (Registry, phân vùng, driver hệ thống...) đều gắn khối **Cảnh báo + Điều kiện áp dụng + Cách sao lưu/khôi phục** trước khi làm.
5. **Khi nào cần dừng lại và gọi kỹ thuật viên:** Nêu rõ dấu hiệu phần cứng hoặc nguy cơ mất dữ liệu/hư hỏng nếu tiếp tục tự làm.
6. **Câu hỏi thường gặp (chỉ thêm khi người đọc thực sự hỏi)** + **Nguồn tham khảo & ngày kiểm tra**.
7. **CTA nhẹ, đúng ngữ cảnh:** Mời liên hệ MQTech khi các bước an toàn không khắc phục được.

---

## Mẫu B — Bài Dịch Vụ / Local Service

**Mục tiêu:** Trình bày rõ phạm vi, quy trình, chi phí minh bạch và điều kiện áp dụng — không nói quá.

1. **Vấn đề dịch vụ giải quyết & ai nên sử dụng:** (Nêu cả trường hợp chưa cần dùng dịch vụ nếu tự xử lý được).
2. **Quy trình tiếp nhận & kiểm tra:** Thực tế từng bước từ kiểm tra, báo giá trước khi làm đến nghiệm thu.
3. **Phương án xử lý / Hạng mục thực hiện:** Phân biệt xử lý tại nhà vs cần mang về cửa hàng (không cam kết "xử lý tại chỗ 100%").
4. **Chi phí tham khảo & yếu tố ảnh hưởng đến giá:**
   - Lấy đúng dữ liệu `CONFIRMED` từ [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md).
   - Ghi rõ: giá đã gồm công hay chưa, điều kiện phí đi lại tại nhà, các yếu tố làm giá thay đổi (model, hãng linh kiện, dung lượng, thời điểm) và **ngày cập nhật**.
5. **Chính sách bảo hành & bảo vệ dữ liệu:** Nêu đúng điều kiện và quy trình sao lưu, không cam kết "100%" vô điều kiện.
6. **Khu vực phục vụ thực tế:** Đúng tên đơn vị hành chính sau `01/07/2025` (kèm chú thích khu vực cũ nếu cần), nêu rõ điều kiện thời gian di chuyển.
7. **CTA rõ ràng:** Hotline/Zalo, địa chỉ tiệm, giờ làm việc, link đặt lịch.

---

## Mẫu C — Bài Ca Sửa Chữa Thực Tế (Repair Case Study)

**Mục tiêu:** Thể hiện chuyên môn thật của MQTech bằng bằng chứng xác thực (xem chi tiết tại [MQTech_Repair_Case_Template.md](./MQTech_Repair_Case_Template.md)).

1. **Thông tin thiết bị & bối cảnh ca sửa:** Model cụ thể, tình trạng khách phản ánh *(đã ẩn danh hoàn toàn thông tin khách)*.
2. **Dấu hiệu kiểm tra ban đầu & ảnh trước sửa.**
3. **Quá trình đo kiểm / chẩn đoán thực tế:** Giải thích cách loại trừ nguyên nhân.
4. **Nguyên nhân xác định được & phương án xử lý đã chọn** (giải thích vì sao chọn phương án này thay vì phương án tốn kém hơn).
5. **Kết quả sau sửa & bước nghiệm thu:** Số liệu đo thực tế nếu có (kèm điều kiện đo), ảnh sau sửa.
6. **Giới hạn còn tồn tại (nếu có) & kinh nghiệm rút ra cho người dùng dòng máy tương tự.**
7. **CTA tự nhiên:** Link về bài trụ cột hoặc trang dịch vụ tương ứng.

---

## Mẫu D — Bài Tư Vấn / So Sánh (Upgrade / Buying Guide)

**Mục tiêu:** Giúp khách chọn đúng nhu cầu và tránh mua linh kiện lãng phí.

1. **Xác định nhu cầu thực tế & tình trạng máy hiện tại.**
2. **Các lựa chọn phổ biến** (VD: SSD SATA vs NVMe, nâng SSD vs nâng RAM, Windows 11 vs máy cấu hình cũ).
3. **So sánh ưu – nhược điểm khách quan** (dựa trên thông số kỹ thuật có nguồn, không lấy kết quả 1 máy suy cho mọi máy).
4. **Các yếu tố bắt buộc phải kiểm tra trước khi mua/nâng cấp:** (khe cắm, chuẩn giao tiếp, bus RAM, giới hạn mainboard, tình trạng pin/nguồn).
5. **Gợi ý theo từng nhóm nhu cầu & ngân sách thực tế.**
6. **Kết luận ngắn gọn + nguồn tham khảo / ngày kiểm tra.**
