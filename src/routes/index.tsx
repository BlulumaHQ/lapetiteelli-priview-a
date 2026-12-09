import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/components/coffee-site";
import { organizationJsonLd, pageHead, websiteJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "la petite.elli | Small-Batch Specialty Coffee Beans, Vancouver",
      description:
        "Vancouver boutique coffee brand la petite.elli. Eight small-batch specialty coffee blends and single origins, 340g bags at $28.99 CAD, roasted for slow everyday rituals.",
      path: "/",
      jsonLd: [organizationJsonLd, websiteJsonLd],
    }),
  component: Index,
});

function Index() {
  return <HomePage />;
}
