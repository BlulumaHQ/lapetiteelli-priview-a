import { createFileRoute } from "@tanstack/react-router";

import { WellnessPage } from "@/components/coffee-site";

export const Route = createFileRoute("/wellness")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, follow" }] }),
  component: Wellness,
});

function Wellness() {
  return <WellnessPage />;
}
