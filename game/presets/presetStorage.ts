import {
  clonePhysicsProfile,
  createDefaultPhysicsProfile,
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

const PRESET_STORAGE_KEY = "platform-physics-tweaker.presets.v1";

export type UserPreset = {
  id: string;
  name: string;
  profile: PhysicsProfile;
  createdAt: string;
  updatedAt: string;
};

type StoredPresetLibrary = {
  version: 1;
  userPresets: UserPreset[];
};

export function createUserPreset(
  profile: PhysicsProfile,
  name: string,
  now: Date = new Date(),
): UserPreset {
  const timestamp = now.toISOString();
  const normalizedName = normalizePresetName(name || profile.name);
  const nextProfile = sanitizePhysicsProfile({
    ...clonePhysicsProfile(profile),
    name: normalizedName,
  });

  return {
    id: createPresetId(),
    name: normalizedName,
    profile: nextProfile,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function renameUserPreset(
  preset: UserPreset,
  name: string,
  now: Date = new Date(),
): UserPreset {
  const normalizedName = normalizePresetName(name || preset.name);

  return {
    ...preset,
    name: normalizedName,
    updatedAt: now.toISOString(),
    profile: sanitizePhysicsProfile({
      ...clonePhysicsProfile(preset.profile),
      name: normalizedName,
    }),
  };
}

export function loadStoredUserPresets(): UserPreset[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(PRESET_STORAGE_KEY);

    if (!rawValue) {
      return [];
    }

    const parsedValue: unknown = JSON.parse(rawValue);
    return parseStoredPresetLibrary(parsedValue).userPresets;
  } catch {
    return [];
  }
}

export function saveStoredUserPresets(userPresets: UserPreset[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const library: StoredPresetLibrary = {
      version: 1,
      userPresets: userPresets
        .map((preset) => normalizeUserPreset(preset))
        .filter((preset): preset is UserPreset => preset !== null),
    };

    window.localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(library));
  } catch {
    // Ignore storage failures so the lab stays usable in restricted browsers.
  }
}

function parseStoredPresetLibrary(value: unknown): StoredPresetLibrary {
  if (!isRecord(value) || !Array.isArray(value.userPresets)) {
    return {
      version: 1,
      userPresets: [],
    };
  }

  return {
    version: 1,
    userPresets: value.userPresets
      .map((preset) => normalizeUserPreset(preset))
      .filter((preset): preset is UserPreset => preset !== null),
  };
}

function normalizeUserPreset(value: unknown): UserPreset | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = typeof value.id === "string" && value.id.trim() ? value.id : null;
  const createdAt =
    typeof value.createdAt === "string" && value.createdAt.trim()
      ? value.createdAt
      : null;
  const updatedAt =
    typeof value.updatedAt === "string" && value.updatedAt.trim()
      ? value.updatedAt
      : createdAt;
  const profile = coercePhysicsProfile(value.profile);

  if (!id || !createdAt || !updatedAt || !profile) {
    return null;
  }

  const name = normalizePresetName(
    typeof value.name === "string" && value.name.trim()
      ? value.name
      : profile.name,
  );

  return {
    id,
    name,
    profile: sanitizePhysicsProfile({
      ...clonePhysicsProfile(profile),
      name,
    }),
    createdAt,
    updatedAt,
  };
}

function coercePhysicsProfile(value: unknown): PhysicsProfile | null {
  if (!isRecord(value)) {
    return null;
  }

  const defaultProfile = createDefaultPhysicsProfile();
  const nextProfile = clonePhysicsProfile(defaultProfile);
  const body = readRecord(value.body);
  const horizontal = readRecord(value.horizontal);
  const vertical = readRecord(value.vertical);
  const forgiveness = readRecord(value.forgiveness);

  if (typeof value.name === "string") {
    nextProfile.name = value.name;
  }

  const tileSizePx = readFiniteNumber(value.tileSizePx);
  if (tileSizePx !== null) {
    nextProfile.tileSizePx = tileSizePx;
  }

  if (body) {
    assignFinite(body, "widthPx", (nextValue) => {
      nextProfile.body.widthPx = nextValue;
    });
    assignFinite(body, "heightPx", (nextValue) => {
      nextProfile.body.heightPx = nextValue;
    });
    assignFinite(body, "offsetXPx", (nextValue) => {
      nextProfile.body.offsetXPx = nextValue;
    });
    assignFinite(body, "offsetYPx", (nextValue) => {
      nextProfile.body.offsetYPx = nextValue;
    });
  }

  if (horizontal) {
    assignFinite(horizontal, "maxRunSpeed", (nextValue) => {
      nextProfile.horizontal.maxRunSpeed = nextValue;
    });
    assignFinite(horizontal, "groundAccel", (nextValue) => {
      nextProfile.horizontal.groundAccel = nextValue;
    });
    assignFinite(horizontal, "groundDecel", (nextValue) => {
      nextProfile.horizontal.groundDecel = nextValue;
    });
    assignFinite(horizontal, "turnAccel", (nextValue) => {
      nextProfile.horizontal.turnAccel = nextValue;
    });
    assignFinite(horizontal, "airAccel", (nextValue) => {
      nextProfile.horizontal.airAccel = nextValue;
    });
    assignFinite(horizontal, "airControlPercent", (nextValue) => {
      nextProfile.horizontal.airControlPercent = nextValue;
    });
  }

  if (vertical) {
    assignFinite(vertical, "jumpSpeed", (nextValue) => {
      nextProfile.vertical.jumpSpeed = nextValue;
    });
    assignFinite(vertical, "riseGravity", (nextValue) => {
      nextProfile.vertical.riseGravity = nextValue;
    });
    assignFinite(vertical, "fallGravity", (nextValue) => {
      nextProfile.vertical.fallGravity = nextValue;
    });
    assignFinite(vertical, "maxFallSpeed", (nextValue) => {
      nextProfile.vertical.maxFallSpeed = nextValue;
    });
    assignFinite(vertical, "jumpHoldTimeMs", (nextValue) => {
      nextProfile.vertical.jumpHoldTimeMs = nextValue;
    });
    assignFinite(vertical, "jumpHoldGravityMultiplier", (nextValue) => {
      nextProfile.vertical.jumpHoldGravityMultiplier = nextValue;
    });
    assignFinite(vertical, "jumpCutMultiplier", (nextValue) => {
      nextProfile.vertical.jumpCutMultiplier = nextValue;
    });
    assignFinite(vertical, "apexHangTimeMs", (nextValue) => {
      nextProfile.vertical.apexHangTimeMs = nextValue;
    });
    assignFinite(vertical, "apexHangVelocityThreshold", (nextValue) => {
      nextProfile.vertical.apexHangVelocityThreshold = nextValue;
    });
  }

  if (forgiveness) {
    assignFinite(forgiveness, "coyoteTimeMs", (nextValue) => {
      nextProfile.forgiveness.coyoteTimeMs = nextValue;
    });
    assignFinite(forgiveness, "jumpBufferMs", (nextValue) => {
      nextProfile.forgiveness.jumpBufferMs = nextValue;
    });
  }

  return sanitizePhysicsProfile(nextProfile);
}

function assignFinite<T extends Record<string, unknown>>(
  source: T,
  key: string,
  assignValue: (value: number) => void,
) {
  const nextValue = readFiniteNumber(source[key]);

  if (nextValue !== null) {
    assignValue(nextValue);
  }
}

function normalizePresetName(value: string) {
  return value.trim() || "Untitled preset";
}

function createPresetId() {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `preset-${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
}

function readFiniteNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readRecord(value: unknown) {
  return isRecord(value) ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
