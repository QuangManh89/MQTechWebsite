import type {
  Article,
  FAQPage,
  Graph,
  LocalBusiness,
  Service,
  Thing,
  WithContext,
} from "schema-dts";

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
}): WithContext<Article> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    inLanguage: "vi-VN",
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
    name: input.brandName,
    telephone: input.hotline,
    address: input.address,
    url: input.baseUrl,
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
