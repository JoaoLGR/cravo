import { LoadingState } from "@/components/ui/loading-state";

export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <LoadingState label="Carregando o Cravo..." />
    </div>
  );
}
