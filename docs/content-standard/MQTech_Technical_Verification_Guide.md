# MQTech Technical Verification & Safety Guide v1.0

- **Mã tài liệu:** `MQTECH-TVG-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 02 & Module 08)
- **Mục đích:** Quy chuẩn kiểm chứng độ chính xác kỹ thuật và kiểm soát rủi ro cho 10 nhóm thao tác nhạy cảm.

---

## 1. Khung cảnh báo 6 phần bắt buộc cho mọi thao tác có rủi ro

Bất kỳ hướng dẫn nào đụng tới 10 nhóm rủi ro dưới đây **phải có đủ 6 thông tin** trước bước thao tác:

1. **Điều kiện áp dụng:** Phiên bản HĐH, dòng máy, tình huống cụ thể được phép áp dụng.
2. **Mức độ rủi ro:** `Thấp` / `Trung bình` / `Cao` (mất dữ liệu, giảm bảo mật, hỏng phần cứng, cháy nổ pin).
3. **Cảnh báo trước khi thao tác:** Nêu thẳng hậu quả có thể xảy ra nếu làm sai.
4. **Hướng dẫn sao lưu hoặc khôi phục:** Export Registry, System Restore Point, sao lưu dữ liệu ra ổ ngoài, ghi lại cấu hình cũ.
5. **Điều kiện dừng:** Dấu hiệu phải ngừng tự xử lý ngay và chuyển kỹ thuật viên.
6. **Phương án an toàn thay thế** (nếu có).

---

## 2. Quy chuẩn kiểm chứng theo 10 nhóm rủi ro (Module 08)

### 2.1. Thay đổi Registry & Chia sẻ máy in mạng LAN (Ưu tiên cao)
- **KHÔNG** hướng dẫn đặt `RpcAuthnLevelPrivacyEnabled = 0` làm phương án khắc phục mặc định.
- **Lý do kỹ thuật:** Theo tài liệu bảo mật Microsoft (CVE-2021-1678 / RPC printing hardening), tắt xác thực mức Privacy khiến kết nối RPC in ấn mất lớp bảo vệ tăng cường.
- **Thứ tự bắt buộc:**
  1. Kiểm tra dịch vụ `Print Spooler`, cáp/mạng LAN, quyền chia sẻ, Windows Firewall và cập nhật driver máy in chính hãng trước.
  2. Kiểm tra chính sách RPC over TCP / cập nhật bản vá Windows trên cả máy chủ chia sẻ và máy trạm.
  3. Chỉ đề cập phương án tương thích (như RPC over Named Pipes hoặc điều chỉnh cấu hình mạng nội bộ) khi thực sự cần cho môi trường thiết bị cũ, **bắt buộc** nêu rõ tác động bảo mật, hướng dẫn Export nhánh Registry trước khi sửa và cách khôi phục về mặc định.

### 2.2. Hệ điều hành Windows & Vòng đời hỗ trợ (Windows 10 EOL)
- **Mốc bắt buộc nhớ:** **Windows 10 Home & Pro đã kết thúc hỗ trợ tiêu chuẩn vào ngày `14/10/2025`** (không còn nhận cập nhật bảo mật miễn phí thông thường, ngoại trừ chương trình ESU trả phí hoặc các nhánh LTSC có vòng đời riêng).
- **Quy tắc tư vấn:**
  - Ưu tiên **Windows 11** cho mọi máy đáp ứng điều kiện tương thích phần cứng.
  - Chỉ đề cập cài Windows 10 khi khách có yêu cầu tương thích phần mềm/phần cứng đặc thù, **phải nói rõ** tình trạng hết hỗ trợ tiêu chuẩn và rủi ro bảo mật.
  - Không quảng bá "Windows 10 & Windows 11 ngang hàng" như thể Windows 10 vẫn còn được hỗ trợ đầy đủ.

### 2.3. Phân vùng, Format & Bảo toàn dữ liệu
- **Cấm tuyệt đối:** Không viết `"bảo toàn dữ liệu 100%"` hoặc `"giữ nguyên 100% dữ liệu"` (ổ cứng có thể lỗi Bad Sector, chết controller đột ngột hoặc dính mã hóa BitLocker).
- **Quy trình bắt buộc trình bày thay thế:**
  1. Kiểm tra sức khỏe ổ cứng trước khi can thiệp (lưu ý giới hạn của chỉ số S.M.A.R.T / Health).
  2. Xác nhận cùng khách danh mục thư mục/phân vùng cần giữ (Desktop, Documents, Downloads, ổ D/E, dữ liệu phần mềm kế toán...).
  3. Sao lưu sang thiết bị độc lập hoặc vùng an toàn; **kiểm tra mở lại được tệp** sau khi chép.
  4. Kiểm tra khóa BitLocker (nếu có) trước khi cài lại hoặc cập nhật BIOS/Windows.
  5. Chỉ tiến hành format/cài mới khi khách đã hiểu phạm vi dữ liệu bị ảnh hưởng và đồng ý.

### 2.4. Pin Lithium-ion (Pin phù, sạc không vào pin)
- Bắt buộc cảnh báo an toàn: **không ấn/ép vỏ máy xuống**, **không chọc thủng hoặc bẻ cong cell pin**, **ngưng cắm sạc khi thấy vỏ kênh/touchpad đội lên/mùi lạ/nóng bất thường**.
- Phân biệt rõ: pin chai tự nhiên vs lỗi củ sạc/cổng sạc vs giới hạn sạc phần mềm (Battery Charge Threshold của Dell/Lenovo/Asus) vs lỗi mạch sạc mainboard.
- Ngưỡng `%` dung lượng (ví dụ `powercfg /batteryreport`) phải ghi rõ là **mốc tham khảo**, không phải quy tắc cứng cho mọi máy.

### 2.5. Tản nhiệt, Vệ sinh & Keo tản nhiệt
- **Cấm:** Không đưa mốc cứng *"keo khô sau 8–12 tháng"*, *"CPU nghỉ trên 60°C là phải thay keo"*, hay *"thay MX-6 giảm ngay 10–20°C"* áp cho mọi laptop.
- **Chuẩn kiểm chứng:** Tuổi thọ keo và ngưỡng nhiệt phụ thuộc thiết kế tản nhiệt, dòng CPU/GPU (U-series vs H/HX-series gaming), cấu hình quạt và nhiệt độ phòng. Chỉ nêu con số giảm nhiệt cụ thể khi đó là **kết quả đo của một ca thực tế**, ghi rõ model, phần mềm đo, nhiệt độ môi trường và mức tải (idle / stress).

### 2.6. BIOS / UEFI & Firmware
- Cảnh báo rủi ro mất điện giữa chừng gây lỗi mainboard (`brick`), yêu cầu pin đủ dung lượng + cắm sạc ổn định, chỉ tải đúng model từ trang hỗ trợ chính hãng, không cập nhật BIOS nếu máy đang ổn định và không có bản vá liên quan.

### 2.7. Điện áp, Nguồn điện & Tháo lắp phần cứng (RAM / SSD / Màn hình)
- Luôn nhắc ngắt nguồn hoàn toàn, rút sạc và **ngắt cáp pin** (nếu thao tác bên trong laptop) trước khi tháo lắp cáp màn hình, RAM hay SSD; tránh tĩnh điện; không tự cạy mainboard nếu không có dụng cụ chuyên dụng.
- Bỏ các tỷ lệ đoán mò không có thống kê (`hơn 60% PC không lên hình do...`, `hơn 80% gãy bản lề không do rơi`).

### 2.8. Phần mềm bảo mật & Hệ thống (BSOD, Wi-Fi, Firewall)
- Không hướng dẫn tắt vĩnh viễn Windows Defender hoặc Firewall để "sửa lỗi nhanh".
- Không cam kết `"khắc phục hiệu quả 100%"` — luôn nêu trường hợp nguyên nhân nằm ngoài máy tính (router, nhà mạng, dây cáp, lỗi phần cứng card Wi-Fi).

### 2.9. Driver & Phần mềm chuyên ngành (HTKK, iTaxViewer, SigningHub, Chữ ký số, UniKey)
- Dẫn đúng trang tải chính thức (Tổng cục Thuế / hãng phần mềm / nhà cung cấp USB Token).
- Ghi rõ **phiên bản và ngày kiểm tra thực tế**.
- Với UniKey: bỏ con số `"90% tự sửa được"`, giải thích rõ bảng mã (Unicode, VNI Windows, TCVN3) và bộ font tương ứng.

### 2.10. Bản quyền & Kích hoạt phần mềm thương mại
- **Cấm tuyệt đối:** Không viết quảng bá "cài kèm Office 2019/2021/365 miễn phí", không hướng dẫn công cụ bẻ khóa/crack/KMS trái phép cho Windows, Office, Adobe, AutoCAD, Revit, Premiere Pro.
- Luôn đối chiếu câu chữ đã xác nhận trong [MQTech_Business_Facts_Registry.md](./MQTech_Business_Facts_Registry.md) về hỗ trợ cài đặt & kích hoạt theo giấy phép hợp lệ của khách hàng.
