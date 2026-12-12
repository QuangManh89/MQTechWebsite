# MQTech Business Facts Registry v1.0

- **Mã tài liệu:** `MQTECH-BFR-1.0`
- **Thuộc bộ:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) (Module 07 — Phase 2 Human Approval Gate)
- **Ngày khởi tạo:** `12/12/2026` · **Cập nhật gần nhất:** `12/12/2026` (`v1.1` — Hoàn tất duyệt Phase 2)
- **Nguyên tắc khóa cứng:**
  - Đây là **nguồn dữ liệu kinh doanh chuẩn duy nhất** cho toàn website, bài viết và trang dịch vụ.
  - AI Agent **không được tự suy luận, tự bịa hoặc tự đổi trạng thái** từ `NEEDS_CONFIRMATION` sang `CONFIRMED`.
  - Mọi bài viết chỉ được trình bày như chính sách chính thức những mục đang có trạng thái **`CONFIRMED`**.

---

## Phần A — Các thông tin đã xác nhận (`CONFIRMED` — 20/20 mục chính)

| Mã | Hạng mục | Giá trị đã xác nhận | Người xác nhận | Ngày xác nhận | Trạng thái | Điều kiện áp dụng & Ghi chú |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| `BF-01` | Tên thương hiệu / Site Name | `MQTech - Sửa Máy Tính Tại Nhà BMT` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Dùng thống nhất cho `og:site_name` và nhận diện thương hiệu |
| `BF-02` | Website chính thức | `https://suamaytinhbmt.id.vn` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Canonical trang chủ là `https://suamaytinhbmt.id.vn` (không `/index`) |
| `BF-03` | Hotline / Zalo chính | `0987 482 573` | Chủ tiệm | 08/12/2026 | `CONFIRMED` | NAP đồng nhất trên website, GBP, Fanpage, Zalo |
| `BF-04` | Địa chỉ cửa hàng | Đường Võ Thị Sáu, Phường Tân Lập, TP. Buôn Ma Thuột, Đắk Lắk *(chi tiết theo `settings.address`)* | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Đồng bộ NAP với Google Business Profile |
| `BF-05` | Giờ hoạt động | `08:00 – 19:00` từ Thứ 2 đến Thứ 7; Chủ Nhật nghỉ *(có hỗ trợ nếu khách đặt lịch trước)* | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Tính trạng thái mở cửa theo múi giờ `Asia/Ho_Chi_Minh` |
| `BF-06` | Khu vực phục vụ nội thành (chuẩn sau `01/07/2025`) | Phường Tân Lập, Phường Tân An, Phường Buôn Ma Thuột *(gồm khu vực Tân Lợi, Tự An, Tân Thành, Thành Công, Tân Tiến cũ)*, Phường Thành Nhất *(gồm khu vực Khánh Xuân cũ)*, Phường Ea Kao và khu vực nội thành lân cận | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Không dùng tên phường cũ như đơn vị hành chính độc lập |
| `BF-07` | Thời gian di chuyển dự kiến nội thành | Thường có mặt trong `15 – 30 phút` tại khu vực nội thành BMT sau khi xác nhận lịch | Chủ tiệm | 11/12/2026 | `CONFIRMED` | **Cấm** viết cứng `15 phút`, `15–20 phút` hay `siêu tốc`; luôn nêu rõ điều kiện "thường" và "nội thành" |
| `BF-08` | Chính sách phí kiểm tra | **Tại cửa hàng:** Miễn phí kiểm tra `100%`, không sửa không tốn phí.<br>**Tại nhà nội thành BMT:** Miễn phí kiểm tra khi khách đồng ý sửa; nếu kỹ thuật viên đã qua tận nhà kiểm tra nhưng khách chưa sửa thì phụ thu **`50.000đ` phí đi lại**. | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Phải ghi rõ cả hai trường hợp (tại tiệm vs tại nhà). Cần đồng bộ lại dòng "Kiểm tra, chẩn đoán lỗi" trên `/admin/bang-gia` cho khớp |
| `BF-09` | Cách diễn đạt nguồn gốc linh kiện | `Linh kiện chính hãng & zin OEM chuẩn chất lượng` | Chủ tiệm | 11/12/2026 | `CONFIRMED` | Không khẳng định `"chính hãng 100%"` vô điều kiện; nêu rõ loại linh kiện trước khi thay |
| `BF-10` | Khung giá & bảo hành Thay pin Laptop Windows | - Pin rời (đời cũ): `400.000đ – 680.000đ`<br>- Pin gắn trong phổ thông: `470.000đ – 880.000đ`<br>- Pin Laptop Gaming: `750.000đ – 1.200.000đ`<br>- Pin Ultrabook cao cấp: `950.000đ – 1.500.000đ`<br>- Bảo hành: `3 – 6 tháng` (1 đổi 1)<br>- Quy trình: khách gửi mã máy qua Zalo kiểm tra sẵn kho pin; có hỗ trợ thay tại nhà | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Giá tham khảo theo nhóm máy, có thể thay đổi theo mã pin & thời điểm; cần đồng bộ dòng pin trên `/admin/bang-gia` (`450.000đ` → `400.000đ`) |
| `BF-11` | Nhóm dòng máy Dell hay thay pin tại tiệm | Dell Latitude 7490, Latitude 5480, Latitude 5490, Vostro 3400, Inspiron 3458, XPS 13 9350 | Chủ tiệm | 08/12/2026 | `CONFIRMED` | Không gán ảnh pin mã `J60J5` (thuộc Latitude 7270/7470) cho 6 dòng trên |
| `BF-12` | Khung giá tham khảo Nâng cấp SSD & RAM (tháng 12/2026) | - **SSD 256GB / 512GB (SATA & NVMe):** `1.150.000đ – 2.200.000đ`<br>- **RAM DDR4 8GB / 16GB:** `1.250.000đ – 2.680.000đ`<br>- **Phạm vi:** **Chưa bao gồm công lắp đặt** | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Giá linh kiện tham khảo tại `12/12/2026`; thay đổi theo thương hiệu, dung lượng, chuẩn SATA/NVMe, bus RAM và thời điểm nhập hàng. Cần cập nhật lại 2 dòng SSD/RAM trên `/admin/bang-gia` (đang ghi giá cũ `850k–1.550k` & `650k–1.650k`) cho khớp `BF-12` |
| `BF-13` | Chính sách bản quyền phần mềm thương mại | MQTech hỗ trợ cài đặt và kích hoạt **theo tài khoản hoặc giấy phép sử dụng hợp lệ của khách hàng** đối với các phần mềm thương mại (Microsoft Office, Adobe, AutoCAD, Revit, Premiere Pro...) | Chủ tiệm | 12/12/2026 | `CONFIRMED` | **Cấm** ghi "tặng kèm/miễn phí bản quyền Office, Photoshop, AutoCAD..." hoặc hướng dẫn bẻ khóa/crack |
| `BF-14` | Chính sách & quy trình bảo vệ dữ liệu khách hàng | **Bỏ hẳn** cụm `"bảo toàn dữ liệu 100%"` / `"giữ nguyên 100% dữ liệu"`. Áp dụng **quy trình 5 bước có điều kiện**:<br>1. Kiểm tra sức khỏe ổ cứng trước khi can thiệp.<br>2. Xác nhận thư mục/dữ liệu cần giữ cùng khách.<br>3. Sao lưu sang thiết bị/vùng lưu trữ độc lập.<br>4. Kiểm tra mở lại tệp sau khi sao lưu.<br>5. Chỉ tiến hành cài mới khi khách đã hiểu phạm vi dữ liệu có thể bị ảnh hưởng và đồng ý. | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Áp dụng thống nhất cho toàn bộ bài viết, trang dịch vụ và các khối CTA/FAQ trong source code |
| `BF-15` | Phạm vi giá thay pin (`BF-10`) & phí đi lại | Mức giá `400.000đ – 1.500.000đ` **đã bao gồm pin + công thay**, và **thay tận nơi nội thành không thu thêm phí đi lại**. | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Nếu khách đổi ý không thay sau khi kỹ thuật viên đã qua tận nhà kiểm tra thì vẫn áp dụng `BF-08` (`50.000đ` phí đi lại) |
| `BF-16` | Bảng giá chuẩn các dịch vụ cốt lõi khác (`/bang-gia`) | Các mức giá hiện hành trên `/bang-gia` đã đúng thực tế tháng `12/2026`:<br>- Vệ sinh Laptop văn phòng (MX-4/MX-6): `150.000đ` (BH 1T)<br>- Vệ sinh Laptop Gaming / MacBook (Thermal Grizzly): `200.000đ – 250.000đ` (BH 1T)<br>- Vệ sinh PC để bàn: `150.000đ – 300.000đ` (BH 1T)<br>- Cài Windows + Driver + Phần mềm tại nhà: `150.000đ – 200.000đ`<br>- Cài phần mềm đồ họa/kỹ thuật tận nơi: `150.000đ – 250.000đ`<br>- Sửa mạng LAN, Wi-Fi, máy in văn phòng: `200.000đ` (BH 1T)<br>- Thay bàn phím Laptop Windows: từ `280.000đ` (BH 3–6T)<br>- Thay màn hình Laptop FHD IPS / tần số quét cao: từ `950.000đ` (BH 3–6T)<br>- Sửa bản lề / đúc chân ốc: `150.000đ – 450.000đ` (BH 3T)<br>- Sửa mạch nguồn / IC sạc / mainboard Laptop: từ `350.000đ` (BH 3–6T)<br>- Sửa Mainboard PC: từ `250.000đ` (BH 3T)<br>- Thay nguồn PSU (450W–750W): từ `550.000đ` (BH 36T)<br>- Thay Pin MacBook Air / Pro: từ `1.150.000đ`<br>- Bảo trì IT định kỳ công ty/phòng máy: từ `80.000đ/máy` | Chủ tiệm | 12/12/2026 | `CONFIRMED` | **Lưu ý đồng bộ `/admin/bang-gia`:** Riêng SSD/RAM dùng theo `BF-12` (`1.150k–2.200k` & `1.250k–2.680k` chưa gồm công lắp), Pin Laptop dùng theo `BF-10` (từ `400.000đ`), Kiểm tra tại nhà dùng theo `BF-08` |
| `BF-17` | Chính sách ngoại thành / Xã Hòa Phú | **Chưa hỗ trợ** phục vụ tận nhà khu vực ngoại thành và Xã Hòa Phú. | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Chỉ phục vụ tại cửa hàng và tận nhà trong phạm vi nội thành TP. Buôn Ma Thuột (`BF-06`). Không quảng bá nhận sửa tận nơi vùng ven/ngoại thành |
| `BF-18` | Hình thức bảo hành | Hỗ trợ bảo hành **cả tại cửa hàng và tận nơi** (khu vực nội thành BMT). | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Xem thêm `BF-18b` bên dưới để chốt thống nhất mốc thời hạn BH pin MacBook & mainboard/phần mềm |
| `BF-19` | Chính sách ưu đãi đặt lịch online (`bookingDiscount`) | Ưu đãi đặt lịch online áp dụng cho **cả công dịch vụ và linh kiện thay thế** *(theo mức giảm hiển thị trên website từ `settings.bookingDiscount`)*. | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Ghi đúng mức giảm cấu hình trên site, không tự bịa thêm khuyến mãi ngoài hệ thống |
| `BF-20` | Email, Tên miền & Fanpage chính thức | - Email: `lienhe@suamaytinhbmt.id.vn`<br>- Tên miền: `suamaytinhbmt.id.vn`<br>- Fanpage chính thức: `https://www.facebook.com/suamaytinhbmt` | Chủ tiệm | 12/12/2026 | `CONFIRMED` | Link Google Business Profile / Google Maps nhúng đang theo dõi riêng ở `BF-20b` |

---

## Phần B — Các điểm nhỏ còn lại cần xác nhận bổ sung (`NEEDS_CONFIRMATION`)

| Mã | Hạng mục | Hiện trạng đang lệch / chưa có | Đề xuất để chủ tiệm xác nhận nhanh | Trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| `BF-18b` | **Đối chiếu 2 mốc thời hạn bảo hành** | 1. **Pin MacBook:** `/bang-gia` đang ghi `3 – 6 tháng`, trong khi FAQ trang chủ & bài MacBook ghi `6 – 12 tháng`.<br>2. **Mainboard & Phần mềm:** `/bang-gia` đang ghi Mainboard Laptop `3 – 6 tháng`, Mainboard PC `3 tháng`, Cài Windows `Hỗ trợ từ xa 1 tháng` — cần chủ tiệm gật đầu xác nhận đúng các mốc này. | Chủ tiệm chốt 1 dòng: Pin MacBook là `3–6 tháng` hay `6–12 tháng`? Các mốc Mainboard (`3–6T` laptop / `3T` PC) & Phần mềm (`hỗ trợ từ xa 1T`) đúng chưa? | `NEEDS_CONFIRMATION` |
| `BF-20b` | **Link Google Business Profile & Google Maps nhúng** | Chưa có URL chính thức Google Business Profile & iframe Maps nhúng trong `/admin/cai-dat`. | Khi anh cập nhật xong trên Google Business Profile, bổ sung link vào đây và dán vào `/admin/cai-dat`. | `NEEDS_CONFIRMATION` |

---

## Lịch sử duyệt Registry

| Ngày | Phiên bản | Nội dung duyệt | Người phê duyệt |
| :---: | :---: | :--- | :--- |
| 12/12/2026 | `1.0-draft` | Khởi tạo Registry: tách 11 mục `CONFIRMED` và 9 mục `NEEDS_CONFIRMATION`. | Hệ thống khởi tạo |
| 12/12/2026 | `1.0` | Chủ tiệm xác nhận **`BF-12`** (giá linh kiện SSD/RAM chưa gồm công lắp đặt) và **`BF-13`** (bản quyền phần mềm thương mại). | Chủ tiệm MQTech |
| 12/12/2026 | `1.1` | Chủ tiệm xác nhận **`BF-14`** (quy trình bảo vệ dữ liệu 5 bước, bỏ `100%`), **`BF-15`** (giá pin gồm công thay & không phí đi lại nội thành), **`BF-16`** (giá dịch vụ cốt lõi trên `/bang-gia`), **`BF-17`** (chưa hỗ trợ ngoại thành/Hòa Phú), **`BF-18`** (BH tại tiệm & tận nơi), **`BF-19`** (ưu đãi đặt lịch online áp cho cả dịch vụ & linh kiện), **`BF-20`** (email `lienhe@suamaytinhbmt.id.vn` & Fanpage chính thức). Còn lại 2 điểm nhỏ `BF-18b` & `BF-20b`. | Chủ tiệm MQTech |
