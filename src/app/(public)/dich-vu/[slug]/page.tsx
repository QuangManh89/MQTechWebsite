import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getPublishedPosts,
  getPublishedServices,
  getServiceBySlug,
  getSiteSettings,
} from "@/lib/site-data";
import { getCategoryLabel } from "@/lib/utils";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { FaqAccordion, type FaqItem } from "@/components/home/FaqAccordion";
import { buildServiceGraphJsonLd, serializeJsonLd } from "@/lib/json-ld";

export const revalidate = 300;
export const dynamicParams = true;

function getServicePromoBanner(
  slug: string,
  category: string
): { src: string; alt: string } {
  if (
    slug === "ve-sinh-tra-keo-tan-nhiet" ||
    slug === "nang-cap-ram-ssd-linh-kien" ||
    category === "clean-upgrade"
  ) {
    return {
      src: "/banners/nangcap.webp",
      alt: "Nâng cấp SSD, RAM và vệ sinh laptop tại Buôn Ma Thuột",
    };
  }
  if (
    slug === "sua-may-tinh-tai-nha-bmt" ||
    slug === "bao-tri-it-cong-ty-phong-may" ||
    category === "onsite-it"
  ) {
    return {
      src: "/banners/win.webp",
      alt: "Cài đặt Windows và phần mềm tại nhà Buôn Ma Thuột",
    };
  }
  return {
    src: "/banners/laptoppc.webp?v=2",
    alt: "Sửa laptop và PC tại Buôn Ma Thuột, kiểm tra miễn phí",
  };
}

function getRelatedPostsForService<
  T extends {
    id: number;
    slug: string;
    title: string;
    category: string;
    excerpt: string;
  },
>(
  service: { slug: string; category: string },
  allPosts: T[],
  limit = 3
): T[] {
  const sSlug = service.slug.toLowerCase();
  const sCategory = service.category.toLowerCase();

  const rules: Array<{
    matchesService: boolean;
    categoryKeywords: string[];
    slugKeywords: string[];
    prioritySlugs?: string[];
  }> = [
    {
      matchesService:
        (sSlug.includes("cai-win") ||
          sSlug.includes("windows") ||
          sCategory === "software") &&
        !sSlug.includes("sua-laptop"),
      categoryKeywords: [
        "thủ thuật windows",
        "thủ thuật văn phòng",
        "windows",
        "phần mềm",
      ],
      slugKeywords: [
        "cai-win",
        "windows",
        "win-10",
        "win-11",
        "phan-mem",
        "unikey",
        "word",
        "excel",
        "van-phong",
        "wifi",
      ],
    },
    {
      matchesService:
        sSlug.includes("ve-sinh") || sSlug.includes("tan-nhiet"),
      categoryKeywords: ["bảo dưỡng"],
      slugKeywords: ["ve-sinh", "tan-nhiet", "keo", "nong"],
    },
    {
      matchesService:
        sSlug.includes("nang-cap") ||
        sSlug.includes("ssd") ||
        sSlug.includes("ram"),
      categoryKeywords: ["nâng cấp"],
      slugKeywords: ["ssd", "ram", "cham", "nang-cap"],
    },
    {
      matchesService: sCategory === "pc-build" || sSlug.includes("pc"),
      categoryKeywords: ["nâng cấp", "bảo dưỡng", "sửa chữa", "bảng giá"],
      slugKeywords: [
        "ssd",
        "ram",
        "ve-sinh",
        "bang-gia",
        "man-hinh-xanh",
        "nang-cap",
        "no-signal",
        "wifi",
      ],
    },
    {
      matchesService: sSlug.includes("sua-macbook") || sSlug.includes("macbook"),
      categoryKeywords: ["macbook"],
      slugKeywords: ["macbook", "macos", "apple"],
      prioritySlugs: ["thay-pin-macbook-bmt-bang-gia-lay-lien"],
    },
    {
      matchesService:
        sSlug.includes("sua-laptop") ||
        sSlug.includes("laptop") ||
        sCategory === "repair",
      categoryKeywords: ["bảo dưỡng", "sửa chữa"],
      slugKeywords: [
        "laptop",
        "man-hinh",
        "pin",
        "ban-phim",
        "sac",
        "wifi",
        "no-signal",
      ],
      prioritySlugs: [
        "thay-pin-laptop-buon-ma-thuot",
        "thay-man-hinh-laptop-buon-ma-thuot",
      ],
    },
    {
      matchesService: sSlug.includes("bao-tri-it"),
      categoryKeywords: ["thủ thuật văn phòng", "dịch vụ", "bảng giá"],
      slugKeywords: [
        "may-in",
        "máy in",
        "0x0000011b",
        "0x00000709",
        "word",
        "excel",
        "unikey",
        "van-phong",
        "wifi",
        "tai-nha",
        "bang-gia",
      ],
    },
    {
      matchesService:
        (sSlug.includes("sua-may-tinh-tai-nha") ||
          sSlug.includes("tai-nha") ||
          sCategory === "onsite-it") &&
        !sSlug.includes("bao-tri-it"),
      categoryKeywords: ["dịch vụ", "bảng giá", "thủ thuật văn phòng"],
      slugKeywords: [
        "tai-nha",
        "tan-lap",
        "bang-gia",
        "sua-may-tinh",
        "bmt",
        "may-in",
        "máy in",
        "0x0000011b",
        "wifi",
        "van-phong",
      ],
    },
  ];

  const activeRules = rules.filter((r) => r.matchesService);
  const serviceTokens = sSlug.split("-").filter((t) => t.length >= 3);

  const scored = allPosts.map((post, index) => {
    const pCategory = post.category.toLowerCase();
    const pSlug = post.slug.toLowerCase();
    const pTitle = post.title.toLowerCase();
    let score = 0;

    for (const rule of activeRules) {
      if (rule.prioritySlugs?.includes(pSlug)) {
        score += 25;
      }
      for (const kw of rule.categoryKeywords) {
        if (pCategory.includes(kw)) score += 4;
      }
      for (const kw of rule.slugKeywords) {
        if (pSlug.includes(kw)) score += 3;
        else if (pTitle.includes(kw.replace(/-/g, " "))) score += 2;
      }
    }

    for (const token of serviceTokens) {
      if (pSlug.includes(token)) score += 1;
    }

    return { post, score, index };
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.slice(0, limit).map((item) => item.post);
}

interface ServiceAeoContent {
  directAnswer: string;
  faqs: FaqItem[];
}

function getServiceAeoContent(
  service: {
    slug: string;
    title: string;
    priceFrom: string;
    duration: string;
    warranty: string;
  },
  settings: {
    brandName: string;
    hotline: string;
    address: string;
    workingHours: string;
    bookingDiscount: string;
  }
): ServiceAeoContent {
  const s = service.slug.toLowerCase();
  const priceText = service.priceFrom || "báo giá công khai sau kiểm tra";
  const hours = settings.workingHours || "08:00 - 19:00 (Thứ 2 - Thứ 7)";

  if (s === "sua-may-tinh-tai-nha-bmt") {
    return {
      directAnswer: `${settings.brandName} cung cấp dịch vụ sửa máy tính, laptop và PC tại nhà tại 3 phường: Phường Tân Lập, Phường Tân An và Phường Buôn Ma Thuột (${hours}). Kỹ thuật viên thường có mặt tận nơi trong 15 - 30 phút sau khi xác nhận lịch; miễn phí kiểm tra khi sửa (không sửa phụ thu 50.000đ phí đi lại), báo giá trước (${priceText}). Khách ở khu vực khác vui lòng mang máy trực tiếp tới cửa hàng. Hotline/Zalo: ${settings.hotline}.`,
      faqs: [
        {
          id: "tn-1",
          question: "MQTech có hỗ trợ sửa máy tính tại nhà ở những phường nào tại Buôn Ma Thuột?",
          answer: `Kỹ thuật viên MQTech xuất phát từ ${settings.address}, hiện phục vụ tận nhà tại đúng 3 phường: Phường Tân Lập, Phường Tân An và Phường Buôn Ma Thuột (gồm khu vực Tân Lợi, Tự An, Tân Thành, Thành Công, Tân Tiến cũ). Thời gian di chuyển thường khoảng 15 - 30 phút sau khi xác nhận lịch. Hiện chưa hỗ trợ tận nhà tại Phường Thành Nhất, Phường Ea Kao, Xã Hòa Phú và vùng ngoại thành (khách có thể mang máy trực tiếp đến cửa hàng).`,
        },
        {
          id: "tn-2",
          question: "Sửa máy tính tại nhà có bị tính phí kiểm tra nếu không sửa không?",
          answer: `Tại cửa hàng MQTech: hoàn toàn miễn phí kiểm tra 100%, không sửa không tốn phí. Khi gọi kỹ thuật viên qua tận nhà nội thành BMT: miễn phí kiểm tra nếu bạn đồng ý sửa; trường hợp kỹ thuật viên đã qua tận nơi kiểm tra nhưng bạn chưa muốn sửa, chỉ phụ thu 50.000đ phí đi lại — báo giá minh bạch trước khi làm, không chi phí ẩn.`,
        },
        {
          id: "tn-3",
          question: "Những lỗi nào có thể sửa lấy liền ngay tại nhà mà không cần mang máy về tiệm?",
          answer: "Phần lớn các sự cố phổ biến có thể xử lý dứt điểm ngay tại chỗ trong 30 - 60 phút: cài Windows 10/11, cài Office/phần mềm đồ họa, sửa lỗi mất Wi-Fi, không kết nối máy in mạng LAN, máy chạy chậm 100% disk, thay RAM/SSD, thay bàn phím, thay pin và vệ sinh tra keo tản nhiệt.",
        },
        {
          id: "tn-4",
          question: "MQTech có làm việc Thứ 7, Chủ Nhật hoặc buổi tối không?",
          answer:
            "MQTech làm việc 08:00 – 19:00 từ Thứ 2 đến Thứ 7, Chủ Nhật nghỉ, nếu đặt trước thì vẫn làm.",
        },
        {
          id: "tn-5",
          question: "Sửa máy tính tại nhà BMT giá bao nhiêu?",
          answer:
            "Giá tham khảo tháng 12/2026 cho dịch vụ tại nhà: cài Windows + driver + phần mềm 150.000đ - 200.000đ; vệ sinh laptop văn phòng 150.000đ (laptop gaming/MacBook 200.000đ - 250.000đ); vệ sinh PC để bàn 150.000đ - 300.000đ; sửa lỗi mạng LAN, Wi-Fi, máy in văn phòng 200.000đ. Chi phí linh kiện (nếu có) được báo trước khi làm và có thể thay đổi theo tình trạng máy. Kiểm tra tại nhà miễn phí khi bạn đồng ý sửa; nếu không sửa, phụ thu 50.000đ phí đi lại. Vệ sinh và cài Windows không áp dụng bảo hành, chỉ hỗ trợ kỹ thuật 1 tuần.",
        },
      ],
    };
  }

  if (s === "cai-win-10-11-phan-mem-tai-nha-bmt") {
    return {
      directAnswer: `Dịch vụ cài Windows 11 (và hỗ trợ Windows 10 khi khách có nhu cầu tương thích phần mềm/phần cứng) cùng phần mềm văn phòng, đồ họa tại nội thành TP. Buôn Ma Thuột của ${settings.brandName} xử lý trong ${service.duration}, chi phí minh bạch ${priceText}. Kỹ thuật viên kiểm tra ổ cứng và sao lưu dữ liệu theo quy trình 5 bước an toàn, cài đặt và kích hoạt phần mềm thương mại theo tài khoản/giấy phép hợp lệ của khách hàng, hỗ trợ kỹ thuật từ xa trong 1 tuần (không áp dụng bảo hành). Liên hệ ${settings.hotline}.`,
      faqs: [
        {
          id: "cw-1",
          question: "Cài lại Windows tại MQTech được sao lưu dữ liệu như thế nào?",
          answer: "Kỹ thuật viên thực hiện quy trình 5 bước rõ ràng: kiểm tra sức khỏe ổ cứng, xác nhận thư mục cần giữ cùng khách (Desktop, Documents, Downloads, ổ D/E...), sao lưu sang vùng/thiết bị độc lập, kiểm tra mở lại tệp sau sao lưu và chỉ format phân vùng hệ điều hành (ổ C) khi bạn đã hiểu phạm vi dữ liệu ảnh hưởng và đồng ý.",
        },
        {
          id: "cw-2",
          question: "Gói cài Windows tại nhà BMT hỗ trợ cài đặt những phần mềm nào?",
          answer: "Gói tiêu chuẩn bao gồm bộ cài Windows sạch chuẩn hãng, driver thiết bị (Wi-Fi, âm thanh, đồ họa), bộ gõ Unikey, trình duyệt và phần mềm đọc PDF/giải nén miễn phí. Với các phần mềm yêu cầu giấy phép thương mại (Microsoft Office, Adobe, AutoCAD...), khách hàng cần có tài khoản hoặc giấy phép sử dụng hợp lệ — kỹ thuật viên hỗ trợ cài đặt và kích hoạt theo quyền sử dụng của khách.",
        },
        {
          id: "cw-3",
          question: "Hiện nay nên cài Windows 11 hay Windows 10?",
          answer: "Windows 10 Home/Pro đã kết thúc hỗ trợ tiêu chuẩn từ ngày 14/10/2025 (không còn nhận các bản vá bảo mật thông thường). Do đó MQTech ưu tiên tư vấn Windows 11 cho máy đáp ứng cấu hình tương thích; chỉ cài Windows 10 khi máy không tương thích phần cứng hoặc khách có yêu cầu phần mềm đặc thù, đồng thời giải thích rõ giới hạn bảo mật.",
        },
        {
          id: "cw-4",
          question: "Cài Windows và phần mềm chuyên ngành mất bao lâu, chính sách hỗ trợ ra sao?",
          answer: `Thời gian cài Windows và phần mềm cơ bản khoảng ${service.duration} (nếu cài thêm phần mềm đồ họa, kỹ thuật nặng khoảng 60 - 90 phút). Dịch vụ cài Windows không áp dụng bảo hành nhưng MQTech hỗ trợ kỹ thuật từ xa miễn phí trong 1 tuần nếu phát sinh lỗi cài đặt.`,
        },
      ],
    };
  }

  if (s === "sua-laptop-windows") {
    return {
      directAnswer: `${settings.brandName} chuyên sửa chữa Laptop Windows (Dell, HP, Asus, Acer, Lenovo, MSI) tại TP. Buôn Ma Thuột với thời gian xử lý ${service.duration}, chi phí tham khảo ${priceText} và bảo hành ${service.warranty}. Khách hàng được kiểm tra lỗi miễn phí, ký tên lên linh kiện nếu cần giữ máy và quan sát trực tiếp quy trình thay thế minh bạch. Hotline: ${settings.hotline}.`,
      faqs: [
        {
          id: "sl-1",
          question: "Laptop bật nguồn sáng đèn nhưng không lên màn hình có sửa lấy liền được không?",
          answer: "Tùy nguyên nhân cụ thể: nếu do lỏng RAM, lỗi cáp màn hình hoặc hư màn hình thì có thể xử lý lấy liền trong 30 - 60 phút. Nếu lỗi nguồn trên mainboard hoặc chip GPU, kỹ thuật viên sẽ đo đạc miễn phí, báo giá rõ ràng và hẹn thời gian trả máy chính xác.",
        },
        {
          id: "sl-2",
          question: "Thay pin, bàn phím hoặc màn hình laptop có được kiểm tra linh kiện trước khi lắp không?",
          answer: "Có. MQTech cho khách hàng kiểm tra trực tiếp tem mác, thông số và độ tương thích của pin, bàn phím hoặc màn hình mới trước khi thay. Khách hàng có thể ngồi xem trực tiếp toàn bộ quá trình tháo lắp.",
        },
        {
          id: "sl-3",
          question: "Nếu phải giữ lại laptop để sửa phần cứng mainboard thì MQTech đảm bảo linh kiện thế nào?",
          answer: "Với các ca sửa mainboard cần thời gian đo đạc chuyên sâu, khách hàng được ký tên xác nhận lên từng linh kiện quan trọng (RAM, SSD, pin, màn hình) và nhận phiếu biên nhận ghi rõ tình trạng máy cùng thời hạn bảo hành.",
        },
        {
          id: "sl-4",
          question: "Chế độ bảo hành sau khi sửa laptop tại MQTech BMT ra sao?",
          answer: `Mọi hạng mục sửa chữa và linh kiện thay thế đều có tem và phiếu bảo hành rõ ràng (${service.warranty} tùy hạng mục). Khi phát sinh lỗi trong thời hạn bảo hành, MQTech hỗ trợ kiểm tra và xử lý ưu tiên không thu thêm phí.`,
        },
      ],
    };
  }

  if (s === "nang-cap-ram-ssd-linh-kien") {
    return {
      directAnswer: `Dịch vụ nâng cấp SSD NVMe/SATA và RAM DDR4/DDR5 chính hãng tại TP. Buôn Ma Thuột của ${settings.brandName} giúp cải thiện rõ rệt tốc độ khởi động và phản hồi ứng dụng, xử lý lấy liền trong ${service.duration}. Giá linh kiện tham khảo cập nhật theo hãng và dung lượng (chưa bao gồm công lắp đặt), hỗ trợ kiểm tra tương thích khe cắm, sao lưu dữ liệu theo quy trình an toàn, bảo hành chính hãng ${service.warranty}. Hotline: ${settings.hotline}.`,
      faqs: [
        {
          id: "nc-1",
          question: "Máy tính chạy chậm 100% Disk nên nâng cấp SSD hay nâng cấp RAM trước?",
          answer: "Nếu máy đang dùng ổ cứng cơ HDD, nâng cấp lên ổ SSD thường mang lại cải thiện tốc độ khởi động và giảm nghẽn 100% Disk rõ rệt nhất. Sau đó, nâng cấp RAM lên 8GB hoặc 16GB giúp mở nhiều tab trình duyệt và phần mềm cùng lúc ổn định hơn — kỹ thuật viên sẽ kiểm tra tình trạng máy thực tế trước khi tư vấn.",
        },
        {
          id: "nc-2",
          question: "Nâng cấp SSD mới có giữ lại được Windows và dữ liệu từ ổ cứng cũ không?",
          answer: "Nếu ổ cứng cũ còn đủ ổn định (không lỗi nặng/bad sector nghiêm trọng), kỹ thuật viên hỗ trợ kiểm tra sức khỏe ổ, sao lưu hoặc chuyển hệ điều hành và dữ liệu sang ổ SSD mới theo quy trình 5 bước an toàn, kiểm tra mở lại tệp sau khi sao chép.",
        },
        {
          id: "nc-3",
          question: "Làm sao biết laptop của tôi còn khe trống để gắn thêm RAM hay SSD NVMe?",
          answer: `Bạn chỉ cần gửi model máy qua Zalo ${settings.hotline} hoặc mang máy đến ${settings.address}, kỹ thuật viên sẽ tra cứu và kiểm tra thực tế miễn phí tại cửa hàng số khe RAM, chuẩn bus hỗ trợ và khe M.2 NVMe trước khi báo giá chi tiết.`,
        },
        {
          id: "nc-4",
          question: "Linh kiện RAM và SSD tại MQTech là hàng mới chính hãng và bảo hành bao lâu?",
          answer: `MQTech sử dụng RAM và SSD chính hãng (Kingston, Crucial, Samsung, Lexar, WD...) nguyên seal, có tem nhà phân phối và bảo hành chính hãng ${service.warranty}.`,
        },
      ],
    };
  }

  if (s === "ve-sinh-tra-keo-tan-nhiet") {
    return {
      directAnswer: `Dịch vụ vệ sinh laptop, PC và tra keo tản nhiệt hiệu năng cao tại TP. Buôn Ma Thuột của ${settings.brandName} thực hiện trực tiếp trong ${service.duration} với chi phí tham khảo ${priceText}. Làm sạch bụi bẩn quạt tản nhiệt, khe gió, thay keo dẫn nhiệt cao và đo kiểm nhiệt độ trước – sau trực tiếp để bạn đối chiếu; hỗ trợ kỹ thuật trong 1 tuần (không áp dụng bảo hành). Hotline: ${settings.hotline}.`,
      faqs: [
        {
          id: "vs-1",
          question: "Khi nào nên vệ sinh laptop và tra keo tản nhiệt?",
          answer: "Không có một mốc thời gian cố định áp cho mọi laptop — tình trạng keo phụ thuộc vào thiết kế tản nhiệt, cường độ tải và môi trường sử dụng. Bạn nên kiểm tra vệ sinh khi máy nóng bất thường, quạt quay lớn kéo dài, hiệu năng giảm do quá nhiệt hoặc nhiệt độ cao liên tục khi tải nặng.",
        },
        {
          id: "vs-2",
          question: "Vệ sinh laptop tại MQTech mất bao lâu và có được ngồi xem trực tiếp không?",
          answer: `Quy trình tháo máy, làm sạch bụi quạt, khe tản nhiệt và tra keo mới mất khoảng ${service.duration}. Khách hàng có thể ngồi quan sát trực tiếp tại quầy kỹ thuật hoặc đặt lịch kỹ thuật viên đến làm tận nhà trong nội thành BMT.`,
        },
        {
          id: "vs-3",
          question: "MQTech sử dụng loại keo tản nhiệt nào khi bảo dưỡng máy?",
          answer: "MQTech sử dụng keo tản nhiệt hiệu năng cao (chuẩn Arctic MX-4 / MX-6 hoặc Thermal Grizzly cho dòng gaming/workstation tùy gói dịch vụ), không dùng keo silicon trắng kém dẫn nhiệt.",
        },
        {
          id: "vs-4",
          question: "Vệ sinh máy có giúp giảm tình trạng laptop bị tụt FPS và quạt kêu ồn không?",
          answer: "Nếu nguyên nhân đến từ khe tản nhiệt bít bụi hoặc keo cũ xuống cấp gây hạ xung (thermal throttling), việc làm sạch quạt, khe gió và thay keo mới giúp cải thiện khả năng thoát nhiệt và độ ổn định. Kỹ thuật viên sẽ đo kiểm nhiệt độ trước và sau khi xử lý để bạn tự đánh giá hiệu quả thực tế.",
        },
      ],
    };
  }

  return {
    directAnswer: `${service.title} tại ${settings.brandName} (TP. Buôn Ma Thuột, Đắk Lắk) được thực hiện bởi kỹ thuật viên trực tiếp trong ${service.duration}, mức giá công khai ${priceText}, bảo hành ${service.warranty}. Miễn phí kiểm tra ban đầu, báo giá trước khi làm và hỗ trợ tận nơi hoặc tại ${settings.address} (${hours}). Hotline/Zalo: ${settings.hotline}.`,
    faqs: [
      {
        id: "gen-1",
        question: `Dịch vụ ${service.title} tại MQTech BMT mất bao lâu và giá bao nhiêu?`,
        answer: `Thời gian xử lý trung bình là ${service.duration} với chi phí tham khảo ${priceText}. Kỹ thuật viên luôn kiểm tra miễn phí và báo giá trọn gói trước khi tiến hành để khách hàng hoàn toàn chủ động.`,
      },
      {
        id: "gen-2",
        question: "MQTech có hỗ trợ kiểm tra tận nơi ở Buôn Ma Thuột không?",
        answer: `Có. Đội ngũ MQTech phục vụ cả tại cửa hàng (${settings.address}) và tận nơi nội thành TP. Buôn Ma Thuột trong khung giờ ${hours}.`,
      },
      {
        id: "gen-3",
        question: "Chính sách bảo hành của dịch vụ này như thế nào?",
        answer: `Dịch vụ được bảo hành rõ ràng (${service.warranty}) kèm biên nhận hoặc tem bảo hành. Mọi vấn đề phát sinh trong thời hạn bảo hành đều được kiểm tra và hỗ trợ nhanh chóng.`,
      },
      {
        id: "gen-4",
        question: "Đặt lịch online qua website có ưu đãi gì không?",
        answer: `Khách hàng đặt lịch trực tuyến qua website hoặc Zalo ${settings.hotline} được ưu tiên xếp kỹ thuật viên sớm nhất và giảm ngay ${settings.bookingDiscount} trên hóa đơn dịch vụ.`,
      },
    ],
  };
}

interface ServiceSeoOverride {
  title: string;
  description: string;
  h1: string;
}

const SERVICE_SEO_OVERRIDES: Record<string, ServiceSeoOverride> = {
  "sua-may-tinh-tai-nha-bmt": {
    title: "Sửa Máy Tính Tận Nơi Buôn Ma Thuột: Mạng, Win",
    description:
      "Sửa máy tính tận nơi nội thành Buôn Ma Thuột: xử lý lỗi mạng LAN, máy in, nguồn PC, cài Win. Báo giá trước, miễn phí kiểm tra khi sửa. Gọi 0987 482 573.",
    h1: "Sửa Máy Tính Tận Nơi Tại Buôn Ma Thuột — Cài Win, Mạng & Phần Cứng",
  },
  "sua-laptop-windows": {
    title: "Sửa Laptop BMT — Lấy Liền, Bảo Hành Rõ Ràng",
    description:
      "Sửa laptop BMT (Buôn Ma Thuột): Dell, HP, Asus, Lenovo, Acer. Thay pin, màn hình, bàn phím, bản lề, lỗi nguồn. Miễn phí kiểm tra tại tiệm. Gọi 0987 482 573.",
    h1: "Sửa Laptop BMT (Buôn Ma Thuột) — Laptop Windows Lấy Liền, Minh Bạch",
  },
  "cai-win-10-11-phan-mem-tai-nha-bmt": {
    title: "Cài Win Tại Nhà Buôn Ma Thuột — Win 11 Sạch",
    description:
      "Cài Win tại nhà Buôn Ma Thuột: Windows 11 sạch, đủ driver, sao lưu dữ liệu theo quy trình 5 bước, phần mềm theo giấy phép hợp lệ. Gọi 0987 482 573.",
    h1: "Cài Win Tại Nhà Buôn Ma Thuột — Windows 11 Sạch & Phần Mềm Theo Giấy Phép",
  },
  "sua-macbook-chuyen-nghiep": {
    title: "Sửa MacBook Air, Pro Tại Buôn Ma Thuột",
    description:
      "Sửa MacBook Intel & M1/M2/M3 tại Buôn Ma Thuột: thay pin bảo hành 3–6 tháng, thay màn hình Retina, sửa nguồn, cứu máy vào nước. Miễn phí kiểm tra tại tiệm.",
    h1: "Sửa MacBook Air & Pro Chuyên Nghiệp Tại Buôn Ma Thuột",
  },
  "sua-pc-va-build-may-bo": {
    title: "Sửa PC & Lắp Ráp Máy Tính Bộ Buôn Ma Thuột",
    description:
      "Sửa máy tính bàn PC lỗi nguồn, mainboard, VGA và build PC văn phòng, đồ họa, gaming theo ngân sách tại Buôn Ma Thuột. Bảo hành rõ ràng theo từng linh kiện.",
    h1: "Sửa PC & Build Máy Tính Bộ Theo Yêu Cầu Tại BMT",
  },
  "ve-sinh-tra-keo-tan-nhiet": {
    title: "Vệ Sinh Laptop & Tra Keo Tản Nhiệt Tại BMT",
    description:
      "Vệ sinh laptop, PC và tra keo tản nhiệt MX-6 / Thermal Grizzly lấy liền tại Buôn Ma Thuột. Làm sạch bụi quạt, đo nhiệt độ trước sau trực tiếp. Gọi 0987 482 573.",
    h1: "Vệ Sinh Laptop & Tra Keo Tản Nhiệt Chuẩn Lab Tại BMT",
  },
  "nang-cap-ram-ssd-linh-kien": {
    title: "Nâng Cấp SSD NVMe & RAM Laptop, PC Tại BMT",
    description:
      "Nâng cấp ổ cứng SSD NVMe/SATA và RAM chính hãng cho laptop, PC tại Buôn Ma Thuột. Kiểm tra khe cắm, sao lưu dữ liệu an toàn, linh kiện bảo hành 36 tháng.",
    h1: "Nâng Cấp SSD & RAM Laptop, PC Chính Hãng Tại Buôn Ma Thuột",
  },
  "bao-tri-it-cong-ty-phong-may": {
    title: "Bảo Trì IT Văn Phòng & Phòng Máy Tại BMT",
    description:
      "Dịch vụ bảo trì máy tính, mạng LAN, máy in định kỳ cho công ty, văn phòng, phòng net tại Buôn Ma Thuột & Đắk Lắk. Hỗ trợ từ xa và tận nơi nhanh chóng.",
    h1: "Bảo Trì Hệ Thống IT Công Ty & Phòng Máy Tại Buôn Ma Thuột",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
  ]);
  if (!service) return { title: "Không tìm thấy dịch vụ" };

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/dich-vu/${service.slug}`;
  const seoOverride = SERVICE_SEO_OVERRIDES[service.slug];
  const pageTitle = seoOverride?.title || service.title;
  const fullSocialTitle = `${pageTitle} | MQTech BMT`;
  const metaDescription =
    seoOverride?.description ||
    service.shortDesc?.trim() ||
    service.description?.trim().slice(0, 158) ||
    `Dịch vụ ${service.title} uy tín tại ${settings.brandName} Buôn Ma Thuột. Kiểm tra miễn phí, báo giá minh bạch, bảo hành ${service.warranty}.`;

  return {
    title: pageTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "MQTech - Sửa Máy Tính Tại Nhà BMT",
      url: canonicalUrl,
      title: fullSocialTitle,
      description: metaDescription,
      ...(service.imageUrl
        ? { images: [{ url: service.imageUrl, alt: service.title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description: metaDescription,
      ...(service.imageUrl ? { images: [service.imageUrl] } : {}),
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings, allServices, allPosts] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
    getPublishedServices(),
    getPublishedPosts(),
  ]);

  if (!service) notFound();

  let symptoms: string[] = [];
  let priceRows: Array<{ item: string; price: string }> = [];
  try {
    const parsed = JSON.parse(service.symptomsJson);
    if (Array.isArray(parsed)) symptoms = parsed;
  } catch {
    symptoms = [];
  }
  try {
    const parsed = JSON.parse(service.servicePricesJson);
    if (Array.isArray(parsed)) priceRows = parsed;
  } catch {
    priceRows = [];
  }

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/dich-vu/${service.slug}`;

  const relatedServices = allServices
    .filter((s) => s.id !== service.id)
    .slice(0, 3);
  const relatedPosts = getRelatedPostsForService(service, allPosts, 3);
  const promoBanner = getServicePromoBanner(service.slug, service.category);
  const aeo = getServiceAeoContent(service, settings);

  const serviceJsonLd = buildServiceGraphJsonLd({
    title: service.title,
    description:
      service.shortDesc?.trim() ||
      service.description?.trim().slice(0, 158) ||
      service.title,
    canonicalUrl,
    brandName: settings.brandName,
    hotline: settings.hotline,
    address: settings.address,
    baseUrl,
    faqs: aeo.faqs,
  });

  return (
    <div className="bg-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(serviceJsonLd),
        }}
      />

      <section className="border-b border-line bg-surface-subtle py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Dịch vụ", href: "/dich-vu" },
              { label: service.title },
            ]}
          />

          <div className="grid items-center gap-10 lg:grid-cols-12 mt-2">
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-brand-light px-3.5 py-1 text-xs font-semibold text-brand">
                  {getCategoryLabel(service.category)}
                </span>
                <span className="rounded-full bg-navy px-3.5 py-1 font-mono text-xs font-semibold text-brand-glow">
                  {settings.showExactPrices
                    ? service.priceFrom
                    : "Báo giá sau kiểm tra miễn phí"}
                </span>
              </div>

              <h1 className="font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-5xl break-words">
                {SERVICE_SEO_OVERRIDES[service.slug]?.h1 || service.title}
              </h1>

              <p className="max-w-[68ch] text-base leading-relaxed text-ink-muted sm:text-lg break-words">
                {service.description}
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <Clock className="h-4 w-4 text-brand" aria-hidden="true" />
                    <span>Thời gian xử lý</span>
                  </div>
                  <p className="mt-1 font-heading text-base font-bold text-navy">
                    {service.duration}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <ShieldCheck
                      className="h-4 w-4 text-brand"
                      aria-hidden="true"
                    />
                    <span>Bảo hành</span>
                  </div>
                  <p className="mt-1 font-heading text-base font-bold text-navy">
                    {service.warranty}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <Sparkles
                      className="h-4 w-4 text-brand"
                      aria-hidden="true"
                    />
                    <span>Chẩn đoán</span>
                  </div>
                  <p className="mt-1 font-heading text-base font-bold text-navy">
                    Miễn phí
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/dat-lich?dich_vu=${encodeURIComponent(service.title)}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-ink-inverse shadow-brand-glow hover:bg-brand-hover"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Đặt lịch dịch vụ này</span>
                </Link>
                <a
                  href={`tel:${settings.hotlineRaw}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-surface px-6 py-3 font-mono text-sm font-semibold text-navy tabular-nums hover:bg-navy hover:text-ink-inverse"
                >
                  <Phone className="h-4 w-4 text-brand" aria-hidden="true" />
                  <span>{settings.hotline}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface-muted shadow-card-hover">
                <ResponsiveImage
                  src={service.imageUrl}
                  alt={service.title}
                  width={800}
                  height={600}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  priority
                  className="h-[320px] w-full object-cover sm:h-[380px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <Link
            href={`/dat-lich?dich_vu=${encodeURIComponent(service.title)}`}
            aria-label={`Đặt lịch ngay: ${service.title}`}
            className="group block overflow-hidden rounded-2xl border border-line bg-navy shadow-card transition-all hover:shadow-card-hover hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 aspect-[8/3]"
          >
            <ResponsiveImage
              src={promoBanner.src}
              alt={promoBanner.alt}
              width={1920}
              height={720}
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
            />
          </Link>

          <aside
            aria-label="Tóm tắt dịch vụ nhanh"
            className="rounded-2xl border border-line border-l-4 border-l-brand bg-surface-subtle p-6 sm:p-7"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand mb-2">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tóm tắt dịch vụ nhanh</span>
            </div>
            <p className="text-sm leading-relaxed text-ink-body sm:text-base max-w-[78ch] break-words">
              {aeo.directAnswer}
            </p>
          </aside>

          <div className="grid gap-10 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface-subtle p-6 sm:p-8">
              <h2 className="font-heading text-2xl font-bold text-navy mb-5">
                Dấu hiệu máy cần xử lý ngay
              </h2>
              {symptoms.length === 0 ? (
                <p className="text-sm leading-relaxed text-ink-muted">
                  Máy có biểu hiện hoạt động bất thường, nóng máy, chậm lag hoặc
                  không lên nguồn — hãy liên hệ kỹ thuật viên MQTech BMT để kiểm
                  tra miễn phí chính xác nguyên nhân.
                </p>
              ) : (
                <ul className="space-y-3.5">
                  {symptoms.map((sym) => (
                    <li
                      key={sym}
                      className="flex items-start gap-3 text-sm text-ink-body sm:text-base break-words"
                    >
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-brand mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{sym}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-card">
              <h2 className="font-heading text-2xl font-bold text-navy mb-5">
                Chi phí dự kiến công khai
              </h2>
              {priceRows.length === 0 ? (
                <div className="py-2 text-sm text-ink-muted space-y-2">
                  <p>
                    Giá khởi điểm:{" "}
                    <strong className="font-mono text-brand">
                      {settings.showExactPrices
                        ? service.priceFrom
                        : "Báo giá sau kiểm tra miễn phí"}
                    </strong>
                  </p>
                  <p>
                    Xem thêm chi tiết tại{" "}
                    <Link
                      href="/bang-gia"
                      className="font-semibold text-brand hover:underline"
                    >
                      Bảng giá niêm yết đầy đủ
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line-subtle">
                  {priceRows.map((row) => (
                    <div
                      key={row.item}
                      className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <span className="text-sm font-medium text-ink-body break-words">
                        {row.item}
                      </span>
                      <span className="font-mono text-sm font-bold text-brand shrink-0 tabular-nums">
                        {settings.showExactPrices
                          ? row.price
                          : "Báo giá sau kiểm tra"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {service.slug === "sua-laptop-windows" && (
                <div className="mt-5 rounded-xl border border-line bg-surface-subtle p-4 text-xs leading-relaxed text-ink-body space-y-1.5">
                  <p className="font-semibold text-navy">
                    Tham khảo bảng giá chi tiết theo dòng máy:
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <Link
                      href="/bai-viet/thay-pin-laptop-buon-ma-thuot"
                      className="font-semibold text-brand hover:underline"
                    >
                      Bảng giá thay pin laptop (từ 400.000đ) →
                    </Link>
                    <Link
                      href="/bai-viet/thay-man-hinh-laptop-buon-ma-thuot"
                      className="font-semibold text-brand hover:underline"
                    >
                      Bảng giá thay màn hình laptop →
                    </Link>
                  </div>
                </div>
              )}
              <p className="mt-6 rounded-xl bg-brand-light px-4 py-3 text-xs text-ink-body">
                Đặt lịch online qua website được ưu đãi giảm ngay{" "}
                <strong className="font-mono text-brand">
                  {settings.bookingDiscount}
                </strong>{" "}
                trên hóa đơn sửa chữa.
              </p>
            </div>
          </div>

          {aeo.faqs.length > 0 && (
            <div className="border-t border-line pt-14">
              <div className="max-w-3xl mb-8">
                <h2 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
                  Câu hỏi thường gặp về {service.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                  Giải đáp nhanh chi phí, thời gian xử lý và quy trình bảo hành
                  tại TP. Buôn Ma Thuột.
                </p>
              </div>
              <FaqAccordion items={aeo.faqs} />
            </div>
          )}

          {relatedPosts.length > 0 && (
            <div className="border-t border-line pt-14">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h2 className="font-heading text-2xl font-bold text-navy">
                  Kiến thức &amp; Hướng dẫn liên quan
                </h2>
                <Link
                  href="/bai-viet"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/bai-viet/${post.slug}`}
                    className="group flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-card transition-all hover:-translate-y-1 hover:border-brand/40"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex rounded-full bg-brand-light px-2.5 py-0.5 font-semibold text-brand">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-ink-muted tabular-nums">
                          <Clock
                            className="h-3.5 w-3.5 text-brand"
                            aria-hidden="true"
                          />
                          <span>{post.readTimeMinutes} phút đọc</span>
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold text-navy group-hover:text-brand transition-colors break-words">
                        {post.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-2 break-words">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                      Đọc hướng dẫn{" "}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedServices.length > 0 && (
            <div className="border-t border-line pt-14">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h2 className="font-heading text-2xl font-bold text-navy">
                  Các dịch vụ liên quan khác
                </h2>
                <Link
                  href="/dich-vu"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/dich-vu/${rel.slug}`}
                    className="group flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-card transition-all hover:-translate-y-1 hover:border-brand/40"
                  >
                    <div className="space-y-2">
                      <span className="inline-flex rounded-full bg-brand-light px-2.5 py-1 font-mono text-xs font-semibold text-brand">
                        {settings.showExactPrices
                          ? rel.priceFrom
                          : "Kiểm tra báo giá"}
                      </span>
                      <h3 className="font-heading text-lg font-bold text-navy group-hover:text-brand transition-colors break-words">
                        {rel.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-2 break-words">
                        {rel.shortDesc}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                      Xem chi tiết{" "}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
