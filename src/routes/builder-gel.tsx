import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("builder-gel"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/builder-gel")({
  head: () => serviceHead("builder-gel"),
  component: () => <ServicePage slug="builder-gel" />,
});
