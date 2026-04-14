import {
  calculateReferenceBehavior,
  type DerivedMetrics,
  type ReferenceBehavior,
  type ReferenceBehaviorScenario,
} from "@/game/metrics/derivedMetrics";
import {
  clonePhysicsProfile,
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

export type ExportSourceKind = "built-in" | "user" | "working";

export type ExportSourceMetadata = {
  kind: ExportSourceKind;
  presetId: string | null;
  presetName: string | null;
  modifiedFromSource: boolean;
};

export type ExportedDerivedMetrics = {
  calculationMethod: DerivedMetrics["calculationMethod"];
  fixedStepSec: number;
  timeToApexSec: number;
  totalAirtimeSec: number;
  maxJumpHeightPx: number;
  maxJumpHeightTiles: number;
  standingJumpDistancePx: number;
  standingJumpDistanceTiles: number;
  runningJumpDistancePx: number;
  runningJumpDistanceTiles: number;
  brakingDistancePx: number;
  brakingDistanceTiles: number;
};

export type PhysicsLabExportV2 = {
  exportVersion: 2;
  exportedAt: string;
  source: ExportSourceMetadata;
  profile: PhysicsProfile;
  derivedMetrics: ExportedDerivedMetrics;
  referenceBehavior: ReferenceBehavior;
};

export function createPhysicsLabExport(options: {
  profile: PhysicsProfile;
  metrics: DerivedMetrics;
  source: ExportSourceMetadata;
  exportedAt?: Date;
}): PhysicsLabExportV2 {
  const sanitizedProfile = sanitizePhysicsProfile(clonePhysicsProfile(options.profile));

  return {
    exportVersion: 2,
    exportedAt: (options.exportedAt ?? new Date()).toISOString(),
    source: options.source,
    profile: sanitizedProfile,
    derivedMetrics: toExportedDerivedMetrics(options.metrics),
    referenceBehavior: calculateReferenceBehavior(sanitizedProfile),
  };
}

export function serializePhysicsLabExport(exportPayload: PhysicsLabExportV2) {
  return JSON.stringify(exportPayload, null, 2);
}

export function formatPhysicsLabDesignSummary(exportPayload: PhysicsLabExportV2) {
  const { profile, derivedMetrics, referenceBehavior, source } = exportPayload;

  return [
    "Platform Physics Tweaker - Export v2",
    `Exported: ${formatTimestamp(exportPayload.exportedAt)}`,
    `Profile: ${profile.name}`,
    `Source: ${formatSourceLabel(source)}`,
    "",
    "Movement",
    `- Max run speed: ${Math.round(profile.horizontal.maxRunSpeed)} px/s`,
    `- Ground acceleration: ${Math.round(profile.horizontal.groundAccel)} px/s^2`,
    `- Ground deceleration: ${Math.round(profile.horizontal.groundDecel)} px/s^2`,
    `- Turn acceleration: ${Math.round(profile.horizontal.turnAccel)} px/s^2`,
    `- Air acceleration: ${Math.round(profile.horizontal.airAccel)} px/s^2`,
    `- Air control: ${Math.round(profile.horizontal.airControlPercent * 100)}%`,
    "",
    "Jump and fall",
    `- Jump speed: ${Math.round(profile.vertical.jumpSpeed)} px/s`,
    `- Rise gravity: ${Math.round(profile.vertical.riseGravity)} px/s^2`,
    `- Fall gravity: ${Math.round(profile.vertical.fallGravity)} px/s^2`,
    `- Max fall speed: ${Math.round(profile.vertical.maxFallSpeed)} px/s`,
    `- Jump hold duration: ${Math.round(profile.vertical.jumpHoldTimeMs)} ms`,
    `- Jump hold gravity multiplier: ${formatScalar(
      profile.vertical.jumpHoldGravityMultiplier,
    )}`,
    `- Jump cut multiplier: ${formatScalar(profile.vertical.jumpCutMultiplier)}`,
    `- Apex hang time: ${Math.round(profile.vertical.apexHangTimeMs)} ms`,
    `- Apex hang velocity threshold: ${Math.round(
      profile.vertical.apexHangVelocityThreshold,
    )} px/s`,
    "",
    "Forgiveness",
    `- Coyote time: ${Math.round(profile.forgiveness.coyoteTimeMs)} ms`,
    `- Jump buffer: ${Math.round(profile.forgiveness.jumpBufferMs)} ms`,
    "",
    "Body",
    `- Collider size: ${Math.round(profile.body.widthPx)} x ${Math.round(
      profile.body.heightPx,
    )} px`,
    `- Collider offset: ${Math.round(profile.body.offsetXPx)} x, ${Math.round(
      profile.body.offsetYPx,
    )} y`,
    "",
    "Derived metrics",
    `- Time to apex: ${formatSeconds(derivedMetrics.timeToApexSec)}`,
    `- Total airtime: ${formatSeconds(derivedMetrics.totalAirtimeSec)}`,
    `- Estimated max jump height: ${formatDistance(
      derivedMetrics.maxJumpHeightPx,
      derivedMetrics.maxJumpHeightTiles,
    )}`,
    `- Estimated standing jump distance: ${formatDistance(
      derivedMetrics.standingJumpDistancePx,
      derivedMetrics.standingJumpDistanceTiles,
    )}`,
    `- Estimated running jump distance: ${formatDistance(
      derivedMetrics.runningJumpDistancePx,
      derivedMetrics.runningJumpDistanceTiles,
    )}`,
    `- Estimated flat-ground grounded braking distance: ${formatDistance(
      derivedMetrics.brakingDistancePx,
      derivedMetrics.brakingDistanceTiles,
    )}`,
    "",
    "Reference behavior",
    "- This export now includes reference scenarios and trajectory samples in JSON.",
    ...referenceBehavior.scenarios.map((scenario) =>
      formatScenarioSummaryLine(scenario),
    ),
    "",
    "Matching checklist",
    ...referenceBehavior.matchingChecklist.map((check) => `- ${check}`),
    "",
    "Notes",
    "- Derived metrics and reference scenarios are simulated from the active profile using a fixed-step export model.",
    "- Trajectory samples are estimates for standard flat-ground cases, not direct course telemetry.",
  ].join("\n");
}

export function createExportFileBaseName(profileName: string) {
  const slug = profileName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug ? `${slug}-physics-profile` : "physics-profile";
}

function toExportedDerivedMetrics(
  metrics: DerivedMetrics,
): ExportedDerivedMetrics {
  return {
    calculationMethod: metrics.calculationMethod,
    fixedStepSec: metrics.fixedStepSec,
    timeToApexSec: metrics.timeToApexSec,
    totalAirtimeSec: metrics.totalAirtimeSec,
    maxJumpHeightPx: metrics.maxJumpHeightPx,
    maxJumpHeightTiles: metrics.maxJumpHeightTiles,
    standingJumpDistancePx: metrics.standingJumpDistancePx,
    standingJumpDistanceTiles: metrics.standingJumpDistanceTiles,
    runningJumpDistancePx: metrics.runningJumpDistancePx,
    runningJumpDistanceTiles: metrics.runningJumpDistanceTiles,
    brakingDistancePx: metrics.brakingDistancePx,
    brakingDistanceTiles: metrics.brakingDistanceTiles,
  };
}

function formatScenarioSummaryLine(scenario: ReferenceBehaviorScenario) {
  switch (scenario.id) {
    case "standingFullHoldJump":
      return `- Standing full-hold jump: peak ${formatOutcomeDistance(
        scenario.outcome.maxHeightPx,
        scenario.outcome.maxHeightTiles,
      )}, airtime ${formatOptionalSeconds(scenario.outcome.totalAirtimeSec)}.`;
    case "tapJump":
      return `- Tap jump: peak ${formatOutcomeDistance(
        scenario.outcome.maxHeightPx,
        scenario.outcome.maxHeightTiles,
      )}, airtime ${formatOptionalSeconds(scenario.outcome.totalAirtimeSec)}.`;
    case "runningFullHoldJump":
      return `- Running full-hold jump: reach ${formatOutcomeDistance(
        scenario.outcome.landingDistancePx,
        scenario.outcome.landingDistanceTiles,
      )}, airtime ${formatOptionalSeconds(scenario.outcome.totalAirtimeSec)}.`;
    case "brakeFromFullRunSpeed":
      return `- Brake from full run speed: stop in ${formatOutcomeDistance(
        scenario.outcome.brakingDistancePx,
        scenario.outcome.brakingDistanceTiles,
      )} over ${formatOptionalSeconds(scenario.outcome.durationSec)}.`;
    default:
      return `- ${scenario.description}`;
  }
}

function formatSourceLabel(source: ExportSourceMetadata) {
  const baseLabel =
    source.kind === "built-in"
      ? `Starter preset${source.presetName ? ` (${source.presetName})` : ""}`
      : source.kind === "user"
        ? `Saved local preset${source.presetName ? ` (${source.presetName})` : ""}`
        : "Working live profile";

  return source.modifiedFromSource ? `${baseLabel}, modified in lab` : baseLabel;
}

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDistance(valuePx: number, valueTiles: number) {
  return `${Math.round(valuePx)} px (${valueTiles.toFixed(2)} tiles)`;
}

function formatOutcomeDistance(
  valuePx?: number,
  valueTiles?: number,
) {
  if (typeof valuePx !== "number" || typeof valueTiles !== "number") {
    return "n/a";
  }

  return formatDistance(valuePx, valueTiles);
}

function formatSeconds(valueSeconds: number) {
  return `${valueSeconds.toFixed(2)} s`;
}

function formatOptionalSeconds(valueSeconds?: number) {
  if (typeof valueSeconds !== "number") {
    return "n/a";
  }

  return formatSeconds(valueSeconds);
}

function formatScalar(value: number) {
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
