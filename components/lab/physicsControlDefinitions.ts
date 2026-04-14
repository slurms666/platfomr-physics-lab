import {
  clonePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

export type PhysicsControlGroupId =
  | "movement"
  | "jumpFall"
  | "forgiveness";

export type PhysicsControlGroupDefinition = {
  id: PhysicsControlGroupId;
  title: string;
  description: string;
};

export type PhysicsControlDefinition = {
  id: string;
  group: PhysicsControlGroupId;
  label: string;
  hint: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  getValue: (profile: PhysicsProfile) => number;
  setValue: (profile: PhysicsProfile, value: number) => PhysicsProfile;
};

export const physicsControlGroups: PhysicsControlGroupDefinition[] = [
  {
    id: "movement",
    title: "Movement",
    description: "Top speed, stopping, turning, and air steering.",
  },
  {
    id: "jumpFall",
    title: "Jump / fall",
    description: "Jump launch, gravity, hold, cut, and apex timing.",
  },
  {
    id: "forgiveness",
    title: "Feel / forgiveness",
    description: "Timing windows that make jumps easier to land.",
  },
];

export const physicsControls: PhysicsControlDefinition[] = [
  {
    id: "maxRunSpeed",
    group: "movement",
    label: "Max run speed",
    hint: "Top horizontal speed while moving.",
    unit: "px/s",
    min: 40,
    max: 900,
    step: 1,
    getValue: (profile) => profile.horizontal.maxRunSpeed,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.maxRunSpeed = clampValue(value, 40, 900);
      return next;
    },
  },
  {
    id: "groundAccel",
    group: "movement",
    label: "Ground acceleration",
    hint: "How quickly speed builds while running on the ground.",
    unit: "px/s^2",
    min: 200,
    max: 24000,
    step: 10,
    getValue: (profile) => profile.horizontal.groundAccel,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.groundAccel = clampValue(value, 200, 24000);
      return next;
    },
  },
  {
    id: "groundDecel",
    group: "movement",
    label: "Ground deceleration",
    hint: "How quickly the player stops after you release movement.",
    unit: "px/s^2",
    min: 200,
    max: 28000,
    step: 10,
    getValue: (profile) => profile.horizontal.groundDecel,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.groundDecel = clampValue(value, 200, 28000);
      return next;
    },
  },
  {
    id: "turnAccel",
    group: "movement",
    label: "Turn acceleration",
    hint: "How sharply the player reverses direction on the ground.",
    unit: "px/s^2",
    min: 200,
    max: 32000,
    step: 10,
    getValue: (profile) => profile.horizontal.turnAccel,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.turnAccel = clampValue(value, 200, 32000);
      return next;
    },
  },
  {
    id: "airAccel",
    group: "movement",
    label: "Air acceleration",
    hint: "Base steering strength while airborne.",
    unit: "px/s^2",
    min: 0,
    max: 20000,
    step: 10,
    getValue: (profile) => profile.horizontal.airAccel,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.airAccel = clampValue(value, 0, 20000);
      return next;
    },
  },
  {
    id: "airControlPercent",
    group: "movement",
    label: "Air control",
    hint: "Air steering strength shown as a percentage.",
    unit: "%",
    min: 0,
    max: 100,
    step: 1,
    getValue: (profile) => profile.horizontal.airControlPercent * 100,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.horizontal.airControlPercent = clampValue(value / 100, 0, 1);
      return next;
    },
  },
  {
    id: "jumpSpeed",
    group: "jumpFall",
    label: "Jump launch speed",
    hint: "Initial upward speed when a jump starts.",
    unit: "px/s",
    min: 60,
    max: 1600,
    step: 1,
    getValue: (profile) => profile.vertical.jumpSpeed,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.jumpSpeed = clampValue(value, 60, 1600);
      return next;
    },
  },
  {
    id: "riseGravity",
    group: "jumpFall",
    label: "Rise gravity",
    hint: "Gravity while the player is still moving upward.",
    unit: "px/s^2",
    min: 100,
    max: 12000,
    step: 10,
    getValue: (profile) => profile.vertical.riseGravity,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.riseGravity = clampValue(value, 100, 12000);
      return next;
    },
  },
  {
    id: "fallGravity",
    group: "jumpFall",
    label: "Fall gravity",
    hint: "Gravity once the player starts descending.",
    unit: "px/s^2",
    min: 100,
    max: 16000,
    step: 10,
    getValue: (profile) => profile.vertical.fallGravity,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.fallGravity = clampValue(value, 100, 16000);
      return next;
    },
  },
  {
    id: "maxFallSpeed",
    group: "jumpFall",
    label: "Max fall speed",
    hint: "Downward speed cap while falling.",
    unit: "px/s",
    min: 40,
    max: 3200,
    step: 1,
    getValue: (profile) => profile.vertical.maxFallSpeed,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.maxFallSpeed = clampValue(value, 40, 3200);
      return next;
    },
  },
  {
    id: "jumpCutMultiplier",
    group: "jumpFall",
    label: "Jump cut",
    hint: "Lower values make short hops stronger when jump is released early.",
    unit: "multiplier",
    min: 0,
    max: 1,
    step: 0.01,
    getValue: (profile) => profile.vertical.jumpCutMultiplier,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.jumpCutMultiplier = clampValue(value, 0, 1);
      return next;
    },
  },
  {
    id: "jumpHoldTimeMs",
    group: "jumpFall",
    label: "Jump hold window",
    hint: "How long holding jump preserves the full-height jump.",
    unit: "ms",
    min: 0,
    max: 300,
    step: 1,
    getValue: (profile) => profile.vertical.jumpHoldTimeMs,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.jumpHoldTimeMs = clampValue(value, 0, 300);
      return next;
    },
  },
  {
    id: "apexHangTimeMs",
    group: "jumpFall",
    label: "Apex hang",
    hint: "Brief pause near the top of the jump arc.",
    unit: "ms",
    min: 0,
    max: 200,
    step: 1,
    getValue: (profile) => profile.vertical.apexHangTimeMs,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.vertical.apexHangTimeMs = clampValue(value, 0, 200);
      return next;
    },
  },
  {
    id: "coyoteTimeMs",
    group: "forgiveness",
    label: "Coyote time",
    hint: "Extra time to jump after leaving the ground.",
    unit: "ms",
    min: 0,
    max: 250,
    step: 1,
    getValue: (profile) => profile.forgiveness.coyoteTimeMs,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.forgiveness.coyoteTimeMs = clampValue(value, 0, 250);
      return next;
    },
  },
  {
    id: "jumpBufferMs",
    group: "forgiveness",
    label: "Jump buffer",
    hint: "Queues jump input shortly before landing.",
    unit: "ms",
    min: 0,
    max: 250,
    step: 1,
    getValue: (profile) => profile.forgiveness.jumpBufferMs,
    setValue: (profile, value) => {
      const next = clonePhysicsProfile(profile);
      next.forgiveness.jumpBufferMs = clampValue(value, 0, 250);
      return next;
    },
  },
];

function clampValue(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
