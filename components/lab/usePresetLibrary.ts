"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  builtInPresets,
  getBuiltInPreset,
  type BuiltInPreset,
} from "@/game/presets/builtInPresets";
import {
  createUserPreset,
  loadStoredUserPresets,
  renameUserPreset,
  saveStoredUserPresets,
  type UserPreset,
} from "@/game/presets/presetStorage";
import {
  clonePhysicsProfile,
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

type ActivePresetRef =
  | {
      source: "built-in";
      id: BuiltInPreset["id"];
    }
  | {
      source: "user";
      id: string;
    }
  | {
      source: "working";
      id: null;
    };

type UsePresetLibraryResult = {
  activePresetId: string | null;
  activePresetName: string;
  activePresetSource: ActivePresetRef["source"];
  builtInPresets: BuiltInPreset[];
  isActivePresetDirty: boolean;
  saveCurrentPreset: (name: string) => void;
  applyBuiltInPreset: (presetId: BuiltInPreset["id"]) => void;
  applyUserPreset: (presetId: string) => void;
  renameSavedPreset: (presetId: string, nextName: string) => void;
  deleteSavedPreset: (presetId: string) => void;
  duplicateSavedPreset: (presetId: string) => void;
  userPresets: UserPreset[];
};

export function usePresetLibrary(
  profile: PhysicsProfile,
  setProfile: Dispatch<SetStateAction<PhysicsProfile>>,
): UsePresetLibraryResult {
  const [userPresets, setUserPresets] = useState<UserPreset[]>([]);
  const [hasLoadedUserPresets, setHasLoadedUserPresets] = useState(false);
  const [activePresetRef, setActivePresetRef] = useState<ActivePresetRef>({
    source: "working",
    id: null,
  });

  useEffect(() => {
    setUserPresets(loadStoredUserPresets());
    setHasLoadedUserPresets(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedUserPresets) {
      return;
    }

    saveStoredUserPresets(userPresets);
  }, [hasLoadedUserPresets, userPresets]);

  useEffect(() => {
    if (activePresetRef.source !== "user") {
      return;
    }

    const activePresetStillExists = userPresets.some(
      (preset) => preset.id === activePresetRef.id,
    );

    if (!activePresetStillExists) {
      setActivePresetRef({
        source: "working",
        id: null,
      });
    }
  }, [activePresetRef, userPresets]);

  const activePreset =
    activePresetRef.source === "built-in"
      ? getBuiltInPreset(activePresetRef.id)
      : activePresetRef.source === "user"
        ? userPresets.find((preset) => preset.id === activePresetRef.id) ?? null
        : null;

  return {
    activePresetId: activePresetRef.id,
    activePresetName: activePreset?.name ?? profile.name,
    activePresetSource: activePresetRef.source,
    builtInPresets,
    isActivePresetDirty:
      activePreset !== null && !profilesMatch(profile, activePreset.profile),
    saveCurrentPreset(name) {
      const resolvedName = getAvailablePresetName(
        name.trim() || profile.name,
        userPresets,
      );
      const nextPreset = createUserPreset(profile, resolvedName);

      setUserPresets((currentPresets) => [nextPreset, ...currentPresets]);
      applyProfileToLab(nextPreset.profile, {
        source: "user",
        id: nextPreset.id,
      });
    },
    applyBuiltInPreset(presetId) {
      const preset = getBuiltInPreset(presetId);

      if (!preset) {
        return;
      }

      applyProfileToLab(preset.profile, {
        source: "built-in",
        id: preset.id,
      });
    },
    applyUserPreset(presetId) {
      const preset =
        userPresets.find((candidatePreset) => candidatePreset.id === presetId) ??
        null;

      if (!preset) {
        return;
      }

      applyProfileToLab(preset.profile, {
        source: "user",
        id: preset.id,
      });
    },
    renameSavedPreset(presetId, nextName) {
      const preset =
        userPresets.find((candidatePreset) => candidatePreset.id === presetId) ??
        null;

      if (!preset) {
        return;
      }

      const renamedPreset = renameUserPreset(
        preset,
        getAvailablePresetName(nextName.trim() || preset.name, userPresets, presetId),
      );

      setUserPresets((currentPresets) =>
        currentPresets.map((currentPreset) =>
          currentPreset.id === presetId ? renamedPreset : currentPreset,
        ),
      );

      if (activePresetRef.source === "user" && activePresetRef.id === presetId) {
        setProfile((currentProfile) =>
          sanitizePhysicsProfile({
            ...clonePhysicsProfile(currentProfile),
            name: renamedPreset.name,
          }),
        );
      }
    },
    deleteSavedPreset(presetId) {
      setUserPresets((currentPresets) =>
        currentPresets.filter((preset) => preset.id !== presetId),
      );

      if (activePresetRef.source === "user" && activePresetRef.id === presetId) {
        setActivePresetRef({
          source: "working",
          id: null,
        });
      }
    },
    duplicateSavedPreset(presetId) {
      const preset =
        userPresets.find((candidatePreset) => candidatePreset.id === presetId) ??
        null;

      if (!preset) {
        return;
      }

      const duplicateName = getAvailablePresetName(
        `${preset.name} copy`,
        userPresets,
      );
      const duplicatePreset = createUserPreset(preset.profile, duplicateName);

      setUserPresets((currentPresets) => [duplicatePreset, ...currentPresets]);
      applyProfileToLab(duplicatePreset.profile, {
        source: "user",
        id: duplicatePreset.id,
      });
    },
    userPresets,
  };

  function applyProfileToLab(
    nextProfile: PhysicsProfile,
    nextActivePresetRef: ActivePresetRef,
  ) {
    setProfile(sanitizePhysicsProfile(clonePhysicsProfile(nextProfile)));
    setActivePresetRef(nextActivePresetRef);
  }
}

function getAvailablePresetName(
  desiredName: string,
  userPresets: UserPreset[],
  excludedPresetId?: string,
) {
  const baseName = normalizePresetName(desiredName);
  const existingPresetNames = new Set(
    userPresets
      .filter((preset) => preset.id !== excludedPresetId)
      .map((preset) => preset.name.trim().toLowerCase()),
  );

  if (!existingPresetNames.has(baseName.toLowerCase())) {
    return baseName;
  }

  for (let index = 2; index < 1000; index += 1) {
    const candidateName = `${baseName} ${index}`;

    if (!existingPresetNames.has(candidateName.toLowerCase())) {
      return candidateName;
    }
  }

  return `${baseName} copy`;
}

function normalizePresetName(value: string) {
  return value.trim() || "Untitled preset";
}

function profilesMatch(leftProfile: PhysicsProfile, rightProfile: PhysicsProfile) {
  return (
    JSON.stringify(sanitizePhysicsProfile(leftProfile)) ===
    JSON.stringify(sanitizePhysicsProfile(rightProfile))
  );
}
