import type { Metadata } from "next";
import { ChroniclesClient } from "@/features/alchemist/chronicles/components/ChroniclesClient";

export const metadata: Metadata = {
  title: "Chronicles",
  description:
    "The Alchemist's journey through the four stages of transmutation: Nigredo, Albedo, Citrinitas, and Rubedo.",
};

export default function ChroniclesPage() {
  return <ChroniclesClient />;
}
