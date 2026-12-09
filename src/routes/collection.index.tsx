import { createFileRoute } from "@tanstack/react-router";

import { CollectionPage } from "@/components/coffee-site";
import { coffees } from "@/data/coffees";
import { SITE_URL, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/collection/")({
  head: () =>
    pageHead({
      title: "Shop Coffee Beans | 8 Small-Batch Flavors | la petite.elli",
      description:
        "Shop all eight la petite.elli coffees: bright morning blends, balanced afternoon cups and deep evening roasts. Specialty coffee beans, 340g, $28.99 CAD each.",
      path: "/collection",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "la petite.elli coffee collection",
        itemListElement: coffees.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.nameEn,
          url: `${SITE_URL}/collection/${c.slug}/`,
        })),
      },
    }),
  component: Collection,
});

function Collection() {
  return <CollectionPage />;
}
