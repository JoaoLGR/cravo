import { AppShell } from "@/components/layout/app-shell";
import { getCurrentProfile } from "@/lib/data/app-data";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();

  return (
    <AppShell profile={profile}>
      {children}
    </AppShell>
  );
}
