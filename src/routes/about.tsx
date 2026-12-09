import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/components/coffee-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About la petite.elli | Vancouver Boutique Coffee & Lifestyle Brand",
      description:
        "The story behind la petite.elli, a Vancouver boutique lifestyle brand since 2009, bringing small-batch coffee, art and intentional everyday rituals together.",
      path: "/about",
    }),
  component: About,
});

function About() {
  return <AboutPage />;
}
