import * as Phaser from "phaser";
import {
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";

type SpawnPoint = {
  x: number;
  y: number;
};

type PlayerInputState = {
  direction: number;
  jumpHeld: boolean;
  jumpPressed: boolean;
  jumpReleased: boolean;
};

export class PlayerController {
  private readonly body: Phaser.Physics.Arcade.Body;
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly leftKey: Phaser.Input.Keyboard.Key;
  private readonly rightKey: Phaser.Input.Keyboard.Key;
  private readonly jumpKey: Phaser.Input.Keyboard.Key;
  private profile: PhysicsProfile;
  private coyoteTimeRemainingSec = 0;
  private jumpBufferRemainingSec = 0;
  private jumpElapsedSec = 0;
  private wasGrounded = false;
  private isJumpActive = false;
  private jumpCutConsumed = false;
  private apexHangConsumed = false;
  private apexHangRemainingSec = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly player: Phaser.GameObjects.Rectangle,
    initialProfile: PhysicsProfile,
  ) {
    const keyboard = this.scene.input.keyboard;

    if (!keyboard) {
      throw new Error("Keyboard input is required for the lab scene.");
    }

    this.profile = sanitizePhysicsProfile(initialProfile);
    this.body = player.body as Phaser.Physics.Arcade.Body;
    this.body.setAllowGravity(true);

    this.cursors = keyboard.createCursorKeys();

    const letterKeys = keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.W,
    }) as {
      left: Phaser.Input.Keyboard.Key;
      right: Phaser.Input.Keyboard.Key;
      jump: Phaser.Input.Keyboard.Key;
    };

    this.leftKey = letterKeys.left;
    this.rightKey = letterKeys.right;
    this.jumpKey = letterKeys.jump;

    this.applyProfileToBody();
    this.body.setGravityY(this.profile.vertical.fallGravity);
  }

  update(deltaSeconds: number) {
    const input = this.readInput();
    const isGrounded = this.isGrounded();

    this.updateGroundState(isGrounded, deltaSeconds);
    this.updateJumpBuffer(input.jumpPressed, deltaSeconds);
    this.tryStartJump(isGrounded, input.jumpPressed);
    this.updateHorizontalMovement(input.direction, isGrounded, deltaSeconds);
    this.updateVerticalMovement(input, isGrounded, deltaSeconds);
    this.body.setMaxVelocity(
      this.profile.horizontal.maxRunSpeed,
      this.profile.vertical.maxFallSpeed,
    );
    this.wasGrounded = isGrounded;
  }

  setProfile(profile: PhysicsProfile) {
    this.profile = sanitizePhysicsProfile(profile);
    this.applyProfileToBody();

    if (this.apexHangRemainingSec <= 0) {
      this.body.setGravityY(this.getCurrentGravity());
    }
  }

  reset(spawnPoint: SpawnPoint) {
    this.player.setPosition(spawnPoint.x, spawnPoint.y);
    this.body.stop();
    this.body.setVelocity(0, 0);
    this.body.setAngularVelocity(0);
    this.resetTransientState();
    this.body.setGravityY(this.profile.vertical.fallGravity);
  }

  private readInput(): PlayerInputState {
    return {
      direction: this.getHorizontalInput(),
      jumpHeld: Boolean(
        this.cursors.space?.isDown ||
          this.cursors.up?.isDown ||
          this.jumpKey?.isDown,
      ),
      jumpPressed: this.isJumpJustPressed(),
      jumpReleased: this.isJumpJustReleased(),
    };
  }

  private updateGroundState(isGrounded: boolean, deltaSeconds: number) {
    if (isGrounded) {
      this.coyoteTimeRemainingSec = msToSec(this.profile.forgiveness.coyoteTimeMs);

      if (!this.wasGrounded) {
        this.isJumpActive = false;
        this.apexHangRemainingSec = 0;
      }

      return;
    }

    this.coyoteTimeRemainingSec = Math.max(
      0,
      this.coyoteTimeRemainingSec - deltaSeconds,
    );
  }

  private updateJumpBuffer(jumpPressed: boolean, deltaSeconds: number) {
    if (jumpPressed) {
      this.jumpBufferRemainingSec = msToSec(this.profile.forgiveness.jumpBufferMs);
      return;
    }

    this.jumpBufferRemainingSec = Math.max(
      0,
      this.jumpBufferRemainingSec - deltaSeconds,
    );
  }

  private tryStartJump(isGrounded: boolean, jumpPressed: boolean) {
    const canJump = isGrounded || this.coyoteTimeRemainingSec > 0;
    const hasJumpRequest = jumpPressed || this.jumpBufferRemainingSec > 0;

    if (!canJump || !hasJumpRequest) {
      return;
    }

    this.body.setVelocityY(-this.profile.vertical.jumpSpeed);
    this.body.setGravityY(this.profile.vertical.riseGravity);
    this.jumpBufferRemainingSec = 0;
    this.coyoteTimeRemainingSec = 0;
    this.jumpElapsedSec = 0;
    this.isJumpActive = true;
    this.jumpCutConsumed = false;
    this.apexHangConsumed = false;
    this.apexHangRemainingSec = 0;
  }

  private updateHorizontalMovement(
    direction: number,
    isGrounded: boolean,
    deltaSeconds: number,
  ) {
    const targetSpeed = direction * this.profile.horizontal.maxRunSpeed;

    if (direction === 0) {
      this.body.setVelocityX(
        moveToward(
          this.body.velocity.x,
          0,
          this.profile.horizontal.groundDecel * deltaSeconds,
        ),
      );
      return;
    }

    if (isGrounded) {
      const currentDirection = Math.sign(this.body.velocity.x);
      const accel =
        currentDirection !== 0 && currentDirection !== direction
          ? this.profile.horizontal.turnAccel
          : this.profile.horizontal.groundAccel;

      this.body.setVelocityX(
        moveToward(this.body.velocity.x, targetSpeed, accel * deltaSeconds),
      );
      return;
    }

    const effectiveAirAccel =
      this.profile.horizontal.airAccel * this.profile.horizontal.airControlPercent;

    this.body.setVelocityX(
      moveToward(this.body.velocity.x, targetSpeed, effectiveAirAccel * deltaSeconds),
    );
  }

  private updateVerticalMovement(
    input: PlayerInputState,
    isGrounded: boolean,
    deltaSeconds: number,
  ) {
    if (this.apexHangRemainingSec > 0) {
      this.apexHangRemainingSec = Math.max(0, this.apexHangRemainingSec - deltaSeconds);
      this.body.setGravityY(0);
      this.body.setVelocityY(0);

      if (this.apexHangRemainingSec === 0) {
        this.body.setGravityY(this.profile.vertical.fallGravity);
      }

      return;
    }

    if (this.isJumpActive) {
      this.jumpElapsedSec += deltaSeconds;
    }

    if (input.jumpReleased && this.body.velocity.y < 0 && !this.jumpCutConsumed) {
      this.body.setVelocityY(
        this.body.velocity.y * this.profile.vertical.jumpCutMultiplier,
      );
      this.jumpCutConsumed = true;
    }

    const holdWindowSec = msToSec(this.profile.vertical.jumpHoldTimeMs);
    const holdActive =
      input.jumpHeld &&
      this.body.velocity.y < 0 &&
      holdWindowSec > 0 &&
      this.jumpElapsedSec <= holdWindowSec;

    if (this.body.velocity.y < 0) {
      const riseGravity = holdActive
        ? this.profile.vertical.riseGravity *
          this.profile.vertical.jumpHoldGravityMultiplier
        : this.profile.vertical.riseGravity;

      this.body.setGravityY(riseGravity);

      const apexHangSec = msToSec(this.profile.vertical.apexHangTimeMs);

      if (
        apexHangSec > 0 &&
        !holdActive &&
        !this.apexHangConsumed &&
        Math.abs(this.body.velocity.y) <= this.profile.vertical.apexHangVelocityThreshold
      ) {
        this.apexHangConsumed = true;
        this.apexHangRemainingSec = apexHangSec;
        this.body.setGravityY(0);
        this.body.setVelocityY(0);
      }

      return;
    }

    this.body.setGravityY(this.profile.vertical.fallGravity);

    if (this.body.velocity.y > this.profile.vertical.maxFallSpeed) {
      this.body.setVelocityY(this.profile.vertical.maxFallSpeed);
    }

    if (isGrounded && this.body.velocity.y >= 0) {
      this.isJumpActive = false;
    }
  }

  private applyProfileToBody() {
    this.body.setSize(
      this.profile.body.widthPx,
      this.profile.body.heightPx,
      true,
    );
    this.body.setOffset(
      Math.max(0, (this.player.width - this.profile.body.widthPx) / 2) +
        this.profile.body.offsetXPx,
      Math.max(0, (this.player.height - this.profile.body.heightPx) / 2) +
        this.profile.body.offsetYPx,
    );
    this.body.setMaxVelocity(
      this.profile.horizontal.maxRunSpeed,
      this.profile.vertical.maxFallSpeed,
    );
  }

  private resetTransientState() {
    this.coyoteTimeRemainingSec = 0;
    this.jumpBufferRemainingSec = 0;
    this.jumpElapsedSec = 0;
    this.wasGrounded = false;
    this.isJumpActive = false;
    this.jumpCutConsumed = false;
    this.apexHangConsumed = false;
    this.apexHangRemainingSec = 0;
  }

  private isGrounded() {
    return (
      (this.body.blocked.down || this.body.touching.down) &&
      this.body.velocity.y >= 0
    );
  }

  private getHorizontalInput() {
    const leftPressed = this.cursors.left?.isDown || this.leftKey?.isDown;
    const rightPressed = this.cursors.right?.isDown || this.rightKey?.isDown;

    if (leftPressed === rightPressed) {
      return 0;
    }

    return leftPressed ? -1 : 1;
  }

  private isJumpJustPressed() {
    return Boolean(
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.jumpKey),
    );
  }

  private isJumpJustReleased() {
    return Boolean(
      Phaser.Input.Keyboard.JustUp(this.cursors.space) ||
        Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
        Phaser.Input.Keyboard.JustUp(this.jumpKey),
    );
  }

  private getCurrentGravity() {
    return this.body.velocity.y < 0
      ? this.profile.vertical.riseGravity
      : this.profile.vertical.fallGravity;
  }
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
