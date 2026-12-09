import { coffees } from "@/data/coffees";

export const SITE_URL = "https://lapetiteelli.com";
export const SITE_NAME = "la petite.elli";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const PRICE_CAD = "28.99";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "product" | "article";
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

/** Build the route head() object: title, description, canonical, Open Graph, Twitter, JSON-LD. */
export function pageHead({ title, description, path, image = OG_IMAGE, type = "website", jsonLd }: PageSeo) {
  const url = `${SITE_URL}${path === "/" ? "/" : path.replace(/\/$/, "") + "/"}`;
  const scripts = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((data) => ({
        type: "application/ld+json",
        children: JSON.stringify(data),
      }))
    : [];

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:locale", content: "en_CA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts,
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "La Petite Elli Boutique",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/la-petite-elli-logo.svg`,
  email: "hello@lapetiteelli.com",
  foundingDate: "2009",
  areaServed: "CA",
  address: { "@type": "PostalAddress", addressLocality: "Vancouver", addressRegion: "BC", addressCountry: "CA" },
  sameAs: ["https://instagram.com/lapetiteelli"],
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-CA",
};

export function coffeeBySlug(slug: string) {
  return coffees.find((c) => c.slug === slug);
}

export function productJsonLd(slug: string, imageUrl?: string) {
  const coffee = coffeeBySlug(slug);
  if (!coffee) return undefined;
  const url = `${SITE_URL}/collection/${coffee.slug}/`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: `${coffee.nameEn} ${coffee.type} Coffee Beans (${coffee.weight})`,
      alternateName: coffee.nameZh,
      description: `${coffee.flavorProfile} ${coffee.aroma}`,
      image: imageUrl ? [imageUrl] : [OG_IMAGE],
      sku: `LPE-${coffee.slug.toUpperCase()}`,
      brand: { "@type": "Brand", name: SITE_NAME },
      category: "Coffee Beans",
      countryOfOrigin: coffee.origin,
      weight: { "@type": "QuantitativeValue", value: parseInt(coffee.weight, 10), unitCode: "GRM" },
      offers: {
        "@type": "Offer",
        url,
        price: PRICE_CAD,
        priceCurrency: "CAD",
        availability: "https://schema.org/InStock",
        seller: { "@id": `${SITE_URL}/#organization` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/collection/` },
        { "@type": "ListItem", position: 3, name: coffee.nameEn, item: url },
      ],
    },
  ];
}
