# MQTech Editorial Checklist v1.0 (Quality Gate 4 Lớp)

- **Mã tài liệu:** `MQTECH-CHK-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md)
- **Nguyên tắc vận hành:** `Phát hiện` → `Giải thích` → `Đề xuất` → `Chờ duyệt` (Không tự sửa hàng loạt, không tự duyệt bài có rủi ro).

---

## 1. Cổng chặn Critical Fail (Kiểm tra TRƯỚC khi chấm điểm)

Nếu **bất kỳ ô nào dưới đây là CÓ**, trạng thái bài viết lập tức là **`BLOCKED — CRITICAL FAIL`** (không được xuất bản cho tới khi sửa và có con người xác nhận):

- [ ] Có hướng dẫn chỉnh Registry, BIOS, phân vùng/format, pin Li-ion, điện áp hoặc hạ cấp bảo mật mà **thiếu cảnh báo rủi ro, điều kiện áp dụng, hoặc bước sao lưu/khôi phục**?
- [ ] Có cam kết tuyệt đối không thể bảo đảm (`bảo toàn dữ liệu 100%`, `khắc phục 100%`, `giảm ngay 20°C`, `không bao giờ tái phát`)?
- [ ] Có số liệu tỷ lệ (`60%`, `80%`, `90%`...) hoặc kết quả đo nhiệt/hiệu năng không có nguồn hoặc không phải dữ liệu đo thực tế?
- [ ] Giới thiệu ca sửa chữa không có thật là trải nghiệm của MQTech, hoặc lấy ảnh mạng giả làm ảnh ca sửa của tiệm?
- [ ] Quảng bá/gây hiểu lầm phần mềm thương mại (Microsoft Office, Adobe, AutoCAD...) đi kèm miễn phí bản quyền?
- [ ] Đưa giá dịch vụ, phí kiểm tra, thời gian có mặt hoặc chế độ bảo hành chưa có trạng thái `CONFIRMED` trong [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md) như chính sách chính thức?
- [ ] Có hình ảnh hoặc chi tiết làm lộ thông tin cá nhân, màn hình dữ liệu khách, số điện thoại/serial nhận diện chủ máy?
- [ ] Trích dẫn sai hoặc bóp méo tài liệu của Microsoft, Apple hoặc nhà sản xuất?

---

## 2. Kiểm duyệt 4 lớp (Module 09)

### Lớp 1 — Content Review
- [ ] Xác định rõ 1 Search Intent chính; không giẫm chân với bài khác cùng cụm.
- [ ] Người đọc nhận được giá trị thực tế kể cả khi không thuê dịch vụ MQTech.
- [ ] Không độn chữ bằng cách lặp lại cùng một ý dưới nhiều câu văn khác nhau.
- [ ] Không chèn FAQ chỉ để nhồi từ khóa.
- [ ] Cấu trúc phù hợp loại bài ([MQTech_Article_Templates.md](./MQTech_Article_Templates.md)), không ép khuôn cứng nhắc.

### Lớp 2 — Technical Review
- [ ] Mọi khẳng định kỹ thuật khớp tài liệu nguồn ưu tiên ([MQTech_Source_Guidelines.md](./MQTech_Source_Guidelines.md)).
- [ ] Ghi rõ phiên bản HĐH, model máy, phạm vi áp dụng khi thông tin phụ thuộc thiết bị/phiên bản (ví dụ: Windows 10 Home/Pro đã hết hỗ trợ tiêu chuẩn từ `14/10/2025`).
- [ ] Các bước tự xử lý sắp theo thứ tự **từ an toàn nhất đến chuyên sâu hơn**.
- [ ] Chỉ rõ **điều kiện dừng** và khi nào cần chuyển kỹ thuật viên kiểm tra trực tiếp.
- [ ] Đủ cảnh báo an toàn cho mọi nhóm rủi ro thuộc [MQTech_Technical_Verification_Guide.md](./MQTech_Technical_Verification_Guide.md).

### Lớp 3 — Brand & Business Review
- [ ] Giọng văn MQTech: khách quan, điềm tĩnh, không hù dọa hỏng chip/mất máy để ép bán.
- [ ] Toàn bộ hotline, địa chỉ, giờ làm, phí kiểm tra, bảo hành, khu vực phường sau `01/07/2025` khớp 100% với [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md).
- [ ] Giá cả (nếu có) ghi rõ: giá tham khảo hay trọn gói, yếu tố ảnh hưởng giá, và **ngày cập nhật**.
- [ ] CTA đặt tự nhiên, đúng nhu cầu người đọc tại vị trí đó.

### Lớp 4 — Publishing Review
- [ ] `<title>` & `seoTitle` phản ánh đúng nội dung, không lặp hậu tố `| MQTech BMT`, độ dài hợp lý.
- [ ] `meta description` rõ ràng, không chứa cam kết tuyệt đối hoặc thông tin mâu thuẫn thân bài.
- [ ] URL/slug giữ nguyên đối với bài đã index (không đổi slug tùy tiện).
- [ ] Heading `H1` duy nhất, `H2/H3` phân cấp rõ; danh sách đánh số `1. 2. 3.` xuống dòng chuẩn.
- [ ] Ảnh sắc nét, alt text mô tả đúng thực tế (không nhồi từ khóa), phân biệt rõ ảnh minh họa vs ảnh ca sửa thật.
- [ ] Internal links có ích cho người đọc, đúng anchor, không link vòng lặp vô nghĩa.
- [ ] Đã kiểm tra hiển thị trên màn hình điện thoại (bảng giá, danh sách, ảnh, khoảng cách chữ).
- [ ] Ghi ngày cập nhật thực chất (chỉ đổi khi có chỉnh sửa đáng kể) và cập nhật [MQTech_Content_Changelog.md](./MQTech_Content_Changelog.md).

---

## 3. Phiếu chấm điểm (Thang 100)

| Tiêu chí | Trọng số | Điểm (0–5) | Quy đổi `(Điểm/5 × Trọng số)` | Ghi chú dẫn chứng |
| :--- | :---: | :---: | :---: | :--- |
| 1. Độ chính xác kỹ thuật và an toàn | 25 | ___ | ___ | |
| 2. Giá trị giải quyết vấn đề | 20 | ___ | ___ | |
| 3. Bằng chứng và độ minh bạch | 15 | ___ | ___ | |
| 4. Tính độc đáo và kinh nghiệm MQTech | 10 | ___ | ___ | |
| 5. Ngôn ngữ và khả năng đọc hiểu | 10 | ___ | ___ | |
| 6. Tính trung thực thông tin dịch vụ | 10 | ___ | ___ | |
| 7. Search Intent và SEO | 5 | ___ | ___ | |
| 8. Cấu trúc và trải nghiệm đọc | 5 | ___ | ___ | |
| **Tổng điểm** | **100** | | **___ / 100** | **Kết quả:** `Excellent / Good / Needs Revision / Major Revision / Rebuild` |

---

## 4. Mẫu báo cáo Quality Gate (Bắt buộc dùng khi AI rà soát bài)

```markdown
### Quality Gate Report — [Article ID] [Tiêu đề]
- **URL:** ...
- **Critical Fail:** KHÔNG / CÓ (liệt kê cụ thể)
- **Điểm sơ bộ:** XX/100 (chờ con người xác nhận)
- **Các mục cần xử lý (Phát hiện → Giải thích → Đề xuất):**
  1. **Phát hiện:** (trích nguyên văn câu/đoạn)
     **Giải thích:** (vi phạm module nào / rủi ro gì)
     **Đề xuất:** (phương án viết lại cụ thể)
     **Cần duyệt:** `[ ] Chủ tiệm / Kỹ thuật viên xác nhận`
```
