import { Catalogue } from "@/components/shop/Catalogue";
import { seedActive, seedDb } from "@/lib/demo/static";

export function generateStaticParams() {
  const e = seedActive();
  return seedDb.categories.filter((c) => c.editionId === e.id).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = seedDb.categories.find((x) => x.slug === category);
  return { title: c ? `${c.nameEn} Classes` : "Competition" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <Catalogue categorySlug={category} />;
}
