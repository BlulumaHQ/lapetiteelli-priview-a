import { createFileRoute } from "@tanstack/react-router";

import { OrderPage } from "@/components/coffee-site";

export const Route = createFileRoute("/order")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, follow" }] }),
  component: Order,
});

function Order() {
  return <OrderPage />;
}
