# MQTech Business Facts Registry v1.0

- **Mã tài liệu:** `MQTECH-BFR-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 07 — Phase 2 Human Approval Gate)
- **Ngày khởi tạo:** `12/12/2026`
- **Nguyên tắc khóa cứng:**
  - Đây là **nguồn dữ liệu kinh doanh chuẩn duy nhất** cho toàn website, bài viết và trang dịch vụ.
  - AI Agent **không được tự suy luận, tự bịa hoặc tự đổi trạng thái** từ `NEEDS_CONFIRMATION` sang `CONFIRMED`.
  - Mọi bài viết chỉ được trình bày như chính sách chính thức những mục đang có trạng thái **`CONFIRMED`**.

---

## Phần A — Các thông tin đã xác nhận (`CONFIRMED`)

| Mã | Hạng mục | Giá trị đã xác nhận | Người xác nhận | Ngày xác nhận | Trạng thái | Điều kiện áp dụng & Ghi chú |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| `BF-01` | Tên thương hiệu / Site Name | `MQTech - Sửa Máy Tính Tại Nhà BMT` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Dùng thống nhất cho `og:site_name` và nhận diện thương hiệu |
| `BF-02` | Website chính thức | `https://suamaytinhbmt.id.vn` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Canonical trang chủ là `https://suamaytinhbmt.id.vn` (không `/index`) |
| `BF-03` | Hotline / Zalo chính | `0987 482 573` | Chủ tiệm | 08/12/2026 | `CONFIRMED` | NAP đồng nhất trên website, GBP, Fanpage, Zalo |
| `BF-04` | Địa chỉ cửa hàng | Đường Võ Thị Sáu, Phường Tân Lập, TP. Buôn Ma Thuột, Đắk Lắk *(chi tiết theo `settings.address`)* | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Đồng bộ NAP với Google Business Profile |
| `BF-05` | Giờ hoạt động | `08:00 – 19:00` từ Thứ 2 đến Thứ 7; Chủ Nhật nghỉ *(có hỗ trợ nếu khách đặt lịch trước)* | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Tính trạng thái mở cửa theo múi giờ `Asia/Ho_Chi_Minh` |
| `BF-06` | Khu vực phục vụ nội thành (chuẩn sau `01/07/2025`) | Phường Tân Lập, Phường Tân An, Phường Buôn Ma Thuột *(gồm khu vực Tân Lợi, Tự An, Tân Thành, Thành Công, Tân Tiến cũ)*, Phường Thành Nhất *(gồm khu vực Khánh Xuân cũ)*, Phường Ea Kao và khu vực lân cận | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Không dùng tên phường cũ như đơn vị hành chính độc lập |
| `BF-07` | Thời gian di chuyển dự kiến nội thành | Thường có mặt trong `15 – 30 phút` tại khu vực nội thành BMT sau khi xác nhận lịch | Chủ tiệm | 11/12/2026 | `CONFIRMED` | **Cấm** viết cứng `15 phút`, `15–20 phút` hay `siêu tốc`; luôn nêu rõ điều kiện "thường" và "nội thành" |
| `BF-08` | Chính sách phí kiểm tra | **Tại cửa hàng:** Miễn phí kiểm tra `100%`, không sửa không tốn phí.<br>**Tại nhà nội thành BMT:** Miễn phí kiểm tra khi khách đồng ý sửa; nếu kỹ thuật viên đã qua tận nhà kiểm tra nhưng khách chưa sửa thì phụ thu **`50.000đ` phí đi lại**. | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Phải ghi rõ cả hai trường hợp (tại tiệm vs tại nhà) để tránh hiểu lầm |
| `BF-09` | Cách diễn đạt nguồn gốc linh kiện | `Linh kiện chính hãng & zin OEM chuẩn chất lượng` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Không khẳng định `"chính hãng 100%"` vô điều kiện; nêu rõ loại linh kiện trước khi thay |
| `BF-10` | Khung giá & bảo hành Thay pin Laptop Windows | - Pin rời (đời cũ): `400.000đ – 680.000đ`<br>- Pin gắn trong phổ thông: `470.000đ – 880.000đ`<br>- Pin Laptop Gaming: `750.000đ – 1.200.000đ`<br>- Pin Ultrabook cao cấp: `950.000đ – 1.500.000đ`<br>- Bảo hành: `3 – 6 tháng` (1 đổi 1)<br>- Quy trình: khách gửi mã máy qua Zalo kiểm tra sẵn kho pin; có hỗ trợ thay tại nhà | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Giá tham khảo theo nhóm máy, có thể thay đổi theo mã pin & thời điểm; còn cần xác nhận thêm mục `BF-15` (đã gồm công thay/phí đi lại chưa) |
| `BF-11` | Nhóm dòng máy Dell hay thay pin tại tiệm | Dell Latitude 7490, Latitude 5480, Latitude 5490, Vostro 3400, Inspiron 3458, XPS 13 9350 | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Không gán ảnh pin mã `J60J5` (thuộc Latitude 7270/7470) cho 6 dòng trên |
| `BF-12` | Khung giá tham khảo Nâng cấp SSD & RAM (tháng 12/2026) | - **SSD 256GB / 512GB (SATA & NVMe):** `1.150.000đ – 2.200.000đ`<br>- **RAM DDR4 8GB / 16GB:** `1.250.000đ – 2.680.000đ`<br>- **Phạm vi:** **Chưa bao gồm công lắp đặt** | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Giá linh kiện tham khảo tại thời điểm `12/12/2026`; thay đổi theo thương hiệu, dung lượng, chuẩn SATA/NVMe, bus RAM và thời điểm nhập hàng. Mọi bài có nhắc giá cũ (`420k/550k/650k/800k`) phải rà soát đối chiếu nguồn chuẩn này |
| `BF-13` | Chính sách bản quyền phần mềm thương mại | MQTech hỗ trợ cài đặt và kích hoạt **theo tài khoản hoặc giấy phép sử dụng hợp lệ của khách hàng** đối với các phần mềm thương mại (Microsoft Office, Adobe, AutoCAD, Revit, Premiere Pro...) | Chủ tiệm | 12/12/2026 | `CONFIRMED` | **Cấm** ghi "tặng kèm/miễn phí bản quyền Office, Photoshop, AutoCAD..." hoặc hướng dẫn bẻ khóa/crack |

---

## Phần B — Các thông tin CHỜ XÁC NHẬN (`NEEDS_CONFIRMATION` — Phase 2 Approval Gate)

> **Lưu ý cho chủ tiệm:** Chỉ cần xác nhận trực tiếp từng mục dưới đây (giữ nguyên đề xuất, chỉnh sửa con số, hoặc để lại chưa công bố). Trước khi có xác nhận, AI Agent **tuyệt đối không tự điền hay tự viết cam kết mới** cho các mục này.

| Mã | Hạng mục | Hiện trạng đang mâu thuẫn / còn thiếu | Đề xuất phương án để chủ tiệm duyệt | Trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| `BF-14` | **Chính sách & quy trình bảo vệ dữ liệu khách hàng** | Nhiều bài viết và trang dịch vụ đang dùng cụm tuyệt đối `"bảo toàn dữ liệu 100%"` / `"giữ nguyên 100% dữ liệu"`. | Thay hoàn toàn bằng quy trình 5 bước có điều kiện: *(1) Kiểm tra sức khỏe ổ cứng → (2) Xác định thư mục cần giữ cùng khách → (3) Sao lưu sang vùng/ổ độc lập → (4) Kiểm tra mở lại tệp sau sao lưu → (5) Chỉ cài mới khi khách hiểu phạm vi dữ liệu có thể bị ảnh hưởng và đồng ý.* | `NEEDS_CONFIRMATION` |
| `BF-15` | **Phạm vi giá pin & phụ phí thay tận nơi** | `BF-10` đã chốt khung 4 nhóm giá pin, cần xác nhận rõ: giá đã gồm pin + công thay chưa, và thay tận nơi nội thành có phụ thu phí đi lại không. | Chủ tiệm xác nhận 1 câu rõ ràng để ghi thống nhất ngay dưới mọi bảng giá pin. | `NEEDS_CONFIRMATION` |
| `BF-16` | **Bảng giá chuẩn các dịch vụ cốt lõi khác** | Cần đồng bộ 1 nguồn cho: Cài Windows, Vệ sinh tra keo tản nhiệt, Thay màn hình laptop, Thay bàn phím, Sửa/gia cố bản lề, Thay pin MacBook (kèm thời hạn bảo hành từng hạng mục). | Chủ tiệm xác nhận lại các mức giá hiện đang hiển thị trên `/bang-gia` đã đúng giá thực tế tháng 12/2026 hay cần chỉnh dòng nào. | `NEEDS_CONFIRMATION` |
| `BF-17` | **Phạm vi & phụ phí khu vực ngoại thành / vùng ven BMT** | Xã Hòa Phú, các xã/huyện lân cận ngoài nội thành BMT hiện chưa ghi rõ chính sách nhận ca & phụ phí di chuyển. | Chủ tiệm xác nhận: chỉ nhận nội thành hay có nhận ngoại thành với phí đi lại thỏa thuận trước theo khoảng cách. | `NEEDS_CONFIRMATION` |
| `BF-18` | **Điều kiện bảo hành (tại tiệm vs tận nơi) & từng nhóm linh kiện** | Trang chủ đang ghi: RAM/SSD/phím/PSU `6–36 tháng`, pin Windows & màn hình `3–6 tháng`, pin MacBook `6–12 tháng`. Cần xác nhận thêm: bảo hành thực hiện tại cửa hàng hay tận nơi, và thời hạn BH sửa mainboard / phần mềm. | Chủ tiệm xác nhận đúng/cần chỉnh từng mốc bảo hành để khóa vào Registry. | `NEEDS_CONFIRMATION` |
| `BF-19` | **Chính sách ưu đãi đặt lịch online (`bookingDiscount`)** | Website đang hiển thị giảm khi đặt lịch online qua `settings.bookingDiscount`, nhưng chưa nêu rõ áp dụng trên công dịch vụ hay cả linh kiện thay thế. | Chủ tiệm xác nhận mức giảm chính thức và điều kiện áp dụng. | `NEEDS_CONFIRMATION` |
| `BF-20` | **Kênh liên hệ & Email tên miền chính thức** | Xác nhận email tên miền chính thức đang dùng, link Fanpage, link Zalo OA, và link Google Business Profile / Google Maps nhúng chính thức. | Chủ tiệm xác nhận để thống nhất toàn site & schema `sameAs`. | `NEEDS_CONFIRMATION` |

---

## Lịch sử duyệt Registry

| Ngày | Phiên bản | Nội dung duyệt | Người phê duyệt |
| :---: | :---: | :--- | :--- |
| 12/12/2026 | `1.0-draft` | Khởi tạo Registry: tách 11 mục `CONFIRMED` và 9 mục `NEEDS_CONFIRMATION`. | Hệ thống khởi tạo |
| 12/12/2026 | `1.0` | Chủ tiệm xác nhận **`BF-12`** (khung giá linh kiện SSD 256/512GB `1.150.000đ – 2.200.000đ`, RAM DDR4 8/16GB `1.250.000đ – 2.680.000đ`, chưa gồm công lắp đặt) và **`BF-13`** (chính sách bản quyền phần mềm thương mại). Tổng: `13 CONFIRMED` / `7 NEEDS_CONFIRMATION` (`BF-14` → `BF-20`). | Chủ tiệm MQTech |
