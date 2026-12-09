import { createFileRoute } from "@tanstack/react-router";

import { ShopPage } from "@/components/coffee-site";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, follow" }] }),
  component: Shop,
});

function Shop() {
  return <ShopPage />;
}