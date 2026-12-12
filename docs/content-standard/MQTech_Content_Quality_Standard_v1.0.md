# MQTech Content Quality Standard v1.0

- **Mã tài liệu:** `MQTECH-CQS-1.0`
- **Phiên bản:** `1.0` (Khởi tạo ngày `12/12/2026`)
- **Phạm vi áp dụng:** Toàn bộ 36 bài viết hiện hữu trên `https://suamaytinhbmt.id.vn/bai-viet`, các trang dịch vụ và mọi nội dung xuất bản trong tương lai.
- **Đối tượng sử dụng:** Chủ tiệm MQTech, kỹ thuật viên, người biên tập, AI Agent và các MQTech Content Skills.
- **Khẩu hiệu chuẩn:** **Accurate. Honest. Useful.**

---

## 1. Triết lý & 4 Nguyên tắc vận hành bất biến

### 1.1. Thứ tự ưu tiên chất lượng
> **Độ chính xác > Độ trung thực với nguồn thông tin > Tính hữu ích > Giọng văn > SEO > Sáng tạo.**

- Không hy sinh độ chính xác kỹ thuật để viết tiêu đề giật gân.
- Không bịa đặt số liệu, kết quả đo, lời chứng thực hay ca sửa để tạo cảm giác chuyên nghiệp.
- Không biến mọi bài kiến thức thành bài quảng cáo dịch vụ theo khuôn mẫu.

### 1.2. Bốn nguyên tắc vận hành bắt buộc
1. **Không sửa nội dung hàng loạt bằng Find & Replace.** Mọi bài viết phải được đọc ngữ cảnh và biên tập riêng.
2. **Không để AI tự xác nhận chính sách hoặc số liệu kinh doanh.** Mọi thông tin chưa được chủ tiệm xác nhận phải giữ trạng thái `NEEDS_CONFIRMATION`.
3. **Không cho phép công cụ chấm điểm tự động phê duyệt bài có rủi ro.** Điểm số SEO hoặc điểm biên tập không bao giờ vượt qua cổng `Critical Fail`.
4. **Không đánh đổi chất lượng và sự trung thực để chạy tiến độ.** Thà sửa chắc từng bài hơn xử lý qua loa cả 36 bài.

**Cơ chế Quality Gate bắt buộc:**
`Phát hiện` → `Giải thích` → `Đề xuất` → `Chờ duyệt (Human Approval Gate)`
*(Tuyệt đối không vận hành theo kiểu: Phát hiện → Tự động sửa → Tự xuất bản).*

---

## 2. Mười Module tiêu chuẩn (v1.0)

| Module | Tên module | Tài liệu hướng dẫn chi tiết |
| :--- | :--- | :--- |
| **Module 01** | Content Philosophy & Brand Voice | Quy định ngay tại mục 3 bên dưới |
| **Module 02** | Technical Accuracy & Source Verification | [MQTech_Technical_Verification_Guide.md](./MQTech_Technical_Verification_Guide.md) & [MQTech_Source_Guidelines.md](./MQTech_Source_Guidelines.md) |
| **Module 03** | Evidence & First-hand Experience | [MQTech_Repair_Case_Template.md](./MQTech_Repair_Case_Template.md) |
| **Module 04** | Reader Value & Problem Solving | [MQTech_Editorial_Checklist_v1.0.md](./MQTech_Editorial_Checklist_v1.0.md) |
| **Module 05** | Article Structure & Writing Guidelines | [MQTech_Article_Templates.md](./MQTech_Article_Templates.md) & [MQTech_Content_Brief_Template.md](./MQTech_Content_Brief_Template.md) |
| **Module 06** | SEO & Local SEO Integrity | [MQTech_SEO_Local_Guidelines.md](./MQTech_SEO_Local_Guidelines.md) |
| **Module 07** | Business Facts & Commercial Transparency | [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md) |
| **Module 08** | Safety, Privacy & Risk Control | [MQTech_Technical_Verification_Guide.md](./MQTech_Technical_Verification_Guide.md) |
| **Module 09** | Editorial Quality Assurance (4 lớp) | [MQTech_Editorial_Checklist_v1.0.md](./MQTech_Editorial_Checklist_v1.0.md) |
| **Module 10** | Content Maintenance & Versioning | [MQTech_Content_Changelog.md](./MQTech_Content_Changelog.md) & [MQTech_Content_Audit_Tracker.md](./MQTech_Content_Audit_Tracker.md) |

---

## 3. Module 01 — Brand Voice & Diễn đạt chuẩn

### 3.1. Hình ảnh chuyên môn MQTech
- Kỹ thuật viên thực tế tại Buôn Ma Thuột: nói rõ, dễ hiểu, không dùng thuật ngữ để hù dọa khách.
- Tư vấn khách quan: chỉ ra khi nào khách nên tự xử lý, khi nào chưa cần nâng cấp/thay linh kiện, khi nào cần đo kiểm trực tiếp.
- Minh bạch giới hạn: sẵn sàng nói *"cần đo kiểm trực tiếp để kết luận"* thay vì đoán bệnh qua màn hình.

### 3.2. Bảng đối chiếu diễn đạt

| Tránh dùng (Cấm / Rủi ro) | Chuyển sang diễn đạt chuẩn |
| :--- | :--- |
| Khắc phục triệt để 100% / hiệu quả 100% | Khắc phục theo nguyên nhân xác định sau kiểm tra; nêu rõ trường hợp ngoại lệ |
| Bảo toàn dữ liệu 100% / Giữ nguyên 100% dữ liệu | Kiểm tra sức khỏe ổ cứng, sao lưu dữ liệu theo danh mục khách chọn và xác nhận mở lại tệp trước khi cài |
| Giảm nhiệt ngay 10–20°C / Keo khô sau 8–12 tháng | Hiệu quả giảm nhiệt phụ thuộc thiết kế máy và tình trạng cũ; đánh giá bằng đo kiểm trước và sau xử lý |
| Hơn 60% / 80% / 90% do... *(không có thống kê)* | Diễn đạt định tính ("một trong các nguyên nhân phổ biến") hoặc trích nguồn/số liệu có phương pháp rõ |
| Sửa mọi lỗi trong 15 phút / có mặt siêu tốc | Thời gian xử lý phụ thuộc tình trạng lỗi và linh kiện; ghi rõ phạm vi và điều kiện di chuyển nội thành |
| Cài kèm Office / Photoshop / AutoCAD miễn phí | Hỗ trợ cài đặt và kích hoạt theo tài khoản hoặc giấy phép sử dụng hợp lệ của khách hàng |

---

## 4. Hệ thống chấm điểm chất lượng (Thang 100) & Critical Fail

### 4.1. Trọng số 8 tiêu chí
Mỗi tiêu chí chấm thang `0–5`, tính điểm: `Điểm = (Điểm đánh giá / 5) × Trọng số`.

| STT | Tiêu chí | Trọng số |
| :---: | :--- | :---: |
| 1 | Độ chính xác kỹ thuật và an toàn | **25** |
| 2 | Giá trị giải quyết vấn đề | **20** |
| 3 | Bằng chứng và độ minh bạch | **15** |
| 4 | Tính độc đáo và kinh nghiệm MQTech | **10** |
| 5 | Ngôn ngữ và khả năng đọc hiểu | **10** |
| 6 | Tính trung thực của thông tin dịch vụ | **10** |
| 7 | Search Intent và SEO | **5** |
| 8 | Cấu trúc và trải nghiệm đọc | **5** |
| | **Tổng cộng** | **100** |

### 4.2. Phân loại kết quả
- **90–100 (`Excellent`):** Đủ chuẩn xuất bản sau khi hoàn tất phê duyệt.
- **85–89 (`Good`):** Đạt tiêu chuẩn.
- **75–84 (`Needs Revision`):** Cần chỉnh sửa có chọn lọc.
- **60–74 (`Major Revision`):** Cần biên tập lại đáng kể.
- **Dưới 60 (`Rebuild`):** Viết lại hoặc tổ chức lại (hợp nhất/chuyển hướng).

### 4.3. Cổng chặn Critical Fail (BLOCK vô điều kiện)
Bất kể tổng điểm bao nhiêu, bài viết bị **BLOCK** nếu dính bất kỳ lỗi nào sau đây:
1. Hướng dẫn kỹ thuật sai có nguy cơ hỏng thiết bị hoặc mất dữ liệu.
2. Hướng dẫn vô hiệu hóa/hạ cấp bảo mật (Registry, Firewall, bảo mật in ấn...) mà không nêu điều kiện, cảnh báo và cách sao lưu/khôi phục.
3. Số liệu thống kê hoặc kết quả đo nhiệt/hiệu năng tự dựng, không có căn cứ.
4. Ca sửa chữa không có thật nhưng giới thiệu là ca thực tế của MQTech, hoặc dùng ảnh mạng giả làm ảnh ca thật.
5. Cam kết tuyệt đối không thể bảo đảm (`100%`, `không bao giờ tái phát`...).
6. Thông tin dịch vụ, bảng giá, bảo hành chưa có trạng thái `CONFIRMED` trong [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md) nhưng viết như chính sách chính thức.
7. Thông tin bản quyền phần mềm gây hiểu lầm thành cung cấp phần mềm thương mại miễn phí/không bản quyền.
8. Lộ thông tin cá nhân, dữ liệu màn hình hoặc số sê-ri nhận diện khách hàng.
9. Xuyên tạc hoặc trích dẫn sai tài liệu nguồn của hãng.

---

## 5. Kiến trúc 4 Layer tích hợp AI Agent & Human Approval Gate

1. **Layer 1 — Master Instruction:** Tài liệu này (`MQTECH-CQS-1.0`) — ưu tiên chất lượng, quy tắc trung thực, `Critical Fail`, quy trình duyệt.
2. **Layer 2 — Content Strategy Skills:** Chiến lược chủ đề, ICP, Content Cluster, Search Intent, Content Calendar.
3. **Layer 3 — Specialized Skills:** Technical Content, SEO/Local SEO, Repair Case Study, Service Content, Content Review, Technical Fact Checking.
4. **Layer 4 — Quality Gate:** Kiểm tra 4 lớp theo [MQTech_Editorial_Checklist_v1.0.md](./MQTech_Editorial_Checklist_v1.0.md) theo luồng `Phát hiện → Giải thích → Đề xuất → Chờ duyệt`.

### Phân quyền AI vs Con người (Human Approval Gate)
- **AI Agent được làm:** Đề xuất chủ đề, tra cứu nguồn chính thức, lập dàn ý, viết nháp, phát hiện câu khẳng định thiếu căn cứ/trùng lặp, chấm điểm sơ bộ, đề xuất phương án sửa.
- **Bắt buộc con người phê duyệt trước khi xuất bản:**
  - Thao tác kỹ thuật rủi ro cao (Registry, BIOS/UEFI, phân vùng/format, pin Li-ion, điện áp, tản nhiệt).
  - Dữ liệu ca sửa chữa thực tế và hình ảnh khách hàng.
  - Bảng giá, phí kiểm tra, chính sách bảo hành, phạm vi phục vụ.
  - Nội dung tư vấn bản quyền phần mềm thương mại và bảo toàn dữ liệu khách hàng.

---

## 6. Lộ trình triển khai 7 Phase

| Phase | Tên giai đoạn | Mục tiêu & Cổng kiểm soát |
| :---: | :--- | :--- |
| **Phase 1** | Foundation | Tạo `docs/content-standard/` (bộ tài liệu v1.0), kiểm kê đúng 36 URL canonical, dựng Audit Tracker. |
| **Phase 2** | Business Facts Approval | Rà soát `MQTech_Business_Facts_Registry.md`, phân rõ `CONFIRMED` / `NEEDS_CONFIRMATION`. **Dừng chờ chủ tiệm duyệt.** |
| **Phase 3** | Critical Risk Mitigation | Xử lý khẩn cấp bài có rủi ro mất dữ liệu, hạ bảo mật (Máy in LAN), hỏng thiết bị, sai thông tin thương mại/bản quyền. |
| **Phase 4** | Pilot (3 bài đại diện) | Chạy thử trọn quy trình trên 3 bài đại diện, chấm điểm trước/sau, tinh chỉnh bộ chuẩn nếu cần. |
| **Phase 5** | Full Audit (36 bài) | Kiểm duyệt đủ 36 bài, gán quyết định `KEEP` / `REVISE` / `REBUILD` / `MERGE` / `REDIRECT` / `RETIRE`. |
| **Phase 6** | Source Code Integration | Tích hợp Quality Gate (`Phát hiện – Giải thích – Đề xuất – Chờ duyệt`) vào `/admin/bai-viet`, sửa copy cam kết tuyệt đối trong code. |
| **Phase 7** | Long-term Governance | Kết nối MQTech Content Skills, thiết lập chu kỳ rà soát định kỳ, duy trì `Changelog` & `Human Approval Gate`. |

---

## 7. Danh mục liên kết bộ tài liệu v1.0

- [MQTech_Editorial_Checklist_v1.0.md](./MQTech_Editorial_Checklist_v1.0.md)
- [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md)
- [MQTech_Technical_Verification_Guide.md](./MQTech_Technical_Verification_Guide.md)
- [MQTech_Source_Guidelines.md](./MQTech_Source_Guidelines.md)
- [MQTech_Article_Templates.md](./MQTech_Article_Templates.md)
- [MQTech_Content_Brief_Template.md](./MQTech_Content_Brief_Template.md)
- [MQTech_Repair_Case_Template.md](./MQTech_Repair_Case_Template.md)
- [MQTech_SEO_Local_Guidelines.md](./MQTech_SEO_Local_Guidelines.md)
- [MQTech_Content_Audit_Tracker.md](./MQTech_Content_Audit_Tracker.md) (kèm bản bảng tính [MQTech_Content_Audit_Tracker.csv](./MQTech_Content_Audit_Tracker.csv))
- [MQTech_Content_Changelog.md](./MQTech_Content_Changelog.md)
