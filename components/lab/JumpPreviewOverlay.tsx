"use client";

import type { DerivedMetrics } from "@/game/metrics/derivedMetrics";

type JumpPreviewOverlayProps = {
  currentHorizontalSpeedPxPerSec: number;
  metrics: DerivedMetrics;
  tileSizePx: number;
};

const SVG_WIDTH = 720;
const SVG_HEIGHT = 220;
const PLOT_PADDING = {
  top: 20,
  right: 28,
  bottom: 40,
  left: 28,
};

export function JumpPreviewOverlay({
  currentHorizontalSpeedPxPerSec,
  metrics,
  tileSizePx,
}: JumpPreviewOverlayProps) {
  const maxDistancePx = Math.max(
    metrics.standingJumpDistancePx,
    metrics.runningJumpDistancePx,
    tileSizePx * 6,
  );
  const maxHeightPx = Math.max(metrics.maxJumpHeightPx, tileSizePx * 4);
  const plotWidth = SVG_WIDTH - PLOT_PADDING.left - PLOT_PADDING.right;
  const plotHeight = SVG_HEIGHT - PLOT_PADDING.top - PLOT_PADDING.bottom;
  const baselineY = SVG_HEIGHT - PLOT_PADDING.bottom;
  const maxTiles = Math.ceil(maxDistancePx / tileSizePx);
  const tileLabelStep = maxTiles > 14 ? 2 : 1;

  const toPlotX = (valuePx: number) =>
    PLOT_PADDING.left + (valuePx / maxDistancePx) * plotWidth;
  const toPlotY = (heightPx: number) =>
    baselineY - (heightPx / maxHeightPx) * plotHeight;

  const standingPath = toSvgPath(metrics.preview.standingPath, toPlotX, toPlotY);
  const runningPath = toSvgPath(metrics.preview.runningPath, toPlotX, toPlotY);
  const peakGuideY = toPlotY(metrics.maxJumpHeightPx);
  const standingLandingX = toPlotX(metrics.standingJumpDistancePx);
  const runningLandingX = toPlotX(metrics.runningJumpDistancePx);

  return (
    <section className="status-card jump-preview-panel" aria-labelledby="movement-preview-title">
      <div className="jump-preview-panel__header">
        <div>
          <p className="jump-preview__eyebrow">Movement preview</p>
          <h2 className="jump-preview__title" id="movement-preview-title">
            Full-hold jump reference
          </h2>
          <p className="jump-preview-panel__subtitle">
            Standing and running jump estimates on flat ground. Use them as a
            quick reference while tuning the live course.
          </p>
        </div>
        <div className="jump-preview__speed">
          Live speed {Math.round(currentHorizontalSpeedPxPerSec)} px/s
        </div>
      </div>

      <div className="jump-preview__chart">
        <svg
          className="jump-preview__svg"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label="Estimated standing and running jump trajectories"
        >
          <rect
            fill="rgba(14, 26, 46, 0.94)"
            height={SVG_HEIGHT}
            rx="20"
            width={SVG_WIDTH}
            x="0"
            y="0"
          />

          <line
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1.5"
            x1={PLOT_PADDING.left}
            x2={SVG_WIDTH - PLOT_PADDING.right}
            y1={baselineY}
            y2={baselineY}
          />

          <line
            stroke="rgba(125, 211, 252, 0.2)"
            strokeDasharray="4 4"
            strokeWidth="1"
            x1={PLOT_PADDING.left}
            x2={SVG_WIDTH - PLOT_PADDING.right}
            y1={peakGuideY}
            y2={peakGuideY}
          />

          {Array.from({ length: maxTiles + 1 }, (_, index) => index).map((tile) => {
            const tileX = toPlotX(tile * tileSizePx);
            const showLabel = tile % tileLabelStep === 0;

            return (
              <g key={tile}>
                <line
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="1"
                  x1={tileX}
                  x2={tileX}
                  y1={PLOT_PADDING.top}
                  y2={baselineY}
                />
                {showLabel ? (
                  <text
                    fill="rgba(216, 232, 247, 0.76)"
                    fontFamily="Segoe UI"
                    fontSize="12"
                    textAnchor="middle"
                    x={tileX}
                    y={baselineY + 20}
                  >
                    {tile}
                  </text>
                ) : null}
              </g>
            );
          })}

          <path
            d={standingPath}
            fill="none"
            stroke="#7dd3fc"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <path
            d={runningPath}
            fill="none"
            stroke="#a5b4fc"
            strokeDasharray="8 5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />

          <circle cx={standingLandingX} cy={baselineY} fill="#7dd3fc" r="5" />
          <circle cx={runningLandingX} cy={baselineY} fill="#a5b4fc" r="5" />

          <text
            fill="rgba(216, 232, 247, 0.92)"
            fontFamily="Segoe UI"
            fontSize="12"
            textAnchor="end"
            x={SVG_WIDTH - PLOT_PADDING.right}
            y={peakGuideY - 8}
          >
            Peak {metrics.maxJumpHeightTiles.toFixed(2)} tiles
          </text>

          <text
            fill="rgba(216, 232, 247, 0.76)"
            fontFamily="Segoe UI"
            fontSize="12"
            textAnchor="middle"
            x={standingLandingX}
            y={baselineY - 12}
          >
            Stand
          </text>
          <text
            fill="rgba(216, 232, 247, 0.76)"
            fontFamily="Segoe UI"
            fontSize="12"
            textAnchor="middle"
            x={runningLandingX}
            y={baselineY - 26}
          >
            Run
          </text>
        </svg>
      </div>

      <div className="jump-preview__legend">
        <span className="jump-preview__legend-item jump-preview__legend-item--standing">
          Standing jump
        </span>
        <span className="jump-preview__legend-item jump-preview__legend-item--running">
          Running jump
        </span>
        <span className="jump-preview__legend-caption">
          Tile ruler along the bottom axis
        </span>
      </div>
    </section>
  );
}

function toSvgPath(
  points: DerivedMetrics["preview"]["standingPath"],
  toPlotX: (valuePx: number) => number,
  toPlotY: (valuePx: number) => number,
) {
  if (points.length === 0) {
    return "";
  }

  return points
    .map((point, index) => {
      const x = toPlotX(point.xPx);
      const y = toPlotY(point.heightPx);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}
