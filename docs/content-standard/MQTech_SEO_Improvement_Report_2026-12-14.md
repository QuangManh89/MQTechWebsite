# Báo Cáo Tổng Kết Cải Tiến SEO & Chất Lượng Nội Dung — MQTech BMT

- **Website:** https://suamaytinhbmt.id.vn (`MQTech - Sửa Máy Tính Tại Nhà BMT`)
- **Ngày tổng kết:** `14/12/2026`
- **Tiêu chuẩn áp dụng:** [MQTech Content Quality Standard v1.0](./MQTech_Content_Quality_Standard_v1.0.md) & [Business Facts Registry v1.3](./MQTech_Business_Facts_Registry.md)
- **Hồ sơ chi tiết:** [Audit Tracker (.md)](./MQTech_Content_Audit_Tracker.md) · [Audit Tracker (.csv)](./MQTech_Content_Audit_Tracker.csv) · [Changelog](./MQTech_Content_Changelog.md)

---

## 1. Tóm Tắt Chỉ Số Trước → Sau (Toàn Site `36 / 36` Bài)

| Chỉ số SEO & Chất lượng | Trước cải tiến (Baseline) | Sau cải tiến (`14/12/2026`) | Mức cải thiện |
| :--- | :---: | :---: | :---: |
| **Bài viết canonical live đạt chuẩn v1.0** | `0 / 36` (`0%`) | **`36 / 36` (`100%`)** | **+36 bài qua Human Approval Gate** |
| **Điểm chất lượng nội dung trung bình (CQS)** | `64,4 / 100` | **`92,5 / 100`** *(mọi bài `90 – 95/100`)* | **`+28,1 điểm` trung bình** |
| **Lỗi nghiêm trọng (`Critical Fail`)** | `19+` bài dính lỗi giá / BH / Registry / `100%` | **`0 / 36` (`0` lỗi trên Dashboard Admin)** | **Xóa sạch 100% rủi ro thương hiệu & kỹ thuật** |
| **Structured Data `FAQPage` (`4/4` câu chuẩn)** | Không đồng đều (`0 – 3` câu ở nhiều bài) | **`36 / 36` bài (`100%` đạt `4/4` câu)** | **Tối ưu Rich Result & AI Overview (GEO)** |
| **Ảnh bìa thật tại tiệm trên Cloudflare R2** | `21 / 36` (`58,3%`) | **`24 / 36` (`66,7%`)** *(mới thay `MQ-01`, `MQ-23`, `MQ-26`)* | **+3 bài lên ảnh thật chuẩn alt SEO WebP** |
| **Bài đạt xanh `QG Sơ bộ` (`0` lỗi, `0` cảnh báo)** | `0 / 36` | **`24 / 36` bài** *(12 bài còn lại chỉ chờ ảnh thật)* | **100% bài có ảnh thật R2 đều xanh `QG Sơ bộ`** |
| **Tên file ảnh tải lên Cloudflare R2** | Chuỗi số ngẫu nhiên (`1795...jpg`) | **Slug tiếng Việt chuẩn alt SEO (`.webp`)** | **Hỗ trợ Google Images & tốc độ LCP** |

## 2. Năm Trụ Cột Cải Tiến SEO Đã Triển Khai

### 2.1. Technical SEO & Kiến Trúc Website
- **Chuẩn hóa Canonical & Redirect:** Xử lý trùng lặp `/index` với redirect `308` về `/`, khớp `36 / 36` URL canonical giữa `/bai-viet` và `/sitemap.xml`.
- **Tên file ảnh chuẩn SEO (Image SEO & Core Web Vitals):** Cập nhật `src/lib/storage.ts` giữ nguyên slug tiếng Việt không dấu kèm hậu tố 6 ký tự khi upload R2; ảnh mới nén WebP nhẹ (`46 – 91 KB`) tối ưu **LCP**.
- **FAQPage Schema & AI Search (AEO/GEO):** Chuẩn hóa `## Câu Hỏi Thường Gặp` + 4 thẻ `###` trên toàn bộ `36 / 36` bài (`100%` đạt `FAQPage 4/4`).
- **Tránh lặp hậu tố Title SEO:** Gỡ hậu tố thừa `| MQTech BMT` trong `seoTitle`.
- **Internal Linking & Xử lý trang mồ côi:** Kết nối cụm Trụ cột → Hỗ trợ → Ca thực tế, gỡ trạng thái mồ côi của `MQ-09`.

### 2.2. Local SEO Buôn Ma Thuột (Đồng Bộ Tuyệt Đối Registry v1.3)
- **Địa giới hành chính mới sau `01/07/2025`:** Thống nhất chú thích **Phường Buôn Ma Thuột** *(Tân Lợi, Tự An, Tân Thành, Thành Công, Tân Tiến, Cư Êbur cũ)*.
- **Phạm vi phục vụ tận nhà (đúng 3 phường):** Chỉ phục vụ tận nhà tại **Phường Tân Lập, Phường Tân An, Phường Buôn Ma Thuột** *(thường có mặt `15 – 30 phút`)*; nêu rõ **chưa hỗ trợ tận nhà** tại **Phường Thành Nhất** *(Khánh Xuân cũ)*, **Phường Ea Kao**, **Xã Hòa Phú** & ngoại thành — đồng bộ trên cả 36 bài viết, `/`, `/lien-he` và `/dich-vu/sua-may-tinh-tai-nha-bmt`.
- **Chống ăn thịt từ khóa:** Tách rõ vai trò địa bàn `MQ-02` vs `MQ-21` và `MQ-01` vs `MQ-03`.

### 2.3. E-E-A-T & Bằng Chứng Thực Tế
- Xóa sạch toàn bộ tỷ lệ tự dựng & cam kết phóng đại (`99%`, `95%`, `90%`, `80%`, `60%`, `50%`, `Hiệu Quả 100%`, `100% dữ liệu`, `hạ 10–20°C`).
- Gỡ `RpcAuthnLevelPrivacyEnabled = 0` mặc định (`MQ-23`), thêm cảnh báo & Export Registry (`MQ-23`, `MQ-29`), bổ sung **Windows 10 EOL `14/10/2025`**, quy trình dữ liệu 5 bước (`BF-14`), bản quyền minh bạch (`BF-13`), giới hạn S.M.A.R.T (`MQ-13`), an toàn pin Li-ion (`MQ-05/07/26/36`), xả tĩnh điện (`MQ-28/34`).
- Bảo toàn 100% ảnh thật R2 cũ và bổ sung 3 ảnh thật mới cho `MQ-01`, `MQ-23`, `MQ-26`.

### 2.4. Thống Nhất Giá, Phí Kiểm Tra & Bảo Hành
- **Phí kiểm tra (`BF-08`):** Tại cửa hàng miễn phí 100%; tại nhà nội thành miễn phí khi sửa, phụ thu `50.000đ` nếu chỉ kiểm tra chưa làm.
- **Bảo hành & giá thống nhất:** Pin Windows `400k–1.500k` (`3–6T`, gồm công thay & miễn phí đi lại 3 phường); Pin MacBook từ `1.150k` (`3–6T`); Bàn phím/Màn hình (`3–6T`); Bản lề (`3T`); SSD `1.150k–2.200k` & RAM `1.250k–2.680k` (chưa gồm công lắp, `36T`); Vệ sinh & Cài Win không bảo hành, hỗ trợ kỹ thuật `1 tuần`; ưu đãi đặt lịch online `50.000đ` áp dụng cả công dịch vụ & linh kiện.

### 2.5. Quality Gate v1.0 Trên `/admin/bai-viet`
- Tích hợp kiểm định tự động 8 luật `Critical Fail` + 8 luật `Cần rà soát` + cổng **Human Approval Gate** trực tiếp trong trình soạn thảo.

## 3. Hạng Mục Ưu Tiên Tiếp Theo
1. **Thay dần `12` bài còn ảnh bìa stock sang ảnh chụp thật R2:** `MQ-15`, `MQ-16`, `MQ-22`, `MQ-24`, `MQ-25`, `MQ-27`, `MQ-28`, `MQ-29`, `MQ-33`, `MQ-34`, `MQ-35`, `MQ-36`.
2. **Tinh chỉnh 2 regex bộ lọc (`content-quality-gate.ts`):** Loại bỏ 4 cảnh báo giả trên `MQ-01`, `MQ-03`, `MQ-24` (`BF-13`) và `MQ-35` (`BF-07`).
3. **Theo dõi Google Search Console (2–4 tuần) & gắn link Google Business Profile (`BF-20b`)** khi hoàn thiện.
