import {
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

const FIXED_STEP_SEC = 1 / 120;
const MAX_SIMULATION_TIME_SEC = 20;
const MAX_SIMULATION_STEPS = Math.ceil(
  MAX_SIMULATION_TIME_SEC / FIXED_STEP_SEC,
);
const BRAKING_STOP_THRESHOLD_PX_PER_SEC = 1;

export type JumpPreviewPoint = {
  xPx: number;
  heightPx: number;
};

export type ReferenceBehaviorSample = {
  timeSec: number;
  xPx: number;
  heightPx: number;
  velocityXPxPerSec: number;
  velocityYPxPerSec: number;
};

export type ReferenceBehaviorScenarioOutcome = {
  durationSec?: number;
  timeToApexSec?: number;
  totalAirtimeSec?: number;
  maxHeightPx?: number;
  maxHeightTiles?: number;
  landingDistancePx?: number;
  landingDistanceTiles?: number;
  brakingDistancePx?: number;
  brakingDistanceTiles?: number;
};

export type ReferenceBehaviorScenario = {
  id:
    | "standingFullHoldJump"
    | "tapJump"
    | "runningFullHoldJump"
    | "brakeFromFullRunSpeed";
  description: string;
  assumptions: string[];
  outcome: ReferenceBehaviorScenarioOutcome;
  samples: ReferenceBehaviorSample[];
};

export type ReferenceBehavior = {
  fixedStepSec: number;
  scenarios: ReferenceBehaviorScenario[];
  matchingChecklist: string[];
};

export type DerivedMetrics = {
  calculationMethod: "simulation";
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
  preview: {
    standingPath: JumpPreviewPoint[];
    runningPath: JumpPreviewPoint[];
  };
};

type JumpSimulationResult = {
  maxHeightPx: number;
  timeToApexSec: number;
  totalAirtimeSec: number;
  landingDistancePx: number;
  path: JumpPreviewPoint[];
  samples: ReferenceBehaviorSample[];
};

type BrakingSimulationResult = {
  brakingDistancePx: number;
  durationSec: number;
  samples: ReferenceBehaviorSample[];
};

type JumpSimulationState = {
  xPx: number;
  yPx: number;
  velocityXPxPerSec: number;
  velocityYPxPerSec: number;
  jumpElapsedSec: number;
  apexHangConsumed: boolean;
  apexHangRemainingSec: number;
  jumpCutConsumed: boolean;
};

const MATCHING_CHECKLIST = [
  "No hidden air drag when horizontal input is released in air.",
  "Use the same jump cut rule and release timing.",
  "Match coyote time and jump buffer windows exactly.",
  "Keep the same update order for input, jump checks, movement, and clamping.",
  "Use the same rise and fall gravity split.",
  "Measure braking from full run speed on flat ground after releasing input.",
  "Match jump hold and apex behavior when those values are enabled.",
] as const;

export function calculateDerivedMetrics(profile: PhysicsProfile): DerivedMetrics {
  const sanitizedProfile = sanitizePhysicsProfile(profile);
  const verticalJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: 0,
    horizontalInput: 0,
    jumpReleaseTimeSec: null,
    includePath: false,
    stopOnLanding: true,
  });
  const standingJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: 0,
    horizontalInput: 1,
    jumpReleaseTimeSec: null,
    includePath: true,
    stopOnLanding: true,
  });
  const runningJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: sanitizedProfile.horizontal.maxRunSpeed,
    horizontalInput: 1,
    jumpReleaseTimeSec: null,
    includePath: true,
    stopOnLanding: true,
  });
  const braking = simulateBrakingScenario(sanitizedProfile);

  return {
    calculationMethod: "simulation",
    fixedStepSec: FIXED_STEP_SEC,
    timeToApexSec: verticalJump.timeToApexSec,
    totalAirtimeSec: verticalJump.totalAirtimeSec,
    maxJumpHeightPx: verticalJump.maxHeightPx,
    maxJumpHeightTiles: toTiles(verticalJump.maxHeightPx, sanitizedProfile),
    standingJumpDistancePx: standingJump.landingDistancePx,
    standingJumpDistanceTiles: toTiles(
      standingJump.landingDistancePx,
      sanitizedProfile,
    ),
    runningJumpDistancePx: runningJump.landingDistancePx,
    runningJumpDistanceTiles: toTiles(
      runningJump.landingDistancePx,
      sanitizedProfile,
    ),
    brakingDistancePx: braking.brakingDistancePx,
    brakingDistanceTiles: toTiles(braking.brakingDistancePx, sanitizedProfile),
    preview: {
      standingPath: standingJump.path,
      runningPath: runningJump.path,
    },
  };
}

export function calculateReferenceBehavior(
  profile: PhysicsProfile,
): ReferenceBehavior {
  const sanitizedProfile = sanitizePhysicsProfile(profile);
  const standingFullHoldJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: 0,
    horizontalInput: 0,
    jumpReleaseTimeSec: null,
    includePath: false,
    stopOnLanding: true,
  });
  const tapJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: 0,
    horizontalInput: 0,
    jumpReleaseTimeSec: FIXED_STEP_SEC,
    includePath: false,
    stopOnLanding: true,
  });
  const runningFullHoldJump = simulateJumpScenario(sanitizedProfile, {
    initialVelocityXPxPerSec: sanitizedProfile.horizontal.maxRunSpeed,
    horizontalInput: 1,
    jumpReleaseTimeSec: null,
    includePath: false,
    stopOnLanding: true,
  });
  const brakeFromFullRunSpeed = simulateBrakingScenario(sanitizedProfile);

  return {
    fixedStepSec: FIXED_STEP_SEC,
    scenarios: [
      {
        id: "standingFullHoldJump",
        description:
          "Jump from a grounded standstill with no horizontal input while holding jump for the full hold window.",
        assumptions: [
          "Start on flat ground at x=0, y=0.",
          "No horizontal input is applied during the jump.",
          "Jump is held until the hold window ends.",
          "No obstacles, slopes, or moving platforms are present.",
        ],
        outcome: {
          durationSec: standingFullHoldJump.totalAirtimeSec,
          timeToApexSec: standingFullHoldJump.timeToApexSec,
          totalAirtimeSec: standingFullHoldJump.totalAirtimeSec,
          maxHeightPx: standingFullHoldJump.maxHeightPx,
          maxHeightTiles: toTiles(
            standingFullHoldJump.maxHeightPx,
            sanitizedProfile,
          ),
          landingDistancePx: standingFullHoldJump.landingDistancePx,
          landingDistanceTiles: toTiles(
            standingFullHoldJump.landingDistancePx,
            sanitizedProfile,
          ),
        },
        samples: standingFullHoldJump.samples,
      },
      {
        id: "tapJump",
        description:
          "Jump from a grounded standstill, then release jump on the next simulation step to show the short-hop trajectory.",
        assumptions: [
          "Start on flat ground at x=0, y=0.",
          "No horizontal input is applied during the jump.",
          `Jump is released after one ${formatFixedStepMs()} ms simulation step.`,
          "No obstacles, slopes, or moving platforms are present.",
        ],
        outcome: {
          durationSec: tapJump.totalAirtimeSec,
          timeToApexSec: tapJump.timeToApexSec,
          totalAirtimeSec: tapJump.totalAirtimeSec,
          maxHeightPx: tapJump.maxHeightPx,
          maxHeightTiles: toTiles(tapJump.maxHeightPx, sanitizedProfile),
          landingDistancePx: tapJump.landingDistancePx,
          landingDistanceTiles: toTiles(
            tapJump.landingDistancePx,
            sanitizedProfile,
          ),
        },
        samples: tapJump.samples,
      },
      {
        id: "runningFullHoldJump",
        description:
          "Jump while already moving at full run speed and keep horizontal input held through a full-hold jump.",
        assumptions: [
          "Start on flat ground at x=0, y=0.",
          `Initial horizontal speed is ${Math.round(
            sanitizedProfile.horizontal.maxRunSpeed,
          )} px/s.`,
          "Horizontal input stays held toward the jump direction until landing.",
          "Jump is held until the hold window ends.",
        ],
        outcome: {
          durationSec: runningFullHoldJump.totalAirtimeSec,
          timeToApexSec: runningFullHoldJump.timeToApexSec,
          totalAirtimeSec: runningFullHoldJump.totalAirtimeSec,
          maxHeightPx: runningFullHoldJump.maxHeightPx,
          maxHeightTiles: toTiles(
            runningFullHoldJump.maxHeightPx,
            sanitizedProfile,
          ),
          landingDistancePx: runningFullHoldJump.landingDistancePx,
          landingDistanceTiles: toTiles(
            runningFullHoldJump.landingDistancePx,
            sanitizedProfile,
          ),
        },
        samples: runningFullHoldJump.samples,
      },
      {
        id: "brakeFromFullRunSpeed",
        description:
          "Release horizontal input from full grounded run speed on flat ground and measure stopping behavior.",
        assumptions: [
          "Start on flat ground at x=0 with no slope or collision interruption.",
          `Initial horizontal speed is ${Math.round(
            sanitizedProfile.horizontal.maxRunSpeed,
          )} px/s.`,
          "Horizontal input is released immediately and remains neutral.",
          `Stop threshold is ${BRAKING_STOP_THRESHOLD_PX_PER_SEC} px/s.`,
        ],
        outcome: {
          durationSec: brakeFromFullRunSpeed.durationSec,
          brakingDistancePx: brakeFromFullRunSpeed.brakingDistancePx,
          brakingDistanceTiles: toTiles(
            brakeFromFullRunSpeed.brakingDistancePx,
            sanitizedProfile,
          ),
        },
        samples: brakeFromFullRunSpeed.samples,
      },
    ],
    matchingChecklist: [...MATCHING_CHECKLIST],
  };
}

function simulateJumpScenario(
  profile: PhysicsProfile,
  options: {
    initialVelocityXPxPerSec: number;
    horizontalInput: -1 | 0 | 1;
    jumpReleaseTimeSec: number | null;
    includePath: boolean;
    stopOnLanding: boolean;
  },
): JumpSimulationResult {
  const state: JumpSimulationState = {
    xPx: 0,
    yPx: 0,
    velocityXPxPerSec: options.initialVelocityXPxPerSec,
    velocityYPxPerSec: -profile.vertical.jumpSpeed,
    jumpElapsedSec: 0,
    apexHangConsumed: false,
    apexHangRemainingSec: 0,
    jumpCutConsumed: false,
  };
  const previewPath: JumpPreviewPoint[] = [{ xPx: 0, heightPx: 0 }];
  const samples: ReferenceBehaviorSample[] = [
    createReferenceSample(0, state.xPx, state.yPx, state.velocityXPxPerSec, state.velocityYPxPerSec),
  ];

  let maxHeightPx = 0;
  let timeToApexSec = 0;
  let landingDistancePx = 0;
  let elapsedSec = 0;

  for (let step = 0; step < MAX_SIMULATION_STEPS; step += 1) {
    const isGroundedForControl = step === 0;

    state.velocityXPxPerSec = resolveHorizontalVelocity(
      profile,
      state.velocityXPxPerSec,
      options.horizontalInput,
      isGroundedForControl,
      FIXED_STEP_SEC,
    );

    advanceVerticalState(
      profile,
      state,
      FIXED_STEP_SEC,
      options.jumpReleaseTimeSec !== null &&
        elapsedSec >= options.jumpReleaseTimeSec,
    );

    state.xPx += state.velocityXPxPerSec * FIXED_STEP_SEC;
    state.yPx += state.velocityYPxPerSec * FIXED_STEP_SEC;
    elapsedSec += FIXED_STEP_SEC;

    const currentHeightPx = Math.max(0, -state.yPx);

    if (currentHeightPx > maxHeightPx) {
      maxHeightPx = currentHeightPx;
      timeToApexSec = elapsedSec;
    }

    if (options.includePath) {
      previewPath.push({
        xPx: Math.abs(state.xPx),
        heightPx: currentHeightPx,
      });
    }

    samples.push(
      createReferenceSample(
        elapsedSec,
        state.xPx,
        state.yPx,
        state.velocityXPxPerSec,
        state.velocityYPxPerSec,
      ),
    );

    if (options.stopOnLanding && state.yPx >= 0 && state.velocityYPxPerSec >= 0) {
      landingDistancePx = Math.abs(state.xPx);

      if (options.includePath) {
        previewPath.push({
          xPx: landingDistancePx,
          heightPx: 0,
        });
      }

      break;
    }
  }

  return {
    maxHeightPx,
    timeToApexSec,
    totalAirtimeSec: elapsedSec,
    landingDistancePx,
    path: previewPath,
    samples,
  };
}

function simulateBrakingScenario(profile: PhysicsProfile): BrakingSimulationResult {
  let distancePx = 0;
  let velocityXPxPerSec = profile.horizontal.maxRunSpeed;
  let elapsedSec = 0;
  const samples: ReferenceBehaviorSample[] = [
    createReferenceSample(0, 0, 0, velocityXPxPerSec, 0),
  ];

  for (let step = 0; step < MAX_SIMULATION_STEPS; step += 1) {
    velocityXPxPerSec = moveToward(
      velocityXPxPerSec,
      0,
      profile.horizontal.groundDecel * FIXED_STEP_SEC,
    );
    distancePx += velocityXPxPerSec * FIXED_STEP_SEC;
    elapsedSec += FIXED_STEP_SEC;

    samples.push(
      createReferenceSample(
        elapsedSec,
        distancePx,
        0,
        velocityXPxPerSec,
        0,
      ),
    );

    if (Math.abs(velocityXPxPerSec) <= BRAKING_STOP_THRESHOLD_PX_PER_SEC) {
      break;
    }
  }

  return {
    brakingDistancePx: Math.max(0, distancePx),
    durationSec: elapsedSec,
    samples,
  };
}

function advanceVerticalState(
  profile: PhysicsProfile,
  state: JumpSimulationState,
  deltaSeconds: number,
  jumpReleased: boolean,
) {
  if (
    jumpReleased &&
    !state.jumpCutConsumed &&
    state.velocityYPxPerSec < 0
  ) {
    state.velocityYPxPerSec =
      state.velocityYPxPerSec * profile.vertical.jumpCutMultiplier;
    state.jumpCutConsumed = true;
  }

  if (state.apexHangRemainingSec > 0) {
    state.apexHangRemainingSec = Math.max(
      0,
      state.apexHangRemainingSec - deltaSeconds,
    );
    state.velocityYPxPerSec = 0;
    return;
  }

  state.jumpElapsedSec += deltaSeconds;

  const jumpHoldWindowSec = msToSec(profile.vertical.jumpHoldTimeMs);
  const holdActive =
    !jumpReleased &&
    state.velocityYPxPerSec < 0 &&
    jumpHoldWindowSec > 0 &&
    state.jumpElapsedSec <= jumpHoldWindowSec;

  if (state.velocityYPxPerSec < 0) {
    const apexHangDurationSec = msToSec(profile.vertical.apexHangTimeMs);

    if (
      apexHangDurationSec > 0 &&
      !holdActive &&
      !state.apexHangConsumed &&
      Math.abs(state.velocityYPxPerSec) <=
        profile.vertical.apexHangVelocityThreshold
    ) {
      state.apexHangConsumed = true;
      state.apexHangRemainingSec = apexHangDurationSec;
      state.velocityYPxPerSec = 0;
      return;
    }

    const riseGravityPxPerSecSq = holdActive
      ? profile.vertical.riseGravity *
        profile.vertical.jumpHoldGravityMultiplier
      : profile.vertical.riseGravity;

    state.velocityYPxPerSec += riseGravityPxPerSecSq * deltaSeconds;
    return;
  }

  state.velocityYPxPerSec += profile.vertical.fallGravity * deltaSeconds;
  state.velocityYPxPerSec = Math.min(
    state.velocityYPxPerSec,
    profile.vertical.maxFallSpeed,
  );
}

function resolveHorizontalVelocity(
  profile: PhysicsProfile,
  currentVelocityXPxPerSec: number,
  direction: -1 | 0 | 1,
  isGrounded: boolean,
  deltaSeconds: number,
) {
  const targetSpeedPxPerSec = direction * profile.horizontal.maxRunSpeed;

  if (direction === 0) {
    return moveToward(
      currentVelocityXPxPerSec,
      0,
      profile.horizontal.groundDecel * deltaSeconds,
    );
  }

  if (isGrounded) {
    const currentDirection = Math.sign(currentVelocityXPxPerSec);
    const accelerationPxPerSecSq =
      currentDirection !== 0 && currentDirection !== direction
        ? profile.horizontal.turnAccel
        : profile.horizontal.groundAccel;

    return moveToward(
      currentVelocityXPxPerSec,
      targetSpeedPxPerSec,
      accelerationPxPerSecSq * deltaSeconds,
    );
  }

  return moveToward(
    currentVelocityXPxPerSec,
    targetSpeedPxPerSec,
    profile.horizontal.airAccel *
      profile.horizontal.airControlPercent *
      deltaSeconds,
  );
}

function createReferenceSample(
  timeSec: number,
  xPx: number,
  yPx: number,
  velocityXPxPerSec: number,
  velocityYPxPerSec: number,
): ReferenceBehaviorSample {
  return {
    timeSec: roundSampleValue(timeSec),
    xPx: roundSampleValue(xPx),
    heightPx: roundSampleValue(Math.max(0, -yPx)),
    velocityXPxPerSec: roundSampleValue(velocityXPxPerSec),
    velocityYPxPerSec: roundSampleValue(velocityYPxPerSec),
  };
}

function roundSampleValue(value: number) {
  return Number(value.toFixed(4));
}

function moveToward(current: number, target: number, maxDelta: number) {
  if (current === target) {
    return target;
  }

  const delta = target - current;

  if (Math.abs(delta) <= maxDelta) {
    return target;
  }

  return current + Math.sign(delta) * maxDelta;
}

function msToSec(valueMs: number) {
  return valueMs / 1000;
}

function toTiles(valuePx: number, profile: PhysicsProfile) {
  return valuePx / profile.tileSizePx;
}

function formatFixedStepMs() {
  return Math.round(FIXED_STEP_SEC * 1000);
}
