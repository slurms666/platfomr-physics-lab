import * as Phaser from "phaser";
import type { PhysicsProfile } from "@/game/physics/physicsProfile";
import { LabScene } from "@/game/scenes/LabScene";

export type LabRuntimeSnapshot = {
  horizontalSpeedPxPerSec: number;
};

export type LabGameApi = {
  resetPlayer: () => void;
  setPhysicsProfile: (profile: PhysicsProfile) => void;
};

export type LabGameInstance = {
  api: LabGameApi;
  destroy: () => void;
};

export function createGame(
  container: HTMLDivElement,
  initialProfile: PhysicsProfile,
  options?: {
    onRuntimeSnapshot?: (snapshot: LabRuntimeSnapshot) => void;
  },
): LabGameInstance {
  container.innerHTML = "";

  const labScene = new LabScene(initialProfile, options?.onRuntimeSnapshot);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: "#101d33",
    scale: {
      width: 960,
      height: 540,
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_HORIZONTALLY,
    },
    physics: {
      default: "arcade",
      arcade: {
        debug: false,
        gravity: { x: 0, y: 0 },
      },
    },
    render: {
      antialias: false,
      pixelArt: true,
    },
    scene: [labScene],
  });

  return {
    api: {
      resetPlayer: () => {
        labScene.resetPlayerToSpawn();
      },
      setPhysicsProfile: (profile) => {
        labScene.setPhysicsProfile(profile);
      },
    },
    destroy: () => {
      game.destroy(true);
      container.innerHTML = "";
    },
  };
}
