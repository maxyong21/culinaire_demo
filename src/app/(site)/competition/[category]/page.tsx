import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { Catalogue } from "@/components/shop/Catalogue";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const e = await getActiveEdition();
  const c = e ? await db.category.findFirst({ where: { editionId: e.id, slug: category } }) : null;
  return { title: c ? `${c.nameEn} Classes` : "Competition" };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ type?: string; avail?: string; q?: string }> }) {
  const [{ category }, sp] = await Promise.all([params, searchParams]);
  const e = await getActiveEdition();
  const exists = e && (await db.category.findFirst({ where: { editionId: e.id, slug: category } }));
  if (!exists) notFound();
  return <Catalogue sp={sp} categorySlug={category} />;
}
