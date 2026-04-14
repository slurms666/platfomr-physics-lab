"use client";

import type { DerivedMetrics } from "@/game/metrics/derivedMetrics";

type MetricsPanelProps = {
  metrics: DerivedMetrics;
  currentHorizontalSpeedPxPerSec: number;
  tileSizePx: number;
};

export function MetricsPanel({
  metrics,
  currentHorizontalSpeedPxPerSec,
  tileSizePx,
}: MetricsPanelProps) {
  const currentHorizontalSpeedTilesPerSec =
    currentHorizontalSpeedPxPerSec / tileSizePx;

  return (
    <>
      <section className="status-card metrics-card">
        <h2 className="status-card__title">Movement metrics</h2>
        <p className="status-card__subtitle">
          Read the active profile in designer-facing terms while the course is
          running.
        </p>

        <div className="metric-grid">
          <MetricTile
            detail={`${Math.round(metrics.timeToApexSec * 1000)} ms full-hold estimate`}
            label="Time to apex"
            tag="Estimated"
            value={formatSeconds(metrics.timeToApexSec)}
          />
          <MetricTile
            detail={`${Math.round(metrics.totalAirtimeSec * 1000)} ms full-hold estimate`}
            label="Total airtime"
            tag="Estimated"
            value={formatSeconds(metrics.totalAirtimeSec)}
          />
          <MetricTile
            detail={`${formatPixels(metrics.maxJumpHeightPx)} full-hold estimate`}
            label="Max jump height"
            tag="Estimated"
            value={formatTiles(metrics.maxJumpHeightTiles)}
          />
          <MetricTile
            detail={`${formatPixels(metrics.standingJumpDistancePx)} from standing start`}
            label="Standing jump reach"
            tag="Estimated"
            value={formatTiles(metrics.standingJumpDistanceTiles)}
          />
          <MetricTile
            detail={`${formatPixels(metrics.runningJumpDistancePx)} from full run speed`}
            label="Running jump reach"
            tag="Estimated"
            value={formatTiles(metrics.runningJumpDistanceTiles)}
          />
          <MetricTile
            detail={`${formatPixels(metrics.brakingDistancePx)} flat-ground stop estimate`}
            label="Braking distance"
            tag="Estimated"
            value={formatTiles(metrics.brakingDistanceTiles)}
          />
          <MetricTile
            detail={`${formatPixelsPerSecond(currentHorizontalSpeedPxPerSec)} from the live runtime`}
            label="Current speed"
            tag="Live"
            wide
            value={formatTilesPerSecond(currentHorizontalSpeedTilesPerSec)}
          />
        </div>
      </section>

      <section className="status-card">
        <h2 className="status-card__title">How to read these</h2>
        <p className="status-card__subtitle">
          Estimates describe flat-ground controller behavior. They are a guide,
          not a replacement for course playtesting.
        </p>
        <ul className="panel-list">
          <li>
            Jump and distance values use the active PhysicsProfile with a fixed
            120 Hz simulation step.
          </li>
          <li>
            Braking distance is an estimated grounded stop from full run speed
            on flat ground.
          </li>
          <li>
            Current speed comes from the live Phaser player so you can compare
            numbers against the runway, gaps, and braking space.
          </li>
        </ul>
      </section>
    </>
  );
}

type MetricTileProps = {
  detail: string;
  label: string;
  tag: "Estimated" | "Live";
  value: string;
  wide?: boolean;
};

function MetricTile({ detail, label, tag, value, wide = false }: MetricTileProps) {
  return (
    <article className={`metric-tile${wide ? " metric-tile--wide" : ""}`}>
      <div className="metric-tile__header">
        <span className="metric-tile__label">{label}</span>
        <span className="metric-tile__tag">{tag}</span>
      </div>
      <div className="metric-tile__value">{value}</div>
      <div className="metric-tile__detail">{detail}</div>
    </article>
  );
}

function formatSeconds(valueSec: number) {
  return `${valueSec.toFixed(2)} s`;
}

function formatTiles(valueTiles: number) {
  return `${valueTiles.toFixed(2)} tiles`;
}

function formatTilesPerSecond(valueTilesPerSecond: number) {
  return `${valueTilesPerSecond.toFixed(2)} tiles/s`;
}

function formatPixels(valuePx: number) {
  return `${Math.round(valuePx)} px`;
}

function formatPixelsPerSecond(valuePxPerSec: number) {
  return `${Math.round(valuePxPerSec)} px/s`;
}
