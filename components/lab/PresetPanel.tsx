"use client";

import { useState } from "react";
import type { BuiltInPreset } from "@/game/presets/builtInPresets";
import type { UserPreset } from "@/game/presets/presetStorage";

type PresetActionStatus = {
  tone: "success";
  message: string;
} | null;

type PresetPanelProps = {
  activePresetId: string | null;
  activePresetName: string;
  activePresetSource: "built-in" | "user" | "working";
  builtInPresets: BuiltInPreset[];
  currentProfileName: string;
  isActivePresetDirty: boolean;
  onApplyBuiltInPreset: (presetId: BuiltInPreset["id"]) => void;
  onApplyUserPreset: (presetId: string) => void;
  onDeleteSavedPreset: (presetId: string) => void;
  onDuplicateSavedPreset: (presetId: string) => void;
  onRenameSavedPreset: (presetId: string, nextName: string) => void;
  onSaveCurrentPreset: (name: string) => void;
  userPresets: UserPreset[];
};

export function PresetPanel({
  activePresetId,
  activePresetName,
  activePresetSource,
  builtInPresets,
  currentProfileName,
  isActivePresetDirty,
  onApplyBuiltInPreset,
  onApplyUserPreset,
  onDeleteSavedPreset,
  onDuplicateSavedPreset,
  onRenameSavedPreset,
  onSaveCurrentPreset,
  userPresets,
}: PresetPanelProps) {
  const [draftPresetName, setDraftPresetName] = useState("");
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [editingPresetName, setEditingPresetName] = useState("");
  const [status, setStatus] = useState<PresetActionStatus>(null);

  const statusLabel =
    activePresetSource === "built-in"
      ? "Starter preset"
      : activePresetSource === "user"
        ? "Saved local preset"
        : "Live working profile";
  const statusBody =
    activePresetSource === "built-in"
      ? "Loaded from the starter set. Save it locally if you want to keep your own version."
      : activePresetSource === "user"
        ? "Loaded from this browser's saved preset library."
        : "This is the current unsaved setup. Tune it freely, then save it locally when it feels right.";
  const displayActivePresetName =
    activePresetSource === "working" && activePresetName === "Default"
      ? "Default working profile"
      : activePresetName;
  const badgeLabel =
    activePresetSource === "working"
      ? "Unsaved"
      : isActivePresetDirty
        ? "Modified"
        : "Ready";
  const badgeClassName =
    activePresetSource === "working"
      ? "preset-badge preset-badge--working"
      : isActivePresetDirty
        ? "preset-badge preset-badge--dirty"
        : "preset-badge";

  return (
    <section className="status-card preset-card">
      <h2 className="status-card__title">Presets</h2>
      <p className="status-card__subtitle">
        Start from a preset or save the current setup locally without
        interrupting the live lab.
      </p>

      <div className="preset-active">
        <div>
          <div className="preset-active__label">{statusLabel}</div>
          <div className="preset-active__name">{displayActivePresetName}</div>
          <p className="preset-active__description">{statusBody}</p>
        </div>
        <span className={badgeClassName}>{badgeLabel}</span>
      </div>

      <form
        className="preset-save"
        onSubmit={(event) => {
          event.preventDefault();
          onSaveCurrentPreset(draftPresetName || currentProfileName);
          setDraftPresetName("");
          setStatus({
            tone: "success",
            message: "Saved the current setup to local presets.",
          });
        }}
      >
        <label className="preset-save__label" htmlFor="save-preset-name">
          Save current setup
        </label>
        <div className="preset-save__row">
          <input
            id="save-preset-name"
            className="control-number"
            type="text"
            value={draftPresetName}
            maxLength={48}
            placeholder={currentProfileName}
            onChange={(event) => setDraftPresetName(event.target.value)}
          />
          <button className="button button--small" type="submit">
            Save preset
          </button>
        </div>
        <p className="preset-save__hint">
          Saved in this browser only. Applying a preset updates the controls,
          metrics, preview, export, and runtime together.
        </p>
      </form>

      <div className="preset-section">
        <div className="preset-section__header">
          <h3 className="preset-section__title">Starter presets</h3>
          <span className="preset-section__chip">Built in</span>
        </div>

        <div className="preset-list">
          {builtInPresets.map((preset) => {
            const isActive =
              activePresetSource === "built-in" && activePresetId === preset.id;

            return (
              <article
                className={`preset-row${isActive ? " preset-row--active" : ""}`}
                key={preset.id}
              >
                <div className="preset-row__content">
                  <div className="preset-row__title-row">
                    <h4 className="preset-row__title">{preset.name}</h4>
                    <span className="preset-row__tag">Starter</span>
                  </div>
                  <p className="preset-row__description">{preset.description}</p>
                </div>
                <button
                  className="button button--secondary button--small"
                  type="button"
                  disabled={isActive && !isActivePresetDirty}
                  onClick={() => {
                    onApplyBuiltInPreset(preset.id);
                    setStatus({
                      tone: "success",
                      message: "Applied a starter preset to the live lab.",
                    });
                  }}
                >
                  {isActive && !isActivePresetDirty ? "Active" : isActive ? "Reapply" : "Apply"}
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <div className="preset-section">
        <div className="preset-section__header">
          <h3 className="preset-section__title">Your presets</h3>
          <span className="preset-section__chip">{userPresets.length} saved</span>
        </div>

        {userPresets.length === 0 ? (
          <div className="preset-empty-state">
            No local presets yet. Save the current setup or start from a
            starter preset and keep the version you like.
          </div>
        ) : (
          <div className="preset-list">
            {userPresets.map((preset) => {
              const isActive =
                activePresetSource === "user" && activePresetId === preset.id;
              const isEditing = editingPresetId === preset.id;

              return (
                <article
                  className={`preset-row${isActive ? " preset-row--active" : ""}`}
                  key={preset.id}
                >
                  <div className="preset-row__content">
                    {isEditing ? (
                      <form
                        className="preset-rename"
                        onSubmit={(event) => {
                          event.preventDefault();
                          onRenameSavedPreset(preset.id, editingPresetName);
                          setEditingPresetId(null);
                          setEditingPresetName("");
                          setStatus({
                            tone: "success",
                            message: "Saved the preset name.",
                          });
                        }}
                      >
                        <input
                          className="control-number"
                          type="text"
                          autoFocus
                          maxLength={48}
                          value={editingPresetName}
                          aria-label={`Rename ${preset.name}`}
                          onChange={(event) =>
                            setEditingPresetName(event.target.value)
                          }
                        />
                        <div className="preset-row__actions">
                          <button
                            className="button button--secondary button--small"
                            type="submit"
                          >
                            Save name
                          </button>
                          <button
                            className="button button--secondary button--small"
                            type="button"
                            onClick={() => {
                              setEditingPresetId(null);
                              setEditingPresetName("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="preset-row__title-row">
                          <h4 className="preset-row__title">{preset.name}</h4>
                          <span className="preset-row__tag">Local</span>
                        </div>
                        <p className="preset-row__description">
                          Updated {formatPresetTimestamp(preset.updatedAt)}
                        </p>
                      </>
                    )}
                  </div>

                  {isEditing ? null : (
                    <div className="preset-row__actions">
                      <button
                        className="button button--secondary button--small"
                        type="button"
                        disabled={isActive && !isActivePresetDirty}
                        onClick={() => {
                          onApplyUserPreset(preset.id);
                          setStatus({
                            tone: "success",
                            message: "Applied a local preset to the live lab.",
                          });
                        }}
                      >
                        {isActive && !isActivePresetDirty ? "Active" : isActive ? "Reapply" : "Apply"}
                      </button>
                      <button
                        className="button button--secondary button--small"
                        type="button"
                        onClick={() => {
                          setEditingPresetId(preset.id);
                          setEditingPresetName(preset.name);
                        }}
                      >
                        Rename
                      </button>
                      <button
                        className="button button--secondary button--small"
                        type="button"
                        onClick={() => {
                          onDuplicateSavedPreset(preset.id);
                          setStatus({
                            tone: "success",
                            message: "Duplicated the local preset.",
                          });
                        }}
                      >
                        Duplicate
                      </button>
                      <button
                        className="button button--secondary button--small"
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Delete "${preset.name}" from this browser?`,
                            )
                          ) {
                            onDeleteSavedPreset(preset.id);
                            setStatus({
                              tone: "success",
                              message: "Deleted the local preset.",
                            });
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {status ? (
        <p className={`panel-status panel-status--${status.tone}`} role="status" aria-live="polite">
          {status.message}
        </p>
      ) : null}
    </section>
  );
}

function formatPresetTimestamp(timestamp: string) {
  const parsedDate = new Date(timestamp);

  if (Number.isNaN(parsedDate.getTime())) {
    return "recently";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
}
