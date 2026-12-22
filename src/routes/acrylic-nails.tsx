import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("acrylic-nails"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/acrylic-nails")({
  head: () => serviceHead("acrylic-nails"),
  component: () => <ServicePage slug="acrylic-nails" />,
});
