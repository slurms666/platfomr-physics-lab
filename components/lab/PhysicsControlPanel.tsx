"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  physicsControlGroups,
  physicsControls,
  type PhysicsControlDefinition,
} from "@/components/lab/physicsControlDefinitions";
import {
  createDefaultPhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

type PhysicsControlPanelProps = {
  profile: PhysicsProfile;
  onProfileChange: Dispatch<SetStateAction<PhysicsProfile>>;
};

export function PhysicsControlPanel({
  profile,
  onProfileChange,
}: PhysicsControlPanelProps) {
  const defaultProfile = createDefaultPhysicsProfile();

  return (
    <div className="control-panel">
      {physicsControlGroups.map((group) => {
        const controls = physicsControls.filter(
          (control) => control.group === group.id,
        );
        const groupIsDirty = controls.some(
          (control) => control.getValue(profile) !== control.getValue(defaultProfile),
        );

        return (
          <section
            className={`control-group control-group--${group.id}`}
            key={group.id}
          >
            <header className="control-group__header">
              <div>
                <h3 className="control-group__title">{group.title}</h3>
                <p className="control-group__description">{group.description}</p>
              </div>
              <button
                className="button button--secondary button--small"
                type="button"
                disabled={!groupIsDirty}
                aria-label={`Reset ${group.title} settings to defaults`}
                onClick={() => {
                  onProfileChange((currentProfile) => {
                    let nextProfile = currentProfile;

                    for (const control of controls) {
                      nextProfile = control.setValue(
                        nextProfile,
                        control.getValue(defaultProfile),
                      );
                    }

                    return nextProfile;
                  });
                }}
              >
                Reset group
              </button>
            </header>

            <div className="control-group__rows">
              {controls.map((control) => (
                <ControlRow
                  key={control.id}
                  control={control}
                  profile={profile}
                  onProfileChange={onProfileChange}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

type ControlRowProps = {
  control: PhysicsControlDefinition;
  profile: PhysicsProfile;
  onProfileChange: Dispatch<SetStateAction<PhysicsProfile>>;
};

function ControlRow({ control, profile, onProfileChange }: ControlRowProps) {
  const value = control.getValue(profile);
  const inputId = `control-${control.id}`;

  const updateValue = (nextValue: number) => {
    onProfileChange((currentProfile) =>
      control.setValue(currentProfile, nextValue),
    );
  };

  return (
    <div className="control-row">
      <div className="control-row__header">
        <div>
          <label className="control-row__label" htmlFor={inputId}>
            {control.label}
          </label>
          <p className="control-row__hint">{control.hint}</p>
        </div>
        <div className="control-row__pill">{formatValue(value, control.unit)}</div>
      </div>

      <div className="control-row__inputs">
        <input
          id={inputId}
          className="control-range"
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={value}
          onChange={(event) => updateValue(Number(event.target.value))}
        />
        <input
          className="control-number"
          type="number"
          min={control.min}
          max={control.max}
          step={control.step}
          value={value}
          inputMode="decimal"
          aria-label={`${control.label} numeric input`}
          onChange={(event) => {
            if (event.target.value === "") {
              return;
            }

            updateValue(Number(event.target.value));
          }}
        />
      </div>
    </div>
  );
}

function formatValue(value: number, unit: string) {
  const normalizedValue = Number.isInteger(value)
    ? value.toString()
    : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");

  if (!unit) {
    return normalizedValue;
  }

  return `${normalizedValue} ${unit}`;
}
