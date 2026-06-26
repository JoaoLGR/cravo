import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Users } from "lucide-react";
import { PoolHeader } from "@/components/domain/pool-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getPoolData } from "@/lib/data/app-data";

export default async function PoolParticipantsPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const data = await getPoolData(params.id);
  if (!data) notFound();

  return (
    <div className="grid gap-6">
      <PoolHeader pool={data.pool} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-green" />
            Participantes
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.members.map((member: any) => (
            <Link
              href={`/app/boloes/${params.id}/participantes/${member.id}`}
              key={member.id}
              className="flex min-w-0 items-center gap-3 rounded-lg border border-brand-border bg-slate-50 p-3 transition hover:border-brand-green hover:bg-green-50 dark:bg-slate-950/50"
            >
              <UserAvatar name={member.name} src={member.avatar_url} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-brand-navy">{member.name}</p>
                <p className="inline-flex items-center gap-1 text-xs text-brand-muted">
                  {member.role === "admin" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-green" />
                  ) : null}
                  {member.role === "admin" ? "Admin" : "Participante"}
                </p>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
