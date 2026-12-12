# MQTech Source Guidelines v1.0

- **Mã tài liệu:** `MQTECH-SRC-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 02)
- **Mục đích:** Quy định thứ tự ưu tiên nguồn tham khảo, cách kiểm chứng và ghi nhận ngày đối chiếu để mọi thông tin kỹ thuật có thể truy xuất được.

---

## 1. Tháp 6 cấp ưu tiên nguồn tham khảo

| Cấp | Loại nguồn | Ví dụ cụ thể | Cách sử dụng |
| :---: | :--- | :--- | :--- |
| **1** | **Tài liệu chính thức của hãng** | Microsoft Learn/Support, Apple Support, Intel ARK, AMD, NVIDIA, Dell/HP/Lenovo/Asus Support | Nguồn gốc bắt buộc cho vòng đời HĐH, thông số phần cứng, bảo mật, cài đặt chuẩn |
| **2** | **Tiêu chuẩn & tài liệu kỹ thuật chính thức** | CVE/NVD, USB-IF, JEDEC, Tổng cục Thuế (HTKK/iTaxViewer), tài liệu nhà cung cấp chữ ký số | Kiểm chứng chuẩn kết nối, bản vá bảo mật, phần mềm nghiệp vụ thuế/kế toán |
| **3** | **Hồ sơ ca sửa & kết quả đo thực tế tại MQTech** | Ảnh bàn kỹ thuật, log đo nhiệt độ trước/sau, báo cáo `powercfg /batteryreport`, biên bản kiểm tra màu màn hình | Nguồn chứng minh năng lực thực tế; luôn nêu rõ **model & điều kiện đo** |
| **4** | **Tài liệu chuyên môn uy tín** | Tài liệu hướng dẫn kỹ thuật độc lập có quy trình đo kiểm minh bạch (Notebookcheck, iFixit, AnandTech...) | Dùng để bổ sung bối cảnh kỹ thuật, không dùng thay tài liệu hãng khi có xung đột |
| **5** | **Kinh nghiệm kỹ thuật viên có bối cảnh** | Kinh nghiệm sửa các dòng máy phổ biến tại BMT | Diễn đạt trung thực ("theo kinh nghiệm tiếp nhận tại tiệm..."), nêu rõ giới hạn |
| **6** | **Diễn đàn / cộng đồng kỹ thuật** | Reddit, Microsoft Community, SuperUser, diễn đàn tin học | **Chỉ dùng để tham khảo/đối chiếu triệu chứng**, tuyệt đối không dùng làm nguồn kết luận kỹ thuật duy nhất |

---

## 2. Quy tắc bắt buộc khi trích dẫn & kiểm chứng

1. **Không xuyên tạc nguồn:** Đọc nguyên văn điều kiện và cảnh báo trong tài liệu hãng trước khi tóm tắt lại cho người đọc.
2. **Không tổng quát hóa từ 1 model sang mọi model:** Thông số nhiệt độ, khe RAM/SSD, dung lượng pin, hỗ trợ Windows 11 phải gắn rõ dòng máy hoặc đời chip.
3. **Ghi rõ phiên bản và ngày kiểm tra** đối với 9 nhóm thông tin dễ thay đổi:
   - Phiên bản Windows & bản vá bảo mật.
   - Vòng đời hỗ trợ HĐH (VD: Windows 10 Home/Pro EOL `14/10/2025`).
   - Driver & firmware.
   - Thông số CPU / GPU / RAM / SSD.
   - Ngưỡng nhiệt độ vận hành.
   - Khả năng tương thích linh kiện.
   - Chính sách bảo mật hệ thống.
   - Điều kiện bản quyền phần mềm.
   - Bảng giá & danh mục linh kiện đang kinh doanh.
4. **Không bịa nguồn hoặc số liệu:** Nếu không tìm được nguồn kiểm chứng đáng tin cậy, **bỏ con số đó** và chuyển sang diễn đạt định tính trung thực.
5. **Cách trình bày nguồn cuối bài hướng dẫn kỹ thuật:**
   ```markdown
   **Nguồn tham khảo & kiểm chứng:**
   - Microsoft Support — *Tên tài liệu chính thức* (kiểm tra ngày DD/MM/YYYY)
   - Nhà sản xuất / Hồ sơ đo kiểm thực tế MQTech (model ..., ngày DD/MM/YYYY)
   ```
