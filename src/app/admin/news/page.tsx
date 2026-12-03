"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trash2, Pin } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { editionYear } from "@/lib/demo/queries";
import { deleteNews, saveNews } from "@/lib/demo/actions";
import { asset } from "@/lib/asset";
import { fmtDate } from "@/lib/format";
import { AdminTitle, Flash, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";

const COVERS = [2, 3, 5, 6, 11, 12, 16, 26, 27, 29];

export default function NewsAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const [msg, setMsg] = useState<string>();
  const sp = { edit: params.get("edit") ?? undefined, msg };
  const { db, adminEd: e } = useApp();
  const posts = [...db.news].sort((a, b) => (a.publishedAt ? 1 : 0) - (b.publishedAt ? 1 : 0) || String(b.publishedAt).localeCompare(String(a.publishedAt))).map((p) => ({ ...p, edition: p.editionId ? { year: editionYear(db, p.editionId) } : null }));
  const editing = sp.edit ? posts.find((p) => p.id === sp.edit) : undefined;
  const plain = (html?: string) => (html ?? "").replace(/<\/p>\s*<p>/g, "\n\n").replace(/<h3>(.*?)<\/h3>/g, "$1\n\n").replace(/<li>(.*?)<\/li>/g, "• $1\n").replace(/<[^>]+>/g, "").trim();
  return (
    <div>
      <Flash msg={sp.msg} />
      <AdminTitle title="News" sub="Publish announcements without a developer. Posts appear on the homepage and /news immediately." />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={`All posts (${posts.length})`}>
          <ul className="divide-y divide-line">
            {posts.map((p) => (
              <li key={p.id} className="flex items-start gap-3 px-4 py-3 text-sm">
                <div className="flex-1">
                  <Link href={`?edit=${p.id}`} className="font-medium hover:text-gold-deep">{p.isPinned && <Pin size={12} className="mr-1 inline text-gold" />}{p.titleEn}</Link>
                  <p className="text-xs text-stone">{p.publishedAt ? fmtDate(p.publishedAt) : "Draft"}{p.edition && ` · CM${p.edition.year}`}</p>
                </div>
                {p.publishedAt ? <Badge tone="green">Live</Badge> : <Badge tone="amber">Draft</Badge>}
                <form action={() => deleteNews(p.id)}><button className="p-1 text-stone hover:text-chilli" aria-label={`Delete ${p.titleEn}`}><Trash2 size={14} /></button></form>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={editing ? "Edit post" : "New post"} action={editing && <Link href="/admin/news" className="text-xs text-gold-deep">+ New instead</Link>}>
          <form key={editing?.id ?? "new"} action={(fd) => { const f = fdo(fd); const r = saveNews({ id: f.id, editionId: f.editionId, titleEn: f.titleEn, titleMs: f.titleMs, excerptEn: f.excerptEn, bodyEn: f.bodyEn, cover: f.cover, isPinned: f.isPinned === "on", publish: f.publish === "on" }); setMsg(r.error ?? r.message); if (r.ok) router.push("/admin/news/"); }} className="space-y-3 p-5">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <input type="hidden" name="editionId" value={editing?.editionId ?? e.id} />
            <div><label className="label" htmlFor="titleEn">Title (EN)</label><input id="titleEn" name="titleEn" required defaultValue={editing?.titleEn} className="input" /></div>
            <div><label className="label" htmlFor="titleMs">Title (BM)</label><input id="titleMs" name="titleMs" defaultValue={editing?.titleMs} className="input" /></div>
            <div><label className="label" htmlFor="excerptEn">Summary</label><input id="excerptEn" name="excerptEn" required defaultValue={editing?.excerptEn} className="input" /></div>
            <div><label className="label" htmlFor="bodyEn">Body</label><textarea id="bodyEn" name="bodyEn" rows={8} required defaultValue={plain(editing?.bodyEn)} className="input" placeholder="Separate paragraphs with a blank line" /></div>
            <fieldset>
              <legend className="label">Cover image</legend>
              <div className="grid grid-cols-5 gap-2">
                {COVERS.map((n) => {
                  const url = `/seed/p${String(n).padStart(2, "0")}.jpg`;
                  return (
                    <label key={n} className="relative cursor-pointer">
                      <input type="radio" name="cover" value={url} defaultChecked={(editing?.cover ?? "/seed/p02.jpg") === url} className="peer sr-only" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(url)} alt="" className="aspect-[4/3] w-full object-cover opacity-60 ring-gold peer-checked:opacity-100 peer-checked:ring-2" />
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="flex gap-5 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" name="publish" defaultChecked={editing ? !!editing.publishedAt : true} className="h-4 w-4 accent-ink" /> Publish now</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="isPinned" defaultChecked={editing?.isPinned} className="h-4 w-4 accent-ink" /> Pin to top</label>
            </div>
            <button className="btn-dark w-full">{editing ? "Update post" : "Save post"}</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
