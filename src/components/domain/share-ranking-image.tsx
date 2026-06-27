"use client";

import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-state";
import type { RankingRow } from "@/types/domain";

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Não foi possível gerar a imagem."));
    }, "image/png");
  });
}

export function ShareRankingImage({
  poolName,
  rows,
}: {
  poolName: string;
  rows: RankingRow[];
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  async function generateImage() {
    setIsGenerating(true);

    try {
      const visibleRows = rows.slice(0, 12);
      const width = 1080;
      const rowHeight = 86;
      const height = 320 + visibleRows.length * rowHeight;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas indisponível.");
      }

      canvas.width = width;
      canvas.height = height;

      context.fillStyle = "#F8FAFC";
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#0F172A";
      roundedRect(context, 48, 48, width - 96, 180, 24);
      context.fill();

      context.fillStyle = "#FFFFFF";
      context.font = "700 54px Inter, Arial, sans-serif";
      context.fillText("Ranking", 88, 126);

      context.fillStyle = "#DCFCE7";
      context.font = "600 30px Inter, Arial, sans-serif";
      context.fillText(poolName, 88, 172);

      context.fillStyle = "#FACC15";
      context.font = "700 28px Inter, Arial, sans-serif";
      context.fillText("Cravô", width - 190, 126);

      let y = 272;

      visibleRows.forEach((row) => {
        context.fillStyle = row.position === 1 ? "#FEF9C3" : "#FFFFFF";
        roundedRect(context, 48, y, width - 96, 64, 18);
        context.fill();

        context.fillStyle = "#0F172A";
        context.font = "700 30px Inter, Arial, sans-serif";
        context.fillText(`${row.position}º`, 88, y + 42);

        context.font = "600 30px Inter, Arial, sans-serif";
        context.fillText(row.user_name, 190, y + 42);

        context.fillStyle = "#16A34A";
        context.textAlign = "right";
        context.font = "800 34px Inter, Arial, sans-serif";
        context.fillText(`${row.total_points} pts`, width - 88, y + 43);
        context.textAlign = "left";

        y += rowHeight;
      });

      context.fillStyle = "#64748B";
      context.font = "500 24px Inter, Arial, sans-serif";
      context.fillText("Cravou o placar, subiu no ranking.", 48, height - 42);

      const blob = await canvasToBlob(canvas);
      const file = new File([blob], `ranking-${poolName}.png`, {
        type: "image/png",
      });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `Ranking ${poolName}`,
          files: [file],
        });
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={generateImage}
      disabled={isGenerating || rows.length === 0}
      aria-busy={isGenerating}
    >
      {isGenerating ? (
        <LoadingIcon className="h-4 w-4" />
      ) : typeof navigator !== "undefined" && "share" in navigator ? (
        <Share2 className="h-4 w-4" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {isGenerating ? "Gerando imagem" : "Compartilhar imagem"}
    </Button>
  );
}
