import { createFileRoute, notFound } from "@tanstack/react-router";

import { CoffeeDetailPage, coffeeLabelImages } from "@/components/coffee-site";
import { SITE_URL, coffeeBySlug, pageHead, productJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/collection/$slug")({
  loader: ({ params }) => {
    if (!coffeeBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const coffee = coffeeBySlug(params.slug);
    if (!coffee) return { meta: [{ title: "Coffee not found | la petite.elli" }, { name: "robots", content: "noindex" }] };
    const img = coffeeLabelImages[coffee.slug];
    const image = img ? (img.startsWith("http") ? img : `${SITE_URL}${img}`) : undefined;
    return pageHead({
      title: `${coffee.nameEn} ${coffee.nameZh} | ${coffee.type} Coffee Beans | la petite.elli`,
      description: `${coffee.nameEn} (${coffee.flavorTags.join(", ").toLowerCase()}): ${coffee.flavorProfile} ${coffee.weight} bag, $28.99 CAD.`,
      path: `/collection/${coffee.slug}`,
      image,
      type: "product",
      jsonLd: productJsonLd(coffee.slug, image),
    });
  },
  component: CoffeeDetail,
});

function CoffeeDetail() {
  const { slug } = Route.useParams();
  return <CoffeeDetailPage slug={slug} />;
}
