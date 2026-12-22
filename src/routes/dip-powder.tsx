import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, serviceHead } from "@/components/ServicePage";

// Content: src/lib/service-pages.ts ("dip-powder"). Layout: src/components/ServicePage.tsx.
export const Route = createFileRoute("/dip-powder")({
  head: () => serviceHead("dip-powder"),
  component: () => <ServicePage slug="dip-powder" />,
});
