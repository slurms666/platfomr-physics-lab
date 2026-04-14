export type PhysicsProfile = {
  version: 1;
  name: string;
  tileSizePx: number;
  body: {
    widthPx: number;
    heightPx: number;
    offsetXPx: number;
    offsetYPx: number;
  };
  horizontal: {
    maxRunSpeed: number;
    groundAccel: number;
    groundDecel: number;
    turnAccel: number;
    airAccel: number;
    airControlPercent: number;
  };
  vertical: {
    jumpSpeed: number;
    riseGravity: number;
    fallGravity: number;
    maxFallSpeed: number;
    jumpHoldTimeMs: number;
    jumpHoldGravityMultiplier: number;
    jumpCutMultiplier: number;
    apexHangTimeMs: number;
    apexHangVelocityThreshold: number;
  };
  forgiveness: {
    coyoteTimeMs: number;
    jumpBufferMs: number;
  };
};

export function createDefaultPhysicsProfile(): PhysicsProfile {
  return {
    version: 1,
    name: "Default",
    tileSizePx: 16,
    body: {
      // These preserve the Stage 01 collision footprint until body controls exist.
      widthPx: 28,
      heightPx: 40,
      offsetXPx: 0,
      offsetYPx: 0,
    },
    horizontal: {
      maxRunSpeed: 260,
      groundAccel: 2200,
      groundDecel: 3000,
      turnAccel: 3400,
      airAccel: 1400,
      airControlPercent: 1,
    },
    vertical: {
      jumpSpeed: 520,
      riseGravity: 1500,
      fallGravity: 1500,
      maxFallSpeed: 900,
      jumpHoldTimeMs: 0,
      jumpHoldGravityMultiplier: 0.55,
      jumpCutMultiplier: 1,
      apexHangTimeMs: 0,
      apexHangVelocityThreshold: 20,
    },
    forgiveness: {
      coyoteTimeMs: 0,
      jumpBufferMs: 0,
    },
  };
}

export function clonePhysicsProfile(profile: PhysicsProfile): PhysicsProfile {
  return {
    version: 1,
    name: profile.name,
    tileSizePx: profile.tileSizePx,
    body: { ...profile.body },
    horizontal: { ...profile.horizontal },
    vertical: { ...profile.vertical },
    forgiveness: { ...profile.forgiveness },
  };
}

export function sanitizePhysicsProfile(profile: PhysicsProfile): PhysicsProfile {
  return {
    version: 1,
    name: profile.name.trim() || "Default",
    tileSizePx: ensureMinimum(profile.tileSizePx, 1, 16),
    body: {
      widthPx: clampFinite(profile.body.widthPx, 8, 64, 28),
      heightPx: clampFinite(profile.body.heightPx, 8, 64, 40),
      offsetXPx: clampFinite(profile.body.offsetXPx, -16, 16, 0),
      offsetYPx: clampFinite(profile.body.offsetYPx, -16, 16, 0),
    },
    horizontal: {
      maxRunSpeed: clampFinite(profile.horizontal.maxRunSpeed, 40, 900, 260),
      groundAccel: clampFinite(profile.horizontal.groundAccel, 200, 24000, 2200),
      groundDecel: clampFinite(profile.horizontal.groundDecel, 200, 28000, 3000),
      turnAccel: clampFinite(profile.horizontal.turnAccel, 200, 32000, 3400),
      airAccel: clampFinite(profile.horizontal.airAccel, 0, 20000, 1400),
      airControlPercent: clampFinite(profile.horizontal.airControlPercent, 0, 1, 1),
    },
    vertical: {
      jumpSpeed: clampFinite(profile.vertical.jumpSpeed, 60, 1600, 520),
      riseGravity: clampFinite(profile.vertical.riseGravity, 100, 12000, 1500),
      fallGravity: clampFinite(profile.vertical.fallGravity, 100, 16000, 1500),
      maxFallSpeed: clampFinite(profile.vertical.maxFallSpeed, 40, 3200, 900),
      jumpHoldTimeMs: clampFinite(profile.vertical.jumpHoldTimeMs, 0, 300, 0),
      jumpHoldGravityMultiplier: clampFinite(
        profile.vertical.jumpHoldGravityMultiplier,
        0,
        1,
        0.55,
      ),
      jumpCutMultiplier: clampFinite(profile.vertical.jumpCutMultiplier, 0, 1, 1),
      apexHangTimeMs: clampFinite(profile.vertical.apexHangTimeMs, 0, 200, 0),
      apexHangVelocityThreshold: clampFinite(
        profile.vertical.apexHangVelocityThreshold,
        1,
        80,
        20,
      ),
    },
    forgiveness: {
      coyoteTimeMs: clampFinite(profile.forgiveness.coyoteTimeMs, 0, 250, 0),
      jumpBufferMs: clampFinite(profile.forgiveness.jumpBufferMs, 0, 250, 0),
    },
  };
}

function clampFinite(value: number, min: number, max: number, fallback: number) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(Math.max(value, min), max);
}

function ensureMinimum(value: number, min: number, fallback: number) {
  if (!Number.isFinite(value) || value < min) {
    return fallback;
  }

  return value;
}
