import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Cpu,
  HardDrive,
  Headphones,
  Keyboard,
  Monitor,
  Phone,
  ShieldCheck,
  Thermometer,
} from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { DeviceTestApp } from "@/components/device-test/DeviceTestApp";
import { FaqAccordion, type FaqItem } from "@/components/home/FaqAccordion";
import { buildWebAppGraphJsonLd, serializeJsonLd } from "@/lib/json-ld";

export const revalidate = 300;

const PAGE_URL = "https://suamaytinhbmt.id.vn/kiem-tra-may-tinh";

export const metadata: Metadata = {
  title: "Kiểm Tra Máy Tính Online — Test Bàn Phím, Màn Hình, Loa, Mic, Camera",
  description:
    "Bộ công cụ kiểm tra phần cứng máy tính online miễn phí 100% trên trình duyệt: test bàn phím, màn hình điểm chết, loa Stereo, micro, webcam và đo hiệu năng CPU/GPU không cần cài phần mềm.",
  keywords: [
    "kiểm tra máy tính online",
    "test bàn phím online",
    "test màn hình điểm chết",
    "test loa trái phải",
    "test micro online",
    "test webcam online",
    "test laptop cũ trước khi mua",
    "benchmark cpu online",
    "MQTech BMT",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    siteName: "MQTech - Sửa Máy Tính Tại Nhà BMT",
    title: "Kiểm Tra Máy Tính Online — Test Bàn Phím, Màn Hình, Loa, Mic, Camera",
    description:
      "Bộ công cụ kiểm tra phần cứng máy tính online miễn phí 100% trên trình duyệt: test bàn phím, màn hình điểm chết, loa Stereo, micro, webcam và đo hiệu năng CPU/GPU.",
    url: PAGE_URL,
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: `${PAGE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Công cụ kiểm tra máy tính & laptop online miễn phí MQTech BMT",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kiểm Tra Máy Tính Online — Test Bàn Phím, Màn Hình, Loa, Mic, Camera",
    description:
      "Test bàn phím, điểm chết màn hình, loa trái phải, micro, webcam và đo hiệu năng CPU/GPU ngay trên trình duyệt — miễn phí 100%.",
    images: [`${PAGE_URL}/opengraph-image`],
  },
};

const DIAGNOSTIC_SOLUTIONS = [
  {
    icon: Keyboard,
    anchor: "#ban-phim",
    symptom: "Liệt phím, kẹt phím hoặc gõ nhảy chữ",
    cause: "Đứt mạch phím do ẩm, bụi bẩn hoặc liệt IC điều khiển phím trên Laptop.",
    serviceHref: "/dich-vu/sua-laptop-windows",
    serviceLabel: "Thay bàn phím Laptop lấy liền",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Sửa chữa Laptop Windows")}&mo_ta=${encodeURIComponent("Test phát hiện liệt/kẹt bàn phím")}`,
  },
  {
    icon: Monitor,
    anchor: "#man-hinh",
    symptom: "Màn hình có điểm chết, sọc, ám màu hoặc chớp nháy",
    cause: "Lỗi tấm nền LCD/IPS, lỏng cáp màn hình hoặc cáp bị gập gần bản lề.",
    serviceHref: "/dich-vu/sua-laptop-windows",
    serviceLabel: "Kiểm tra cáp & thay màn hình chuẩn màu",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Sửa chữa Laptop Windows")}&mo_ta=${encodeURIComponent("Màn hình có điểm chết / sọc / chớp nháy")}`,
  },
  {
    icon: Headphones,
    anchor: "#loa",
    symptom: "Loa bị rè, mất 1 bên trái/phải hoặc không có tiếng",
    cause: "Rách màng loa do mở âm lượng lớn lâu ngày, lỗi driver âm thanh hoặc IC audio.",
    serviceHref: "/dich-vu/sua-may-tinh-tai-nha-bmt",
    serviceLabel: "Sửa loa & âm thanh tại nhà BMT",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Sửa máy tính tại nhà BMT")}&mo_ta=${encodeURIComponent("Loa rè / mất 1 bên trái phải")}`,
  },
  {
    icon: Camera,
    anchor: "#micro",
    symptom: "Micro không thu tiếng hoặc Webcam tối đen, không nhận",
    cause: "Chưa cấp quyền Windows Privacy, thiếu driver chipset hoặc đứt cáp cụm camera/mic.",
    serviceHref: "/dich-vu/cai-win-10-11-phan-mem-tai-nha-bmt",
    serviceLabel: "Cài lại driver & Windows chuẩn hãng",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Cài Win 10/11 & Phần mềm tại nhà BMT")}&mo_ta=${encodeURIComponent("Lỗi không nhận Micro / Webcam")}`,
  },
  {
    icon: Thermometer,
    anchor: "#benchmark",
    symptom: "Chạy Benchmark thấy máy nóng rát, quạt hú to hoặc tụt xung",
    cause: "Keo tản nhiệt khô cứng, khe gió bám dày bụi làm CPU tự giảm hiệu năng để chống cháy.",
    serviceHref: "/dich-vu/ve-sinh-tra-keo-tan-nhiet",
    serviceLabel: "Vệ sinh & tra keo tản nhiệt chuẩn Lab",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Vệ Sinh & Tra Keo Tản Nhiệt Chuẩn Lab")}&mo_ta=${encodeURIComponent("Máy nóng, quạt ồn khi tải nặng")}`,
  },
  {
    icon: HardDrive,
    anchor: "#benchmark",
    symptom: "Máy khởi động chậm, mở trình duyệt giật lag, điểm CPU/RAM thấp",
    cause: "Đang chạy ổ cứng HDD cũ hoặc thiếu RAM (4GB) khi dùng Windows 10/11.",
    serviceHref: "/dich-vu/nang-cap-ram-ssd-linh-kien",
    serviceLabel: "Nâng cấp SSD NVMe & RAM chính hãng",
    bookingHref: `/dat-lich?dich_vu=${encodeURIComponent("Nâng cấp RAM / SSD")}&mo_ta=${encodeURIComponent("Tư vấn nâng cấp SSD/RAM tăng tốc máy")}`,
  },
];

const USED_LAPTOP_CHECKLIST = [
  {
    step: "01",
    tab: "#ban-phim",
    title: "Test toàn bộ bàn phím",
    detail: "Bấm lần lượt từng phím từ Esc đến cụm mũi tên, kiểm tra phím bị liệt, kẹt hoặc tự nhảy ký tự.",
  },
  {
    step: "02",
    tab: "#man-hinh",
    title: "Soi điểm chết & hở sáng màn hình",
    detail: "Bật chế độ toàn màn hình qua 6 màu (Đen, Trắng, Đỏ, Xanh lá, Xanh dương, Xám) để phát hiện đốm sáng, điểm chết và sọc mờ.",
  },
  {
    step: "03",
    tab: "#loa",
    title: "Tách kênh loa Trái / Phải",
    detail: "Phát âm thanh riêng từng kênh L/R và âm trầm Bass để kiểm tra loa có bị rè hay chết 1 bên không.",
  },
  {
    step: "04",
    tab: "#micro",
    title: "Thu thử Micro 5 giây",
    detail: "Nói ở khoảng cách làm việc bình thường rồi nghe lại để chắc chắn mic bắt tiếng rõ, không rè nền.",
  },
  {
    step: "05",
    tab: "#camera",
    title: "Kiểm tra độ nét Webcam",
    detail: "Mở camera để xem độ phân giải thực tế, kiểm tra hiện tượng ám xanh, sọc nhiễu hoặc mất kết nối khi gập màn hình.",
  },
  {
    step: "06",
    tab: "#benchmark",
    title: "Chạy Stress Test CPU/GPU",
    detail: "Đo hiệu năng tải nặng trong vài chục giây để xem quạt tản nhiệt có kêu lạ và máy có bị sập nguồn hay tụt xung đột ngột không.",
  },
];

const DEVICE_TEST_FAQS: FaqItem[] = [
  {
    id: "dt-1",
    question: "Công cụ kiểm tra máy tính online có cần cài phần mềm hay thu thập dữ liệu không?",
    answer:
      "Không. Toàn bộ 6 bài test (bàn phím, màn hình, loa, micro, camera và đo hiệu năng) chạy 100% cục bộ bằng HTML5/Web API ngay trên trình duyệt của bạn. Hình ảnh camera và đoạn ghi âm micro chỉ lưu tạm trên RAM trình duyệt và tự xóa ngay khi bạn đóng tab.",
  },
  {
    id: "dt-2",
    question: "Test bàn phím online nhưng có vài phím không sáng thì do lỗi phần cứng hay phần mềm?",
    answer:
      "Nếu một cụm phím liền kề (ví dụ dãy Q-W-E-R hoặc cụm phím số) cùng không nhận kể cả khi đổi trình duyệt khác thì 90% là lỗi mạch bàn phím phần cứng. Nếu chỉ phím Fn hoặc phím tắt đa phương tiện không hiện trên web thì là bình thường do trình duyệt không bắt được phím hệ thống.",
  },
  {
    id: "dt-3",
    question: "Màn hình phát hiện 1–2 điểm chết hoặc đường sọc mảnh có cần thay ngay không?",
    answer:
      "Với 1–2 điểm chết nhỏ ở mép màn hình, bạn vẫn có thể dùng tiếp nếu không gây khó chịu. Tuy nhiên nếu xuất hiện sọc dọc/ngang, nhấp nháy hoặc loang mực đen thì nên kiểm tra cáp và tấm nền sớm để tránh lan rộng toàn màn hình.",
  },
  {
    id: "dt-4",
    question: "Tại sao test Micro hoặc Camera trình duyệt báo không có quyền truy cập?",
    answer:
      "Bạn cần bấm 'Cho phép (Allow)' ở hộp thoại góc trên trình duyệt. Nếu vẫn không nhận, hãy kiểm tra nút gạt che camera/tắt mic vật lý trên bàn phím Laptop hoặc vào Settings → Privacy & security trên Windows để bật quyền Camera/Microphone.",
  },
  {
    id: "dt-5",
    question: "Nếu test phát hiện lỗi phần cứng tại Buôn Ma Thuột thì MQTech có hỗ trợ kiểm tra tận nơi không?",
    answer:
      "Có. Bạn có thể bấm nút 'Đặt lịch sửa' ngay bên dưới hoặc gửi ảnh chụp kết quả test qua Zalo MQTech. Kỹ thuật viên có mặt tận nơi trong 15–20 phút tại P. Tân Lập, P. Tân An & trung tâm TP. Buôn Ma Thuột, kiểm tra miễn phí và báo giá trước khi sửa.",
  },
];

export default async function DeviceTestPage() {
  const settings = await getSiteSettings();
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");

  const jsonLd = buildWebAppGraphJsonLd({
    name: "Bộ công cụ kiểm tra thiết bị phần cứng online MQTech",
    description:
      "Chẩn đoán nhanh bàn phím, màn hình điểm chết, loa Stereo trái phải, micro, camera và hiệu năng CPU/GPU trực tiếp trên trình duyệt web miễn phí 100%.",
    canonicalUrl: `${baseUrl}/kiem-tra-may-tinh`,
    featureList: [
      "Test bàn phím online (phát hiện liệt phím, kẹt phím, Rollover)",
      "Test màn hình điểm chết, hở sáng và tần số quét Hz",
      "Test loa Stereo tách kênh Trái / Phải và dải tần Bass",
      "Test Microphone đo âm lượng dB và ghi âm nghe lại trực tiếp",
      "Test Webcam kiểm tra độ phân giải thực tế",
      "Benchmark CPU & GPU kiểm tra hiệu năng và tản nhiệt",
    ],
    brandName: settings.brandName,
    hotline: settings.hotline,
    address: settings.address,
    baseUrl,
    faqs: DEVICE_TEST_FAQS,
  });

  return (
    <div className="bg-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* Hero Header Section */}
      <section className="border-b border-line bg-surface-subtle py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Kiểm tra máy tính" }]} />

          <div className="mt-2 space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-xs font-semibold text-brand shadow-sm">
              <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
              <span>MQTech Diagnostic Bench • Chạy trực tiếp trên trình duyệt</span>
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-5xl">
              Kiểm tra thiết bị phần cứng online miễn phí
            </h1>

            <p className="max-w-[58ch] text-base text-ink-muted leading-relaxed sm:text-lg">
              Bộ công cụ chẩn đoán nhanh bàn phím, màn hình, loa, microphone, webcam và
              hiệu năng tản nhiệt — 100% chạy trên trình duyệt của bạn, không cần cài
              đặt phần mềm, tuyệt đối an toàn và bảo mật dữ liệu.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Testing Center */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DeviceTestApp hotlineRaw={settings.hotlineRaw} />
        </div>
      </section>

      {/* Conversion Funnel: Test Result -> Repair Solution */}
      <section
        aria-labelledby="diagnostic-funnel-heading"
        className="border-t border-line bg-surface-subtle py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chẩn đoán xong — xử lý đúng bệnh</span>
            </span>
            <h2
              id="diagnostic-funnel-heading"
              className="font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl"
            >
              Phát hiện lỗi khi test máy? Xem ngay phương án khắc phục
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Đối chiếu nhanh dấu hiệu bạn vừa kiểm tra ở trên để chọn đúng dịch vụ sửa chữa
              hoặc nâng cấp tại {settings.brandName} Buôn Ma Thuột — kiểm tra miễn phí, báo giá
              trước khi làm.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {DIAGNOSTIC_SOLUTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.symptom}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-card transition-all hover:border-brand/40 hover:shadow-card-hover"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <a
                        href={item.anchor}
                        className="text-xs font-semibold text-ink-muted hover:text-brand"
                      >
                        Mở bài test ↑
                      </a>
                    </div>

                    <h3 className="font-heading text-base font-bold leading-snug text-navy">
                      {item.symptom}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {item.cause}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col gap-2 border-t border-line-subtle pt-4">
                    <Link
                      href={item.serviceHref}
                      className="inline-flex items-center justify-between text-sm font-semibold text-brand hover:text-brand-hover"
                    >
                      <span>{item.serviceLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Link
                      href={item.bookingHref}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:bg-brand hover:text-ink-inverse"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Đặt lịch kiểm tra miễn phí</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SEO Checklist: 6 Steps to Test a Used Laptop */}
      <section
        aria-labelledby="used-laptop-checklist-heading"
        className="border-t border-line bg-surface py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hướng dẫn kiểm tra chuẩn kỹ thuật</span>
              </span>
              <h2
                id="used-laptop-checklist-heading"
                className="font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl"
              >
                6 bước tự test laptop cũ trước khi mua chỉ trong 5 phút
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                Dù bạn đang mua laptop cũ hay kiểm tra lại máy sau thời gian dài sử dụng,
                chỉ cần chạy lần lượt 6 bước bên cạnh là có thể phát hiện trên 85% lỗi phần
                cứng phổ biến mà không cần mang theo USB hay cài phần mềm nặng máy.
              </p>
              <div className="rounded-2xl border border-line bg-surface-subtle p-5 space-y-2.5">
                <p className="font-heading text-sm font-bold text-navy">
                  Mẹo từ kỹ thuật viên {settings.brandName}:
                </p>
                <ul className="space-y-2 text-sm text-ink-muted">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success-solid" aria-hidden="true" />
                    <span>Luôn cắm sạc khi chạy Stress Test để đánh giá đúng xung nhịp tối đa của CPU.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success-solid" aria-hidden="true" />
                    <span>Kiểm tra bản lề và cổng USB/HDMI trong lúc mở Webcam để phát hiện cáp bị chập chờn.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {USED_LAPTOP_CHECKLIST.map((item) => (
                <a
                  key={item.step}
                  href={item.tab}
                  className="group rounded-2xl border border-line bg-surface-subtle p-5 transition-all hover:border-brand/50 hover:bg-surface hover:shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-brand">
                      BƯỚC {item.step}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 font-heading text-base font-bold text-navy group-hover:text-brand">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {item.detail}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + Local BMT CTA */}
      <section
        aria-labelledby="device-test-faq-heading"
        className="border-t border-line bg-surface-subtle py-14 sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-6">
            <div className="space-y-2 text-center">
              <h2
                id="device-test-faq-heading"
                className="font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl"
              >
                Câu hỏi thường gặp khi kiểm tra phần cứng online
              </h2>
              <p className="text-sm text-ink-muted sm:text-base">
                Giải đáp nhanh về độ chính xác, quyền riêng tư và cách xử lý khi máy gặp lỗi.
              </p>
            </div>
            <FaqAccordion items={DEVICE_TEST_FAQS} />
          </div>

          <div className="rounded-2xl bg-navy p-7 text-ink-inverse shadow-lg flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <p className="font-heading text-xl font-bold">
                Máy báo lỗi sau khi test? Để kỹ thuật {settings.brandName} hỗ trợ ngay!
              </p>
              <p className="text-sm text-ink-inverse-muted">
                Có mặt tận nơi 15–20 phút tại P. Tân Lập, P. Tân An &amp; trung tâm TP. Buôn Ma Thuột.
                Kiểm tra miễn phí 100%, giảm ngay {settings.bookingDiscount} khi đặt lịch online.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/dat-lich"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-ink-inverse shadow-cta-glow hover:bg-cta-hover"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Đặt lịch sửa ngay</span>
              </Link>
              <a
                href={`tel:${settings.hotlineRaw}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink-inverse/25 px-5 py-3 text-sm font-semibold text-ink-inverse hover:bg-surface/10"
              >
                <Phone className="h-4 w-4 text-brand-glow" aria-hidden="true" />
                <span className="font-mono tabular-nums">{settings.hotline}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
