import type {
  Article,
  ComputerStore,
  FAQPage,
  Graph,
  LocalBusiness,
  Service,
  Thing,
  WebApplication,
  WithContext,
} from "schema-dts";
import { MQTECH_GBP_MAPS_URL } from "@/lib/google-business";

export function serializeJsonLd(data: WithContext<Thing> | Graph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildArticleJsonLd(input: {
  canonicalUrl: string;
  title: string;
  description: string;
  images: string[];
  publishedAt: Date | string;
  updatedAt: Date | string;
  authorName: string;
  brandName: string;
  baseUrl: string;
  articleSection?: string;
}): WithContext<Article> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    inLanguage: "vi-VN",
    ...(input.articleSection ? { articleSection: input.articleSection } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.canonicalUrl,
    },
    url: input.canonicalUrl,
    headline: input.title,
    description: input.description,
    image: input.images,
    datePublished: new Date(input.publishedAt).toISOString(),
    dateModified: new Date(input.updatedAt).toISOString(),
    author: {
      "@type": "Person",
      name: input.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: input.brandName,
      logo: {
        "@type": "ImageObject",
        url: `${input.baseUrl}/icon-512.png`,
      },
    },
  };
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "vi-VN",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildServiceGraphJsonLd(input: {
  title: string;
  description: string;
  canonicalUrl: string;
  brandName: string;
  hotline: string;
  address: string;
  baseUrl: string;
  faqs: Array<{ question: string; answer: string }>;
}): Graph {
  const provider: LocalBusiness = {
    "@type": "LocalBusiness",
    "@id": `${input.baseUrl}/#localbusiness`,
    name: input.brandName,
    telephone: input.hotline,
    address: input.address,
    url: input.baseUrl,
    hasMap: MQTECH_GBP_MAPS_URL,
  };

  const serviceNode: Service = {
    "@type": "Service",
    name: input.title,
    description: input.description,
    url: input.canonicalUrl,
    serviceType: input.title,
    areaServed: {
      "@type": "City",
      name: "Buôn Ma Thuột, Đắk Lắk",
    },
    provider,
  };

  const faqNode: FAQPage = {
    "@type": "FAQPage",
    inLanguage: "vi-VN",
    mainEntity: input.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [serviceNode, faqNode],
  };
}

export function buildWebAppGraphJsonLd(input: {
  name: string;
  description: string;
  canonicalUrl: string;
  featureList: string[];
  brandName: string;
  hotline: string;
  address: string;
  baseUrl: string;
  faqs: Array<{ question: string; answer: string }>;
}): Graph {
  const provider: ComputerStore = {
    "@type": "ComputerStore",
    "@id": `${input.baseUrl}/#localbusiness`,
    name: input.brandName,
    telephone: input.hotline,
    address: input.address,
    url: input.baseUrl,
    hasMap: MQTECH_GBP_MAPS_URL,
  };

  const webAppNode: WebApplication = {
    "@type": "WebApplication",
    name: input.name,
    url: input.canonicalUrl,
    inLanguage: "vi-VN",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Windows, macOS, Linux, Android, iOS",
    browserRequirements: "Requires JavaScript and an HTML5-compatible browser.",
    description: input.description,
    featureList: input.featureList,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "VND",
    },
    provider,
  };

  const faqNode: FAQPage = {
    "@type": "FAQPage",
    inLanguage: "vi-VN",
    mainEntity: input.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [webAppNode, faqNode],
  };
}
