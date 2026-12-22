import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("gel-x"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/gel-x")({
  head: () => serviceHead("gel-x"),
  component: () => <ServicePage slug="gel-x" />,
});
