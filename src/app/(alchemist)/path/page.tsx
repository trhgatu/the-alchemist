import type { Metadata } from "next";
import PathPage from "@/features/alchemist/path/pages/page";

export const metadata: Metadata = {
  title: "Path",
  description: "Milestones of learning, breaking things, and forging them back into craft.",
};

export default function PathRoute() {
  return <PathPage />;
}
