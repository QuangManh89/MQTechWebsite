/**
 * MQTech Content Quality Gate v1.0
 *
 * Implements MQTech Content Quality Standard v1.0 & Business Facts Registry v1.2:
 *   Phát hiện -> Giải thích -> Đề xuất -> Chờ duyệt (Human Approval Gate)
 *
 * Strictly diagnostic: NEVER auto-edits content and NEVER auto-approves high-risk posts.
 */

export type QualitySeverity = "critical" | "warning";

export type QualityLocation =
  | "Tiêu đề"
  | "SEO Meta"
  | "Tóm tắt"
  | "Nội dung"
  | "Ảnh bìa";

export interface QualityFinding {
  id: string;
  severity: QualitySeverity;
  moduleRef: string;
  title: string;
  location: QualityLocation;
  detected: string;
  explanation: string;
  suggestion: string;
}

export interface QualityGateInput {
  title?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  excerpt?: string | null;
  content?: string | null;
  coverImage?: string | null;
  category?: string | null;
}

export interface QualityGateReport {
  status: "BLOCKED" | "REVIEW" | "READY";
  criticalFails: QualityFinding[];
  warnings: QualityFinding[];
  totalFindings: number;
  fingerprint: string;
}

interface ScannedField {
  location: QualityLocation;
  text: string;
}

function extractContextSnippet(text: string, matchIndex: number, matchLen: number): string {
  const start = Math.max(0, matchIndex - 24);
  const end = Math.min(text.length, matchIndex + matchLen + 24);
  const raw = text.slice(start, end).replace(/\s+/g, " ").trim();
  return `${start > 0 ? "…" : ""}${raw}${end < text.length ? "…" : ""}`;
}

function isNegatedContext(text: string, matchIndex: number): boolean {
  const prefix = text.slice(Math.max(0, matchIndex - 42), matchIndex).toLowerCase();
  return /(?:không\s+(?:cam\s+kết|viết|dùng|nên|khuyến\s+nghị|đảm\s+bảo|được|bao\s+giờ)|tránh\s+(?:viết|dùng)|bỏ\s+cụm|cấm\s+viết|thay\s+vì)/i.test(
    prefix
  );
}

function findFirstMatch(
  fields: ScannedField[],
  pattern: RegExp,
  options?: { allowNegationBypass?: boolean }
): { location: QualityLocation; snippet: string } | null {
  for (const f of fields) {
    if (!f.text) continue;
    const regex = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(f.text)) !== null) {
      if (options?.allowNegationBypass && isNegatedContext(f.text, m.index)) {
        continue;
      }
      return {
        location: f.location,
        snippet: extractContextSnippet(f.text, m.index, m[0].length),
      };
    }
  }
  return null;
}

export function evaluateContentQualityGate(input: QualityGateInput): QualityGateReport {
  const title = (input.title || "").trim();
  const seoTitle = (input.seoTitle || "").trim();
  const seoDescription = (input.seoDescription || "").trim();
  const excerpt = (input.excerpt || "").trim();
  const content = (input.content || "").trim();
  const coverImage = (input.coverImage || "").trim();

  const textFields: ScannedField[] = [
    { location: "Tiêu đề", text: title },
    { location: "SEO Meta", text: `${seoTitle}\n${seoDescription}`.trim() },
    { location: "Tóm tắt", text: excerpt },
    { location: "Nội dung", text: content },
  ];
  const fullText = [title, seoTitle, seoDescription, excerpt, content].join("\n");

  const criticalFails: QualityFinding[] = [];
  const warnings: QualityFinding[] = [];

  // =========================================================================
  // A. CRITICAL FAIL RULES (BLOCKED regardless of SEO score)
  // =========================================================================

  // 1. Registry RpcAuthnLevelPrivacyEnabled = 0 without safety/backup guidance
  const rpcHit = findFirstMatch(
    textFields,
    /RpcAuthnLevelPrivacyEnabled\s*(?:=|về|bằng|:)?\s*0/i
  );
  if (rpcHit) {
    const hasBackup = /(?:sao\s*lưu|export\s+registry|khôi\s*phục|backup)/i.test(content);
    const hasSecurityWarn = /(?:cảnh\s*báo\s*bảo\s*mật|giảm\s*bảo\s*mật|không\s*khuyến\s*nghị|rủi\s*ro\s*bảo\s*mật|hạ\s*cấp\s*bảo\s*mật)/i.test(
      content
    );
    if (!hasBackup || !hasSecurityWarn) {
      criticalFails.push({
        id: "cf-registry-rpc-privacy",
        severity: "critical",
        moduleRef: "Module 08 (An toàn & Bảo mật)",
        title: "Chỉnh Registry tắt xác thực RPC máy in thiếu cảnh báo bảo mật / sao lưu",
        location: rpcHit.location,
        detected: rpcHit.snippet,
        explanation:
          "Đặt RpcAuthnLevelPrivacyEnabled = 0 làm giảm mức bảo mật xác thực RPC khi chia sẻ máy in. Không được hướng dẫn như cách mặc định khi thiếu cảnh báo rủi ro và hướng dẫn sao lưu/khôi phục Registry.",
        suggestion:
          "Ưu tiên kiểm tra Print Spooler, Firewall, driver và bản vá Windows trước. Nếu nêu phương án tương thích, bắt buộc thêm khối cảnh báo bảo mật + hướng dẫn Export & khôi phục Registry.",
      });
    }
  }

  // 2. Absolute data guarantee ("bảo toàn 100% dữ liệu" / "giữ nguyên 100% dữ liệu")
  const data100Hit = findFirstMatch(
    textFields,
    /(?:bảo\s*toàn\s*(?:dữ\s*liệu\s*)?100%|giữ\s*nguyên\s*100%\s*dữ\s*liệu|không\s*mất\s*dữ\s*liệu\s*100%)/i,
    { allowNegationBypass: true }
  );
  if (data100Hit) {
    criticalFails.push({
      id: "cf-data-100",
      severity: "critical",
      moduleRef: "BF-14 & Module 08 (Bảo vệ dữ liệu)",
      title: 'Cam kết tuyệt đối "bảo toàn / giữ nguyên 100% dữ liệu"',
      location: data100Hit.location,
      detected: data100Hit.snippet,
      explanation:
        "Không thể cam kết bảo toàn dữ liệu 100% trong mọi trường hợp (ổ cứng có Bad Sector, lỗi controller hoặc BitLocker). Chủ tiệm đã duyệt bỏ hẳn cụm này (BF-14).",
      suggestion:
        "Thay bằng quy trình 5 bước có điều kiện: kiểm tra sức khỏe ổ cứng -> xác nhận thư mục cần giữ -> sao lưu sang vùng/ổ độc lập -> kiểm tra mở lại tệp -> cài khi khách đồng ý.",
    });
  }

  // 3. Absolute fix guarantee ("khắc phục hiệu quả 100%", "không bao giờ tái phát")
  const fix100Hit = findFirstMatch(
    textFields,
    /(?:khắc\s*phục[^.\n]{0,20}100%|hiệu\s*quả\s*100%|triệt\s*để\s*100%|không\s*bao\s*giờ\s*tái\s*phát)/i,
    { allowNegationBypass: true }
  );
  if (fix100Hit) {
    criticalFails.push({
      id: "cf-fix-100",
      severity: "critical",
      moduleRef: "Module 01 (Brand Voice & Trung thực)",
      title: "Khẳng định hiệu quả sửa chữa tuyệt đối (100% / không tái phát)",
      location: fix100Hit.location,
      detected: fix100Hit.snippet,
      explanation:
        "Cam kết khắc phục 100% là lời hứa thiếu căn cứ vì lỗi có thể xuất phát từ phần cứng hỏng nặng hoặc yếu tố ngoài thiết bị (router, nhà mạng, nguồn điện).",
      suggestion:
        "Bỏ tỷ lệ 100%, chuyển sang diễn đạt theo nguyên nhân thực tế và nêu rõ trường hợp cần kỹ thuật viên đo kiểm trực tiếp.",
    });
  }

  // 4. Blanket thermal / paste claims ("giảm ngay 10-20°C", "keo khô sau 8-12 tháng")
  const thermalHit = findFirstMatch(
    textFields,
    /(?:(?:giảm|hạ|mát\s*hơn)[^.\n]{0,20}(?:10\s*[-–]\s*(?:15|20)|20)\s*°?\s*C|keo[^.\n]{0,30}(?:6|8)\s*[-–]\s*12\s*tháng[^.\n]{0,20}khô|CPU\s*(?:nghỉ|idle)[^.\n]{0,20}trên\s*60\s*°?\s*C)/i,
    { allowNegationBypass: true }
  );
  if (thermalHit) {
    criticalFails.push({
      id: "cf-thermal-absolute",
      severity: "critical",
      moduleRef: "Module 02 & Module 08 (Tản nhiệt)",
      title: "Mốc nhiệt độ / thời gian khô keo / mức giảm nhiệt quá tuyệt đối",
      location: thermalHit.location,
      detected: thermalHit.snippet,
      explanation:
        "Tuổi thọ keo tản nhiệt, ngưỡng nhiệt CPU và mức giảm nhiệt phụ thuộc dòng CPU/GPU, thiết kế tản nhiệt và môi trường — không áp cứng cho mọi laptop.",
      suggestion:
        "Khuyến nghị kiểm tra theo dấu hiệu thực tế (nóng bất thường, quạt rú, hạ xung) và đánh giá hiệu quả qua đo kiểm nhiệt độ trước – sau trên từng ca cụ thể.",
    });
  }

  // 5. Commercial software licensing misleading / crack / KMS
  // Note: uses word boundary so open-source "LibreOffice"/"OpenOffice" are never flagged,
  // and skips lines that explicitly state licensed/legal activation ("giấy phép hợp lệ").
  const licensePattern =
    /(?:\b(?:Microsoft\s+Office|Office\s*(?:20\d\d|365)?|Photoshop|AutoCAD|Revit|Premiere)\b[^.\n]{0,35}(?:miễn\s*phí|tặng\s*kèm|kèm\s*theo\s*miễn\s*phí)|(?:miễn\s*phí|tặng\s*kèm)[^.\n]{0,30}\b(?:Microsoft\s+Office|Office\s*(?:20\d\d|365)?|Photoshop|AutoCAD)\b|(?:tải|cài|dùng)\s*(?:crack|KMSpico|active\s*lậu|bẻ\s*khóa))/gi;
  let licenseHit: { location: QualityLocation; snippet: string } | null = null;
  for (const f of textFields) {
    if (!f.text) continue;
    let m: RegExpExecArray | null;
    licensePattern.lastIndex = 0;
    while ((m = licensePattern.exec(f.text)) !== null) {
      if (isNegatedContext(f.text, m.index)) continue;
      const nearby = f.text.slice(
        Math.max(0, m.index - 50),
        Math.min(f.text.length, m.index + m[0].length + 60)
      );
      if (
        /(?:theo\s*giấy\s*phép|giấy\s*phép\s*(?:sử\s*dụng\s*)?(?:hợp\s*lệ|khách)|bản\s*quyền\s*(?:Office\s*)?hợp\s*lệ|tài\s*khoản\s*(?:bản\s*quyền|hợp\s*lệ)|miễn\s*phí\s*chính\s*thống|Microsoft\s*365\s*Online|mã\s*nguồn\s*mở|LibreOffice|OpenOffice|miễn\s*phí\s*không\?)/i.test(
          nearby
        )
      ) {
        continue;
      }
      licenseHit = {
        location: f.location,
        snippet: extractContextSnippet(f.text, m.index, m[0].length),
      };
      break;
    }
    if (licenseHit) break;
  }
  if (licenseHit) {
    criticalFails.push({
      id: "cf-software-license",
      severity: "critical",
      moduleRef: "BF-13 & Module 08 (Bản quyền phần mềm)",
      title: "Thông tin bản quyền phần mềm thương mại gây hiểu lầm hoặc nhắc công cụ bẻ khóa",
      location: licenseHit.location,
      detected: licenseHit.snippet,
      explanation:
        "Quảng bá tặng kèm/miễn phí phần mềm thương mại (Office, Adobe, AutoCAD...) hoặc hướng dẫn kích hoạt trái phép vi phạm BF-13 và gây rủi ro thương hiệu/chính sách.",
      suggestion:
        'Dùng câu chuẩn đã duyệt (BF-13): "Với phần mềm thương mại (Microsoft Office, Adobe, AutoCAD...), khách hàng cần có tài khoản hoặc giấy phép sử dụng hợp lệ; kỹ thuật viên hỗ trợ cài đặt và kích hoạt theo quyền sử dụng của khách."',
    });
  }

  // 6. Prohibited arrival time claims ("có mặt 15 phút", "có mặt 15-20 phút", "siêu tốc")
  // Scoped to arrival/dispatch phrasing so repair/install durations ("Lắp RAM mất 15–20 phút") are not flagged.
  const arrivalHit = findFirstMatch(
    textFields,
    /(?:(?:có\s*mặt|tới\s*nơi|đến\s*nhà|di\s*chuyển|tận\s*nơi|tận\s*nhà)[^.\n]{0,28}(?:(?:sau\s*)?15\s*phút|15\s*[-–]\s*20\s*phút)|(?:có\s*mặt|phục\s*vụ)\s*siêu\s*tốc)/i,
    { allowNegationBypass: true }
  );
  if (arrivalHit) {
    criticalFails.push({
      id: "cf-arrival-claim",
      severity: "critical",
      moduleRef: "BF-07 (Thời gian di chuyển)",
      title: 'Cam kết thời gian "15 phút" / "15–20 phút" / "siêu tốc" không đúng chuẩn',
      location: arrivalHit.location,
      detected: arrivalHit.snippet,
      explanation:
        "Theo BF-07, MQTech không cam kết cứng 15 phút hay dùng từ 'siêu tốc' vì thời gian di chuyển phụ thuộc lưu lượng và lịch kỹ thuật viên.",
      suggestion:
        'Đổi sang cách diễn đạt có điều kiện: "thường có mặt trong 15 – 30 phút tại khu vực nội thành Buôn Ma Thuột sau khi xác nhận lịch".',
    });
  }

  // 7. Warranty & parts contradictions against BF-09 / BF-18
  const macWarrantyHit = findFirstMatch(
    textFields,
    /(?:pin\s*MacBook[^.\n]{0,45}6\s*[-–]\s*12\s*tháng|6\s*[-–]\s*12\s*tháng[^.\n]{0,30}pin\s*MacBook)/i,
    { allowNegationBypass: true }
  );
  if (macWarrantyHit) {
    criticalFails.push({
      id: "cf-macbook-warranty",
      severity: "critical",
      moduleRef: "BF-18 (Bảo hành Pin MacBook)",
      title: 'Sai mốc bảo hành Pin MacBook (ghi 6–12 tháng thay vì 3–6 tháng)',
      location: macWarrantyHit.location,
      detected: macWarrantyHit.snippet,
      explanation:
        "Theo BF-18 đã chốt ngày 12/12/2026, thời hạn bảo hành thực tế cho Pin MacBook tại MQTech là 3 – 6 tháng (1 đổi 1), không phải 6 – 12 tháng.",
      suggestion: "Cập nhật thống nhất bảo hành Pin MacBook thành 3 – 6 tháng.",
    });
  }

  const cleanWinWarrantyHit = findFirstMatch(
    textFields,
    /(?:(?:vệ\s*sinh|tra\s*keo|cài\s*(?:Win|Windows))[^.\n]{0,45}bảo\s*hành\s*(?:từ\s*)?(?:1|3|6|12)\s*tháng)/i,
    { allowNegationBypass: true }
  );
  if (cleanWinWarrantyHit) {
    criticalFails.push({
      id: "cf-clean-win-warranty",
      severity: "critical",
      moduleRef: "BF-18 (Chính sách Vệ sinh & Cài Windows)",
      title: "Ghi bảo hành theo tháng cho Vệ sinh máy / Cài Windows",
      location: cleanWinWarrantyHit.location,
      detected: cleanWinWarrantyHit.snippet,
      explanation:
        "Theo BF-18 đã chốt ngày 12/12/2026, dịch vụ vệ sinh máy và cài Windows không áp dụng bảo hành — chỉ hỗ trợ kỹ thuật trong 1 tuần.",
      suggestion:
        'Sửa lại đúng chính sách: "không áp dụng bảo hành, hỗ trợ kỹ thuật (từ xa / phát sinh) trong 1 tuần".',
    });
  }

  const parts100Hit = findFirstMatch(
    textFields,
    /linh\s*kiện\s*chính\s*hãng\s*100%/i,
    { allowNegationBypass: true }
  );
  if (parts100Hit) {
    criticalFails.push({
      id: "cf-parts-100",
      severity: "critical",
      moduleRef: "BF-09 (Nguồn gốc linh kiện)",
      title: 'Ghi "Linh kiện chính hãng 100%" vô điều kiện',
      location: parts100Hit.location,
      detected: parts100Hit.snippet,
      explanation:
        "Nhiều hạng mục thay thế (như pin/bàn phím dòng cũ) sử dụng linh kiện zin OEM chất lượng cao. Ghi 'chính hãng 100%' dễ gây mâu thuẫn với thực tế tư vấn.",
      suggestion:
        'Dùng cách diễn đạt trung thực theo BF-09: "linh kiện chính hãng & zin OEM chuẩn chất lượng, thông báo rõ loại linh kiện trước khi thay".',
    });
  }

  // 8. Unsupported blanket percentage statistics (60%, 80%, 85%, 90%)
  const statsHit = findFirstMatch(
    textFields,
    /(?:hơn\s*(?:60|80|85)%\s*(?:nguyên\s*nhân|ca|sự\s*cố|laptop|pc|lỗi)|90%\s*(?:lỗi|trường\s*hợp)\s*(?:unikey|tự\s*xử\s*lý))/i,
    { allowNegationBypass: true }
  );
  if (statsHit) {
    criticalFails.push({
      id: "cf-unverified-stats",
      severity: "critical",
      moduleRef: "Module 02 (Kiểm chứng số liệu)",
      title: "Đưa tỷ lệ phần trăm thống kê không có nguồn kiểm chứng",
      location: statsHit.location,
      detected: statsHit.snippet,
      explanation:
        "Các tỷ lệ như hơn 60%, hơn 80%, hơn 85% hay 90% không có dữ liệu thống kê công bố phương pháp sẽ làm giảm độ tin cậy chuyên môn.",
      suggestion:
        'Bỏ con số tỷ lệ, chuyển sang diễn đạt định tính trung thực ("phần lớn", "một trong những nguyên nhân phổ biến") hoặc trích nguồn chính thức.',
    });
  }

  // 9. Internal Registry / Governance codes leaked to public content (BF-01..BF-20, NEEDS_CONFIRMATION)
  const internalCodeHit = findFirstMatch(
    textFields,
    /\b(?:BF-\d{2}[a-z]?|NEEDS_CONFIRMATION|MQTECH-[A-Z]{3}-\d\.\d)\b/
  );
  if (internalCodeHit) {
    criticalFails.push({
      id: "cf-internal-code-leak",
      severity: "critical",
      moduleRef: "Module 01 & P1-04 (Chặn lộ mã quản trị nội bộ)",
      title: "Lộ mã quản trị nội bộ (BF-xx / NEEDS_CONFIRMATION) ra nội dung công khai",
      location: internalCodeHit.location,
      detected: internalCodeHit.snippet,
      explanation:
        "Các mã như BF-08, BF-13 hay NEEDS_CONFIRMATION chỉ dùng trong tài liệu quản trị nội bộ, không dành cho người đọc trên website công khai.",
      suggestion:
        "Xóa mã nội bộ khỏi tiêu đề/thân bài và diễn đạt lại bằng ngôn ngữ tự nhiên, dễ hiểu cho khách hàng.",
    });
  }

  // =========================================================================
  // B. EDITORIAL & BUSINESS WARNINGS (Cần rà soát — Non-blocking)
  // =========================================================================

  // W1. Windows 10 mentioned without EOL 14/10/2025 note
  const win10Hit = findFirstMatch(textFields, /\b(?:Windows\s*10|Win\s*10)\b/i);
  if (win10Hit) {
    const hasEolNote = /(?:14\/10\/2025|kết\s*thúc\s*hỗ\s*trợ|hết\s*hỗ\s*trợ|ngừng\s*hỗ\s*trợ|ESU|EOL)/i.test(
      fullText
    );
    if (!hasEolNote) {
      warnings.push({
        id: "wg-win10-eol",
        severity: "warning",
        moduleRef: "Module 02 (Vòng đời HĐH)",
        title: "Nhắc Windows 10 nhưng chưa nêu mốc hết hỗ trợ tiêu chuẩn (14/10/2025)",
        location: win10Hit.location,
        detected: win10Hit.snippet,
        explanation:
          "Windows 10 Home/Pro đã kết thúc hỗ trợ tiêu chuẩn từ 14/10/2025. Không nên trình bày Win 10 ngang hàng Win 11 như thể vẫn còn nhận vá bảo mật bình thường.",
        suggestion:
          "Ưu tiên tư vấn Windows 11 cho máy tương thích; bổ sung lưu ý Windows 10 đã hết hỗ trợ tiêu chuẩn từ 14/10/2025 và rủi ro bảo mật khi cần dùng vì tương thích.",
      });
    }
  }

  // W2. Stock image (Unsplash / Pexels) detected
  const isStockCover = /(?:unsplash\.com|pexels\.com)/i.test(coverImage);
  const isCaseStudy = /(?:ca\s*thật|ca\s*thực\s*tế|ca\s*sửa)/i.test(fullText);
  if (isStockCover) {
    warnings.push({
      id: "wg-stock-cover",
      severity: "warning",
      moduleRef: "Module 03 (Bằng chứng thực tế)",
      title: isCaseStudy
        ? "Bài có nhắc 'ca thật' nhưng đang dùng ảnh bìa stock (Unsplash/Pexels)"
        : "Ảnh bìa đang dùng nguồn stock (Unsplash/Pexels) thay vì ảnh R2 của tiệm",
      location: "Ảnh bìa",
      detected: coverImage.slice(0, 72),
      explanation:
        "Ảnh stock không được dùng để khiến người đọc hiểu nhầm là ca sửa thật của MQTech; ảnh chụp thật tại tiệm upload lên R2 giúp tăng E-E-A-T rõ rệt.",
      suggestion:
        "Thay bằng ảnh chụp thật tại bàn kỹ thuật MQTech (đã ẩn thông tin/serial khách hàng) tải lên Cloudflare R2.",
    });
  }

  // W3. Outdated SSD / RAM price or "miễn phí công lắp đặt" SSD/RAM
  const ssdRamOldHit = findFirstMatch(
    textFields,
    /(?:(?:SSD|RAM)[^.\n]{0,40}(?:420\.000|550\.000|miễn\s*phí\s*công\s*lắp)|miễn\s*phí\s*công\s*lắp[^.\n]{0,40}(?:SSD|RAM))/i
  );
  if (ssdRamOldHit) {
    warnings.push({
      id: "wg-ssd-ram-price",
      severity: "warning",
      moduleRef: "BF-12 (Giá SSD & RAM tháng 12/2026)",
      title: "Giá SSD/RAM hoặc phí công lắp đặt có dấu hiệu lệch Registry BF-12",
      location: ssdRamOldHit.location,
      detected: ssdRamOldHit.snippet,
      explanation:
        "Theo BF-12 (12/12/2026), khung giá linh kiện hiện tại là SSD NVMe 256/512GB 1.150.000đ–2.200.000đ, SSD SATA 128–256GB 650.000đ–950.000đ, RAM DDR4 8/16GB 1.250.000đ–2.680.000đ (chưa bao gồm công lắp đặt).",
      suggestion:
        "Đối chiếu lại đúng khung giá BF-12 và /bang-gia, ghi rõ giá linh kiện chưa gồm công lắp đặt và ghi ngày cập nhật.",
    });
  }

  // W4. Old BMT ward names without post-01/07/2025 administrative context
  const oldWardHit = findFirstMatch(
    textFields,
    /\b(?:P\.|Phường)\s*(?:Tân\s*Lợi|Tự\s*An|Thành\s*Công|Tân\s*Thành|Tân\s*Tiến|Khánh\s*Xuân)\b/i
  );
  if (oldWardHit) {
    const hasMergedContext = /(?:nay\s*thuộc\s*P\.?\s*Buôn\s*Ma\s*Thuột|nay\s*thuộc\s*Phường\s*Buôn\s*Ma\s*Thuột|nay\s*thuộc\s*P\.?\s*Thành\s*Nhất|nay\s*thuộc\s*Phường\s*Thành\s*Nhất|cũ\))/i.test(
      fullText
    );
    if (!hasMergedContext) {
      warnings.push({
        id: "wg-old-wards",
        severity: "warning",
        moduleRef: "BF-06 (Địa giới BMT sau 01/07/2025)",
        title: "Gọi tên phường cũ của BMT chưa kèm chú thích đơn vị sau sáp nhập",
        location: oldWardHit.location,
        detected: oldWardHit.snippet,
        explanation:
          "Từ 01/07/2025, Tân Lợi, Tự An, Thành Công, Tân Thành, Tân Tiến nhập vào Phường Buôn Ma Thuột; Khánh Xuân nhập vào Phường Thành Nhất.",
        suggestion:
          'Viết dạng chuẩn: "khu vực Tân Lợi, Tự An (nay thuộc Phường Buôn Ma Thuột)" hoặc "khu vực Khánh Xuân (nay thuộc Phường Thành Nhất)".',
      });
    }
  }

  // W5. Unsupported onsite areas (Thành Nhất, Ea Kao, Hòa Phú, ngoại thành) mentioned without clarifying BF-17
  const suburbanHit = findFirstMatch(
    textFields,
    /(?:(?:P\.|Phường)\s*Thành\s*Nhất|Khánh\s*Xuân|(?:P\.|Phường)\s*Ea\s*Kao|xã\s*Hòa\s*Phú|ngoại\s*thành\s*BMT)/i
  );
  if (suburbanHit) {
    const hasNotSupported = /(?:chưa\s*hỗ\s*trợ|chỉ\s*(?:hỗ\s*trợ|phục\s*vụ)\s*tận\s*nhà\s*tại\s*(?:đúng\s*)?3\s*phường|không\s*hỗ\s*trợ\s*tận\s*nhà)/i.test(
      fullText
    );
    if (!hasNotSupported) {
      warnings.push({
        id: "wg-suburban-service",
        severity: "warning",
        moduleRef: "BF-06 & BF-17 (Phạm vi 3 phường tận nhà)",
        title:
          "Nhắc Thành Nhất / Ea Kao / Hòa Phú / ngoại thành nhưng chưa rõ chưa hỗ trợ tận nhà",
        location: suburbanHit.location,
        detected: suburbanHit.snippet,
        explanation:
          "Theo BF-06 & BF-17 (cập nhật 12/12/2026), MQTech hiện chỉ phục vụ tận nhà tại đúng 3 phường: Tân Lập, Tân An và Buôn Ma Thuột; chưa hỗ trợ tận nhà tại Thành Nhất, Ea Kao, Hòa Phú và ngoại thành.",
        suggestion:
          "Chỉ liệt kê 3 phường Tân Lập, Tân An, Buôn Ma Thuột trong phạm vi sửa tận nhà; nêu rõ khách ở khu vực khác có thể mang máy trực tiếp tới cửa hàng.",
      });
    }
  }

  // W6. Free onsite inspection mentioned without clarifying 50.000đ travel fee (BF-08)
  const freeOnsiteHit = findFirstMatch(
    textFields,
    /(?:kiểm\s*tra\s*miễn\s*phí\s*100%[^.\n]{0,40}tại\s*nhà|tại\s*nhà[^.\n]{0,40}kiểm\s*tra\s*miễn\s*phí\s*100%)/i
  );
  if (freeOnsiteHit && !/50\.000\s*đ|50k/i.test(fullText)) {
    warnings.push({
      id: "wg-inspection-fee",
      severity: "warning",
      moduleRef: "BF-08 (Phí kiểm tra tại nhà)",
      title: 'Ghi "kiểm tra miễn phí 100% tại nhà" nhưng thiếu điều kiện phí đi lại 50.000đ',
      location: freeOnsiteHit.location,
      detected: freeOnsiteHit.snippet,
      explanation:
        "Theo BF-08: tại cửa hàng miễn phí 100%; tại nhà nội thành miễn phí khi đồng ý sửa, nếu không sửa phụ thu 50.000đ phí đi lại.",
      suggestion:
        "Nêu rõ cả hai trường hợp (tại cửa hàng vs tại nhà có phụ thu 50.000đ phí đi lại nếu không sửa).",
    });
  }

  // W7. Duplicate "| MQTech BMT" suffix in SEO Title
  if (/\|\s*MQTech\s*BMT\s*$/i.test(seoTitle) || /\|\s*MQTech\s*BMT\s*$/i.test(title)) {
    warnings.push({
      id: "wg-duplicate-title-suffix",
      severity: "warning",
      moduleRef: "Module 06 (On-page Title Template)",
      title: 'Tiêu đề chứa sẵn "| MQTech BMT" sẽ bị lặp hậu tố khi hiển thị',
      location: seoTitle ? "SEO Meta" : "Tiêu đề",
      detected: seoTitle || title,
      explanation:
        'Website đã dùng title.template "%s | MQTech BMT". Tự gõ thêm hậu tố này khiến thẻ <title> bị lặp 2 lần.',
      suggestion: 'Xóa đuôi "| MQTech BMT" ở ô Tiêu đề / SEO Title để hệ thống tự gắn 1 lần duy nhất.',
    });
  }

  // W8. High-risk technical operation (Registry / BIOS / Format) missing backup warning
  const highRiskOpHit = findFirstMatch(
    [{ location: "Nội dung", text: content }],
    /\b(?:regedit|Registry\s*Editor|cập\s*nhật\s*BIOS|update\s*BIOS|format\s*ổ|xóa\s*phân\s*vùng)\b/i
  );
  if (highRiskOpHit && !/(?:sao\s*lưu|backup|cảnh\s*báo|rủi\s*ro|khôi\s*phục)/i.test(content)) {
    warnings.push({
      id: "wg-high-risk-op-warning",
      severity: "warning",
      moduleRef: "Module 08 (Kiểm soát rủi ro thao tác)",
      title: "Thao tác nhạy cảm (Registry / BIOS / Format) chưa thấy cảnh báo & bước sao lưu",
      location: "Nội dung",
      detected: highRiskOpHit.snippet,
      explanation:
        "Module 08 yêu cầu mọi hướng dẫn đụng tới Registry, BIOS hoặc phân vùng/format phải nêu rõ rủi ro, điều kiện áp dụng, cách sao lưu và điểm dừng.",
      suggestion:
        "Thêm khối lưu ý cảnh báo rủi ro, hướng dẫn sao lưu trước khi thao tác và chỉ rõ khi nào nên dừng gọi kỹ thuật viên.",
    });
  }

  const status: QualityGateReport["status"] =
    criticalFails.length > 0
      ? "BLOCKED"
      : warnings.length > 0
        ? "REVIEW"
        : "READY";

  const fingerprint = [
    ...criticalFails.map((f) => `C:${f.id}:${f.detected}`),
    ...warnings.map((w) => `W:${w.id}`),
  ].join("|");

  return {
    status,
    criticalFails,
    warnings,
    totalFindings: criticalFails.length + warnings.length,
    fingerprint,
  };
}
