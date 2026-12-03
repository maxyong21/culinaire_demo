import { seedActive, seedDb } from "@/lib/demo/static";
import { ClassView } from "./view";

export function generateStaticParams() {
  const e = seedActive();
  return seedDb.classes.filter((c) => c.editionId === e.id).map((c) => ({ code: c.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return { title: `Class ${code}` };
}

export default async function ClassPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <ClassView code={code} />;
}
