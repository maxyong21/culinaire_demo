import { RefreshCcw } from "lucide-react";
import { db } from "@/lib/db";
import { resetDemoAction } from "@/app/actions/admin";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/SelectAll";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [users, orgs, logs] = await Promise.all([db.user.count(), db.organization.count(), db.auditLog.count()]);
  return (
    <div>
      <AdminTitle title="Settings" />
      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Demo data">
          <div className="space-y-3 p-5 text-sm">
            <p>{users} users · {orgs} organisations · {logs} audit log entries.</p>
            <p className="text-stone">Restore the original seeded data (3 editions, 30 classes, sample registrations, results). Useful before presenting the demo.</p>
            {process.env.DEMO_MODE === "true" ? (
              <form action={resetDemoAction}>
                <ConfirmButton message="Reset ALL data to the demo seed? Any changes made during this session will be lost." className="btn-primary"><RefreshCcw size={15} /> Reset demo data</ConfirmButton>
              </form>
            ) : <p className="text-xs text-chilli">Disabled (DEMO_MODE is off).</p>}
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
