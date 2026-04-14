"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ExportPanel } from "@/components/lab/ExportPanel";
import { JumpPreviewOverlay } from "@/components/lab/JumpPreviewOverlay";
import { MetricsPanel } from "@/components/lab/MetricsPanel";
import { PresetPanel } from "@/components/lab/PresetPanel";
import { PhysicsControlPanel } from "@/components/lab/PhysicsControlPanel";
import {
  PhaserGameHost,
  type PhaserGameHostHandle,
} from "@/components/lab/PhaserGameHost";
import { usePresetLibrary } from "@/components/lab/usePresetLibrary";
import type { LabRuntimeSnapshot } from "@/game/createGame";
import {
  createDefaultPhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";
import {
  calculateDerivedMetrics,
  type DerivedMetrics,
} from "@/game/metrics/derivedMetrics";
import {
  createExportFileBaseName,
  createPhysicsLabExport,
  formatPhysicsLabDesignSummary,
  serializePhysicsLabExport,
} from "@/game/export/exportArtifacts";
import logoMark from "../../logosm.png";

export function PlatformerLab() {
  const gameHostRef = useRef<PhaserGameHostHandle>(null);
  const [profile, setProfile] = useState<PhysicsProfile>(() =>
    createDefaultPhysicsProfile(),
  );
  const [derivedMetrics, setDerivedMetrics] = useState<DerivedMetrics>(() =>
    calculateDerivedMetrics(createDefaultPhysicsProfile()),
  );
  const [runtimeSnapshot, setRuntimeSnapshot] = useState<LabRuntimeSnapshot>({
    horizontalSpeedPxPerSec: 0,
  });
  const presetLibrary = usePresetLibrary(profile, setProfile);

  useEffect(() => {
    setDerivedMetrics(calculateDerivedMetrics(profile));
  }, [profile]);

  const exportPayload = useMemo(
    () =>
      createPhysicsLabExport({
        profile,
        metrics: derivedMetrics,
        source: {
          kind: presetLibrary.activePresetSource,
          presetId:
            presetLibrary.activePresetSource === "working"
              ? null
              : presetLibrary.activePresetId,
          presetName:
            presetLibrary.activePresetSource === "working"
              ? null
              : presetLibrary.activePresetName,
          modifiedFromSource: presetLibrary.isActivePresetDirty,
        },
      }),
    [
      derivedMetrics,
      presetLibrary.activePresetId,
      presetLibrary.activePresetName,
      presetLibrary.activePresetSource,
      presetLibrary.isActivePresetDirty,
      profile,
    ],
  );
  const exportJson = useMemo(
    () => serializePhysicsLabExport(exportPayload),
    [exportPayload],
  );
  const exportSummary = useMemo(
    () => formatPhysicsLabDesignSummary(exportPayload),
    [exportPayload],
  );
  const exportFileBaseName = useMemo(
    () => createExportFileBaseName(exportPayload.profile.name),
    [exportPayload.profile.name],
  );

  return (
    <main className="lab-page">
      <section className="lab-shell">
        <header className="lab-topbar">
          <div className="lab-topbar__brand">
            <Image
              alt="Platform Physics Lab"
              className="lab-brand-logo"
              priority
              src={logoMark}
            />
          </div>

          <div className="lab-topbar__actions">
            <Link className="button button--secondary" href="/">
              Back home
            </Link>
          </div>
        </header>

        <div className="lab-grid">
          <aside className="lab-panel">
            <h2 className="lab-panel__title">Tune the live profile</h2>
            <p className="lab-panel__subtitle">
              Adjust the shared PhysicsProfile and feel changes immediately in
              the course, metrics, presets, preview, and export outputs.
            </p>

            <PhysicsControlPanel
              profile={profile}
              onProfileChange={setProfile}
            />
          </aside>

          <section className="lab-panel lab-panel--center">
            <div className="canvas-card">
              <div className="canvas-card__header">
                <div>
                  <h2 className="canvas-card__title">Movement course</h2>
                  <p className="canvas-card__subtitle">
                    Play the test course while the active profile updates in
                    real time. Reset returns you to the current section start.
                  </p>
                </div>
                <span className="canvas-status">Live runtime</span>
              </div>

              <div className="canvas-stage">
                <PhaserGameHost
                  ref={gameHostRef}
                  onRuntimeSnapshot={setRuntimeSnapshot}
                  profile={profile}
                />
              </div>

              <div className="canvas-card__footer">
                <div className="canvas-footnote">
                  <span>Arrow keys or A / D to move</span>
                  <span>Space, Up, or W to jump</span>
                  <span>R or Reset player returns to the current section start</span>
                </div>
                <button
                  className="button"
                  onClick={() => gameHostRef.current?.resetPlayer()}
                  type="button"
                >
                  Reset player
                </button>
              </div>
            </div>

            <JumpPreviewOverlay
              currentHorizontalSpeedPxPerSec={
                runtimeSnapshot.horizontalSpeedPxPerSec
              }
              metrics={derivedMetrics}
              tileSizePx={profile.tileSizePx}
            />
          </section>

          <aside className="status-stack">
            <MetricsPanel
              currentHorizontalSpeedPxPerSec={
                runtimeSnapshot.horizontalSpeedPxPerSec
              }
              metrics={derivedMetrics}
              tileSizePx={profile.tileSizePx}
            />
            <PresetPanel
              activePresetId={presetLibrary.activePresetId}
              activePresetName={presetLibrary.activePresetName}
              activePresetSource={presetLibrary.activePresetSource}
              builtInPresets={presetLibrary.builtInPresets}
              currentProfileName={profile.name}
              isActivePresetDirty={presetLibrary.isActivePresetDirty}
              onApplyBuiltInPreset={presetLibrary.applyBuiltInPreset}
              onApplyUserPreset={presetLibrary.applyUserPreset}
              onDeleteSavedPreset={presetLibrary.deleteSavedPreset}
              onDuplicateSavedPreset={presetLibrary.duplicateSavedPreset}
              onRenameSavedPreset={presetLibrary.renameSavedPreset}
              onSaveCurrentPreset={presetLibrary.saveCurrentPreset}
              userPresets={presetLibrary.userPresets}
            />
            <ExportPanel
              exportFileBaseName={exportFileBaseName}
              exportJson={exportJson}
              exportSummary={exportSummary}
              sourceKind={exportPayload.source.kind}
              sourceName={exportPayload.profile.name}
              sourcePresetName={exportPayload.source.presetName}
              sourceIsModified={exportPayload.source.modifiedFromSource}
            />
          </aside>
        </div>
      </section>
    </main>
  );
}
