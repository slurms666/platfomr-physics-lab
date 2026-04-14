import {
  createDefaultPhysicsProfile,
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

export type BuiltInPreset = {
  id: "tight" | "floaty" | "heavy" | "forgiving" | "fast-runner";
  name: string;
  description: string;
  profile: PhysicsProfile;
};

export const builtInPresets: BuiltInPreset[] = [
  createBuiltInPreset(
    "tight",
    "Tight",
    "Shorter hop, faster stopping, and sharper direction changes.",
    (profile) => {
      profile.horizontal.maxRunSpeed = 230;
      profile.horizontal.groundAccel = 3600;
      profile.horizontal.groundDecel = 5200;
      profile.horizontal.turnAccel = 6800;
      profile.horizontal.airAccel = 1400;
      profile.horizontal.airControlPercent = 0.72;

      profile.vertical.jumpSpeed = 480;
      profile.vertical.riseGravity = 2200;
      profile.vertical.fallGravity = 3200;
      profile.vertical.maxFallSpeed = 1300;
      profile.vertical.jumpHoldTimeMs = 35;
      profile.vertical.jumpHoldGravityMultiplier = 0.7;
      profile.vertical.jumpCutMultiplier = 0.28;
      profile.vertical.apexHangTimeMs = 0;

      profile.forgiveness.coyoteTimeMs = 35;
      profile.forgiveness.jumpBufferMs = 45;
    },
  ),
  createBuiltInPreset(
    "floaty",
    "Floaty",
    "Longer airtime, softer rise gravity, and more air steering.",
    (profile) => {
      profile.horizontal.maxRunSpeed = 220;
      profile.horizontal.groundAccel = 1900;
      profile.horizontal.groundDecel = 2200;
      profile.horizontal.turnAccel = 2800;
      profile.horizontal.airAccel = 1800;
      profile.horizontal.airControlPercent = 0.96;

      profile.vertical.jumpSpeed = 580;
      profile.vertical.riseGravity = 900;
      profile.vertical.fallGravity = 1200;
      profile.vertical.maxFallSpeed = 760;
      profile.vertical.jumpHoldTimeMs = 160;
      profile.vertical.jumpHoldGravityMultiplier = 0.32;
      profile.vertical.jumpCutMultiplier = 0.74;
      profile.vertical.apexHangTimeMs = 36;

      profile.forgiveness.coyoteTimeMs = 70;
      profile.forgiveness.jumpBufferMs = 80;
    },
  ),
  createBuiltInPreset(
    "heavy",
    "Heavy",
    "Sharper falls, lower air authority, and a firmer grounded feel.",
    (profile) => {
      profile.horizontal.maxRunSpeed = 240;
      profile.horizontal.groundAccel = 2600;
      profile.horizontal.groundDecel = 4400;
      profile.horizontal.turnAccel = 5200;
      profile.horizontal.airAccel = 1000;
      profile.horizontal.airControlPercent = 0.5;

      profile.vertical.jumpSpeed = 500;
      profile.vertical.riseGravity = 2300;
      profile.vertical.fallGravity = 4000;
      profile.vertical.maxFallSpeed = 1600;
      profile.vertical.jumpHoldTimeMs = 24;
      profile.vertical.jumpHoldGravityMultiplier = 0.8;
      profile.vertical.jumpCutMultiplier = 0.34;
      profile.vertical.apexHangTimeMs = 0;

      profile.forgiveness.coyoteTimeMs = 30;
      profile.forgiveness.jumpBufferMs = 36;
    },
  ),
  createBuiltInPreset(
    "forgiving",
    "Forgiving",
    "Extra buffer, coyote time, and hang for easier landings and recoveries.",
    (profile) => {
      profile.horizontal.maxRunSpeed = 250;
      profile.horizontal.groundAccel = 2400;
      profile.horizontal.groundDecel = 3400;
      profile.horizontal.turnAccel = 4200;
      profile.horizontal.airAccel = 1700;
      profile.horizontal.airControlPercent = 1;

      profile.vertical.jumpSpeed = 560;
      profile.vertical.riseGravity = 1350;
      profile.vertical.fallGravity = 1650;
      profile.vertical.maxFallSpeed = 920;
      profile.vertical.jumpHoldTimeMs = 140;
      profile.vertical.jumpHoldGravityMultiplier = 0.48;
      profile.vertical.jumpCutMultiplier = 0.62;
      profile.vertical.apexHangTimeMs = 28;

      profile.forgiveness.coyoteTimeMs = 145;
      profile.forgiveness.jumpBufferMs = 160;
    },
  ),
  createBuiltInPreset(
    "fast-runner",
    "Fast runner",
    "Higher top speed and acceleration for faster-paced movement tests.",
    (profile) => {
      profile.horizontal.maxRunSpeed = 520;
      profile.horizontal.groundAccel = 9800;
      profile.horizontal.groundDecel = 7600;
      profile.horizontal.turnAccel = 11800;
      profile.horizontal.airAccel = 5200;
      profile.horizontal.airControlPercent = 0.92;

      profile.vertical.jumpSpeed = 680;
      profile.vertical.riseGravity = 2100;
      profile.vertical.fallGravity = 2600;
      profile.vertical.maxFallSpeed = 1600;
      profile.vertical.jumpHoldTimeMs = 70;
      profile.vertical.jumpHoldGravityMultiplier = 0.52;
      profile.vertical.jumpCutMultiplier = 0.52;
      profile.vertical.apexHangTimeMs = 0;

      profile.forgiveness.coyoteTimeMs = 55;
      profile.forgiveness.jumpBufferMs = 70;
    },
  ),
];

export function getBuiltInPreset(presetId: string) {
  return builtInPresets.find((preset) => preset.id === presetId) ?? null;
}

function createBuiltInPreset(
  id: BuiltInPreset["id"],
  name: string,
  description: string,
  mutateProfile: (profile: PhysicsProfile) => void,
): BuiltInPreset {
  const profile = createDefaultPhysicsProfile();

  mutateProfile(profile);
  profile.name = name;

  return {
    id,
    name,
    description,
    profile: sanitizePhysicsProfile(profile),
  };
}
