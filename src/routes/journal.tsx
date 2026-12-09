import { createFileRoute } from "@tanstack/react-router";

import { JournalPage } from "@/components/coffee-site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/journal")({
  head: () =>
    pageHead({
      title: "Journal | Coffee Rituals & Slow Living | la petite.elli",
      description:
        "Stories, brewing rituals and quiet moments from la petite.elli: how to enjoy specialty coffee from the first morning cup to the last evening pour.",
      path: "/journal",
    }),
  component: Journal,
});

function Journal() {
  return <JournalPage />;
}
