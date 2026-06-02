import type { PredictionRead } from "../types/diagnostico";

interface Props {
  imageUrl: string;
  width: number | null;
  height: number | null;
  predictions: PredictionRead[];
  /** Predicción resaltada (hover en el panel). */
  highlightId?: number | null;
}

/**
 * Imagen con bounding boxes dibujados encima (HU-013).
 * Usa un overlay SVG cuyo viewBox son las dimensiones naturales de la imagen,
 * de modo que las cajas (en píxeles) escalan automáticamente y de forma responsive.
 */
export function BoundingBoxOverlay({ imageUrl, width, height, predictions, highlightId }: Props) {
  const W = width ?? 640;
  const H = height ?? 640;

  return (
    <div className="relative inline-block w-full">
      <img src={imageUrl} alt="Imagen analizada" className="block w-full h-auto rounded-xl" />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {predictions.map((p) => {
          const [x1, y1, x2, y2] = p.bbox_xyxy;
          const dimmed = highlightId != null && highlightId !== p.id;
          const labelY = y1 > H * 0.08 ? y1 - 4 : y2 + 16;
          return (
            <g key={p.id} opacity={dimmed ? 0.3 : 1}>
              <rect
                x={x1}
                y={y1}
                width={Math.max(0, x2 - x1)}
                height={Math.max(0, y2 - y1)}
                fill="none"
                stroke={p.disease_color}
                strokeWidth={Math.max(2, W / 250)}
                rx={4}
              />
              <text
                x={x1}
                y={labelY}
                fill={p.disease_color}
                fontSize={Math.max(12, W / 45)}
                fontWeight="700"
                style={{ paintOrder: "stroke", stroke: "white", strokeWidth: Math.max(2, W / 200) }}
              >
                {p.disease_name} {Math.round(p.confidence * 100)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
