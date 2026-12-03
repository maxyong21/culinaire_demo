"use client";
import { useRouter } from "next/navigation";
import { RefreshCcw } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { resetAll } from "@/lib/demo/actions";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/SelectAll";

export default function SettingsPage() {
  const { db } = useApp();
  const router = useRouter();
  const [users, orgs, logs] = [db.users.length, db.organizations.length, db.auditLog.length];
  return (
    <div>
      <AdminTitle title="Settings" />
      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Demo data">
          <div className="space-y-3 p-5 text-sm">
            <p>{users} users · {orgs} organisations · {logs} audit log entries.</p>
            <p className="text-stone">Restore the original hardcoded demo data (3 editions, 30 classes, sample registrations, results). Changes are saved only in this browser.</p>
            <form action={() => { resetAll(); router.push("/login/"); }}>
                <ConfirmButton message="Reset ALL demo data in this browser? Your changes will be lost and you will be signed out." className="btn-primary"><RefreshCcw size={15} /> Reset demo data</ConfirmButton>
              </form>
          </div>
        </Panel>
        <Panel title="Roadmap — Phase 2">
          <ul className="list-disc space-y-1 p-5 pl-9 text-sm text-stone">
            <li>Granular admin roles (Finance, Secretariat, Results)</li>
            <li>Judges&apos; scoring portal on tablets</li>
            <li>Auto-generated PDF certificates</li>
            <li>Waitlist with auto-promotion</li>
            <li>Real FPX gateway &amp; email provider</li>
            <li>Media library with mandatory alt text</li>
            <li>Legacy (1993–2021) results import</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
