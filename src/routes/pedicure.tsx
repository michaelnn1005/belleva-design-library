import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("pedicure"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/pedicure")({
  head: () => serviceHead("pedicure"),
  component: () => <ServicePage slug="pedicure" />,
});
