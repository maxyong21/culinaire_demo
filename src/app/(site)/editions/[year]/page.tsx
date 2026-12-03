import { seedDb } from "@/lib/demo/static";
import { EditionView } from "./view";

export function generateStaticParams() {
  return seedDb.editions.filter((e) => e.status === "ARCHIVED").map((e) => ({ year: String(e.year) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return { title: `CM${year} Results & Gallery` };
}

export default async function EditionArchive({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return <EditionView year={Number(year)} />;
}
