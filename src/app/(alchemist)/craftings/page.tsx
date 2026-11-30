import type { Metadata } from "next";
import CraftingsPage from "@/features/alchemist/craftings/pages/page";

export const metadata: Metadata = {
  title: "Craftings",
  description: "A curated archive of digital craft, waiting to be explored.",
};

export default function Page() {
  return <CraftingsPage />;
}
