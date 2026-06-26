import { redirect } from "next/navigation";

export default function PoolOverviewPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  redirect(`/app/boloes/${params.id}/jogos`);
}
