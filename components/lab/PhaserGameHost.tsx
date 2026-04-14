"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import type {
  LabGameApi,
  LabRuntimeSnapshot,
} from "@/game/createGame";
import type { PhysicsProfile } from "@/game/physics/physicsProfile";

export type PhaserGameHostHandle = {
  resetPlayer: () => void;
};

type PhaserGameHostProps = {
  profile: PhysicsProfile;
  onRuntimeSnapshot?: (snapshot: LabRuntimeSnapshot) => void;
};

export const PhaserGameHost = forwardRef<PhaserGameHostHandle, PhaserGameHostProps>(
  function PhaserGameHost({ profile, onRuntimeSnapshot }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const apiRef = useRef<LabGameApi | null>(null);
    const latestProfileRef = useRef(profile);
    const latestRuntimeSnapshotRef = useRef(onRuntimeSnapshot);

    latestProfileRef.current = profile;
    latestRuntimeSnapshotRef.current = onRuntimeSnapshot;

    useImperativeHandle(
      ref,
      () => ({
        resetPlayer: () => {
          apiRef.current?.resetPlayer();
        },
      }),
      [],
    );

    useEffect(() => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      let cancelled = false;
      let destroyGame: (() => void) | null = null;

      void import("@/game/createGame")
        .then(({ createGame }) => {
          if (cancelled || !container.isConnected) {
            return;
          }

          const game = createGame(container, latestProfileRef.current, {
            onRuntimeSnapshot: (snapshot) => {
              latestRuntimeSnapshotRef.current?.(snapshot);
            },
          });

          if (cancelled) {
            game.destroy();
            return;
          }

          apiRef.current = game.api;
          destroyGame = () => {
            apiRef.current = null;
            game.destroy();
          };
        })
        .catch((error: unknown) => {
          console.error("Failed to load Phaser lab:", error);
        });

      return () => {
        cancelled = true;

        if (destroyGame) {
          destroyGame();
        } else {
          apiRef.current = null;
        }
      };
    }, []);

    useEffect(() => {
      apiRef.current?.setPhysicsProfile(profile);
    }, [profile]);

    return (
      <div
        ref={containerRef}
        className="game-host"
        aria-label="Playable platformer sandbox"
      />
    );
  },
);
