import { LoadingState } from "@/components/ui/loading-state";

export default function AppLoading() {
  return (
    <div className="grid min-h-[45vh] place-items-center">
      <LoadingState label="Carregando tela..." />
    </div>
  );
}
