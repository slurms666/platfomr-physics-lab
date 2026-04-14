"use client";

import { useState } from "react";
import type { ExportSourceKind } from "@/game/export/exportArtifacts";

type ExportPanelProps = {
  exportFileBaseName: string;
  exportJson: string;
  exportSummary: string;
  sourceKind: ExportSourceKind;
  sourceName: string;
  sourcePresetName: string | null;
  sourceIsModified: boolean;
};

type ExportActionStatus = {
  tone: "error" | "success";
  message: string;
} | null;

export function ExportPanel({
  exportFileBaseName,
  exportJson,
  exportSummary,
  sourceKind,
  sourceName,
  sourcePresetName,
  sourceIsModified,
}: ExportPanelProps) {
  const [status, setStatus] = useState<ExportActionStatus>(null);

  return (
    <section className="status-card export-card">
      <h2 className="status-card__title">Export</h2>
      <p className="status-card__subtitle">
        Copy or download the current live profile, its metrics, and reference
        behavior without leaving the browser.
      </p>

      <div className="export-card__meta">
        <div>
          <div className="preset-active__label">Active source</div>
          <div className="preset-active__name">{sourceName}</div>
          <p className="preset-active__description">
            {formatSourceDescription(sourceKind, sourcePresetName, sourceIsModified)}
          </p>
        </div>
        <span
          className={`preset-badge${
            sourceIsModified ? " preset-badge--dirty" : ""
          }`}
        >
          {sourceIsModified ? "Modified" : "Ready"}
        </span>
      </div>

      <div className="export-section">
        <div className="export-section__header">
          <h3 className="preset-section__title">Canonical JSON</h3>
          <span className="preset-section__chip">Machine-readable</span>
        </div>
        <p className="preset-row__description">
          Includes the active PhysicsProfile, source metadata, and the current
          exported metrics set plus reference scenarios and trajectory samples.
        </p>
        <div className="preset-row__actions">
          <button
            className="button button--secondary button--small"
            type="button"
            onClick={() => {
              void copyText(exportJson, "JSON copied to clipboard.");
            }}
          >
            Copy JSON
          </button>
          <button
            className="button button--secondary button--small"
            type="button"
            onClick={() => {
              downloadTextFile(
                `${exportFileBaseName}.json`,
                exportJson,
                "application/json;charset=utf-8",
              );
              setStatus({
                tone: "success",
                message: "JSON download started.",
              });
            }}
          >
            Download JSON
          </button>
        </div>
      </div>

      <div className="export-section">
        <div className="export-section__header">
          <h3 className="preset-section__title">Design summary</h3>
          <span className="preset-section__chip">Human-readable</span>
        </div>
        <p className="preset-row__description">
          Plain-language movement notes, key values, reference scenarios, and a
          matching checklist for reference or handoff.
        </p>
        <div className="preset-row__actions">
          <button
            className="button button--secondary button--small"
            type="button"
            onClick={() => {
              void copyText(exportSummary, "Summary copied to clipboard.");
            }}
          >
            Copy summary
          </button>
          <button
            className="button button--secondary button--small"
            type="button"
            onClick={() => {
              downloadTextFile(
                `${exportFileBaseName}.txt`,
                exportSummary,
                "text/plain;charset=utf-8",
              );
              setStatus({
                tone: "success",
                message: "Summary download started.",
              });
            }}
          >
            Download summary
          </button>
        </div>
      </div>

      <div className="export-preview">
        <div className="export-preview__label">Summary preview</div>
        <pre className="export-preview__content">{exportSummary}</pre>
      </div>

      {status ? (
        <p className={`panel-status panel-status--${status.tone}`} role="status" aria-live="polite">
          {status.message}
        </p>
      ) : null}
    </section>
  );

  async function copyText(value: string, successMessage: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        fallbackCopyText(value);
      }

      setStatus({
        tone: "success",
        message: successMessage,
      });
    } catch {
      setStatus({
        tone: "error",
        message: "Clipboard access was blocked by the browser.",
      });
    }
  }
}

function downloadTextFile(filename: string, contents: string, mimeType: string) {
  const blob = new Blob([contents], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.click();

  URL.revokeObjectURL(objectUrl);
}

function fallbackCopyText(value: string) {
  const textarea = document.createElement("textarea");

  textarea.value = value;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function formatSourceDescription(
  sourceKind: ExportSourceKind,
  sourcePresetName: string | null,
  sourceIsModified: boolean,
) {
  const baseDescription =
    sourceKind === "built-in"
      ? `Built from the starter preset${sourcePresetName ? ` "${sourcePresetName}"` : ""}.`
      : sourceKind === "user"
        ? `Built from the saved local preset${sourcePresetName ? ` "${sourcePresetName}"` : ""}.`
        : "Built from the current unsaved working profile in the live lab.";

  if (!sourceIsModified) {
    return baseDescription;
  }

  return `${baseDescription} The active live values differ from the original source.`;
}
