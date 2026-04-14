import * as Phaser from "phaser";
import type { LabRuntimeSnapshot } from "@/game/createGame";
import {
  sanitizePhysicsProfile,
  type PhysicsProfile,
} from "@/game/physics/physicsProfile";
import { PlayerController } from "@/game/player/PlayerController";
import {
  getRespawnPointForX,
  testCourseLayout,
  type CoursePlatform,
  type CourseSection,
  type SpawnPoint,
} from "@/game/scenes/course/testCourseLayout";

export class LabScene extends Phaser.Scene {
  private profile: PhysicsProfile;
  private player?: Phaser.GameObjects.Rectangle;
  private platforms?: Phaser.GameObjects.Group;
  private controller?: PlayerController;
  private resetKey?: Phaser.Input.Keyboard.Key;
  private lastReportedHorizontalSpeedPxPerSec = Number.NaN;

  constructor(
    initialProfile: PhysicsProfile,
    private readonly onRuntimeSnapshot?: (snapshot: LabRuntimeSnapshot) => void,
  ) {
    super("lab-scene");
    this.profile = sanitizePhysicsProfile(initialProfile);
  }

  create() {
    this.physics.world.setBounds(
      0,
      0,
      testCourseLayout.worldWidth,
      testCourseLayout.worldHeight,
    );
    this.cameras.main.setBounds(
      0,
      0,
      testCourseLayout.worldWidth,
      testCourseLayout.worldHeight,
    );
    this.cameras.main.setBackgroundColor("#0f1d34");
    this.cameras.main.roundPixels = true;

    this.createBackdrop();
    this.createPlatforms();
    this.createPlayer();
    this.createCamera();
    this.emitRuntimeSnapshot(true);

    this.resetKey = this.input.keyboard?.addKey(
      Phaser.Input.Keyboard.KeyCodes.R,
    );
  }

  update(_time: number, delta: number) {
    this.controller?.update(delta / 1000);

    if (this.resetKey && Phaser.Input.Keyboard.JustDown(this.resetKey)) {
      this.resetPlayerToSpawn();
      return;
    }

    if (!this.player) {
      return;
    }

    if (
      this.player.y > testCourseLayout.worldHeight + testCourseLayout.fallResetBuffer ||
      this.player.x < -testCourseLayout.fallResetBuffer ||
      this.player.x > testCourseLayout.worldWidth + testCourseLayout.fallResetBuffer
    ) {
      this.resetPlayerToSpawn();
      return;
    }

    this.emitRuntimeSnapshot();
  }

  resetPlayerToSpawn() {
    if (!this.player || !this.controller) {
      return;
    }

    const respawnPoint = this.getRespawnPoint();
    this.controller.reset(respawnPoint);
    this.cameras.main.centerOn(respawnPoint.x, respawnPoint.y);
    this.emitRuntimeSnapshot(true);
  }

  setPhysicsProfile(profile: PhysicsProfile) {
    this.profile = sanitizePhysicsProfile(profile);
    this.controller?.setProfile(this.profile);
  }

  private createBackdrop() {
    const backdrop = this.add.graphics();
    backdrop.fillGradientStyle(
      0x101d33,
      0x101d33,
      0x35576d,
      0x35576d,
      1,
      1,
      1,
      1,
    );
    backdrop.fillRect(
      0,
      0,
      testCourseLayout.worldWidth,
      testCourseLayout.worldHeight,
    );

    backdrop.fillStyle(0x13233b, 0.32);
    backdrop.fillRect(
      0,
      testCourseLayout.worldHeight * 0.42,
      testCourseLayout.worldWidth,
      testCourseLayout.worldHeight * 0.24,
    );

    backdrop.fillStyle(0x0b1627, 0.48);
    backdrop.fillRect(
      0,
      testCourseLayout.worldHeight * 0.68,
      testCourseLayout.worldWidth,
      testCourseLayout.worldHeight * 0.32,
    );

    this.drawBackdropGrid();

    testCourseLayout.sections.forEach((section, index) => {
      this.drawSectionGuide(section, index);
    });
  }

  private drawBackdropGrid() {
    const grid = this.add.graphics();
    const cellSize = Math.max(16, this.profile.tileSizePx);
    const majorCellSize = cellSize * 4;

    grid.lineStyle(1, 0xffffff, 0.04);

    for (let x = 0; x <= testCourseLayout.worldWidth; x += cellSize) {
      grid.lineBetween(x, 0, x, testCourseLayout.worldHeight);
    }

    for (let y = 0; y <= testCourseLayout.worldHeight; y += cellSize) {
      grid.lineBetween(0, y, testCourseLayout.worldWidth, y);
    }

    grid.lineStyle(1, 0xffffff, 0.07);

    for (let x = 0; x <= testCourseLayout.worldWidth; x += majorCellSize) {
      grid.lineBetween(x, 0, x, testCourseLayout.worldHeight);
    }

    for (let y = 0; y <= testCourseLayout.worldHeight; y += majorCellSize) {
      grid.lineBetween(0, y, testCourseLayout.worldWidth, y);
    }
  }

  private createPlatforms() {
    this.platforms = this.add.group();

    [...testCourseLayout.platforms, ...testCourseLayout.ceilingBlocks].forEach(
      (platform) => {
        this.addPlatform(platform);
      },
    );
  }

  private createPlayer() {
    const spawnPoint = testCourseLayout.initialSpawn;

    this.player = this.add.rectangle(
      spawnPoint.x,
      spawnPoint.y,
      28,
      40,
      0x7dd3fc,
    );
    this.player.setStrokeStyle(2, 0xe0f2fe, 0.8);

    this.physics.add.existing(this.player);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(false);
    body.setSize(28, 40, true);
    body.setBounce(0);

    if (!this.platforms) {
      throw new Error("Platforms must exist before the player is created.");
    }

    this.physics.add.collider(this.player, this.platforms);

    this.controller = new PlayerController(
      this,
      this.player,
      this.profile,
    );
  }

  private createCamera() {
    if (!this.player) {
      return;
    }

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(180, 120);
  }

  private addPlatform(platform: CoursePlatform) {
    if (!this.platforms) {
      throw new Error("Platform group has not been created.");
    }

    const block = this.add.rectangle(
      platform.x,
      platform.y,
      platform.width,
      platform.height,
      platform.color,
    );
    block.setStrokeStyle(2, 0xf8fbff, 0.14);

    this.physics.add.existing(block, true);
    this.platforms.add(block);
  }

  private drawSectionGuide(section: CourseSection, index: number) {
    const sectionCenterX = section.x + section.width / 2;

    this.add
      .rectangle(sectionCenterX, 360, section.width - 12, 620, section.color)
      .setAlpha(index % 2 === 0 ? 0.16 : 0.11);

    this.add
      .rectangle(section.x, 412, 2, 680, 0xf8fbff)
      .setAlpha(index === 0 ? 0 : 0.12)
      .setOrigin(0.5, 0.5);

    const title = this.add.text(section.x + 26, 76, section.title, {
      color: "#f7fbff",
      fontFamily: "Segoe UI",
      fontSize: "20px",
      fontStyle: "bold",
    });
    title.setShadow(0, 4, "#09111d", 8, false, true);

    const subtitle = this.add.text(section.x + 26, 104, section.subtitle, {
      color: "#b8cbdf",
      fontFamily: "Segoe UI",
      fontSize: "12px",
      wordWrap: { width: Math.max(180, section.width - 72) },
    });
    subtitle.setAlpha(0.96);

    this.add
      .rectangle(section.respawn.x, section.respawn.y + 58, 10, 84, 0x7dd3fc)
      .setAlpha(0.42);
  }

  private getRespawnPoint(): SpawnPoint {
    if (!this.player) {
      return testCourseLayout.initialSpawn;
    }

    const clampedX = Phaser.Math.Clamp(
      this.player.x,
      0,
      testCourseLayout.worldWidth,
    );

    return getRespawnPointForX(clampedX);
  }

  private emitRuntimeSnapshot(force = false) {
    if (!this.player || !this.onRuntimeSnapshot) {
      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const horizontalSpeedPxPerSec = Math.abs(body.velocity.x);
    const roundedSpeedPxPerSec = Math.round(horizontalSpeedPxPerSec);

    if (!force && roundedSpeedPxPerSec === this.lastReportedHorizontalSpeedPxPerSec) {
      return;
    }

    this.lastReportedHorizontalSpeedPxPerSec = roundedSpeedPxPerSec;
    this.onRuntimeSnapshot({ horizontalSpeedPxPerSec });
  }
}
