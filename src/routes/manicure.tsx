import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("manicure"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/manicure")({
  head: () => serviceHead("manicure"),
  component: () => <ServicePage slug="manicure" />,
});
