import type { Metadata } from "next";
import { getPublicProjects } from "@/features/alchemist/craftings/services";
import { CraftingDetailClient } from "@/features/alchemist/craftings/components/CraftingDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublicProjects("en").map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublicProjects("en").find((p) => p.slug === slug);

  if (!project) {
    return {
      title: "Not Found",
    };
  }

  const image = project.thumbnail ?? project.images?.[0];

  return {
    title: project.name,
    description: project.description,
    openGraph: {
      title: project.name,
      description: project.description,
      ...(image ? { images: [{ url: image, alt: project.name }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description: project.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function CraftingDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <CraftingDetailClient slug={slug} />;
}
