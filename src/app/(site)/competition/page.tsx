import type { Metadata } from "next";
import { Catalogue } from "@/components/shop/Catalogue";

export const metadata: Metadata = { title: "Competition Classes", description: "Browse all competition categories and classes, check live slot availability and register online." };

export default async function CompetitionPage({ searchParams }: { searchParams: Promise<{ cat?: string; type?: string; avail?: string; q?: string }> }) {
  const sp = await searchParams;
  return <Catalogue sp={sp} />;
}
