import { SettingsForm } from "@/components/settings/settings-form";
import { requirePageSession } from "@/lib/auth";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await requirePageSession();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account profile, workspace label, and AI assistant tone.
        </p>
      </div>

      <SettingsForm user={user} />
    </div>
  );
}
