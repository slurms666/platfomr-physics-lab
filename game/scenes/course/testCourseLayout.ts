export type SpawnPoint = {
  x: number;
  y: number;
};

export type CourseSection = {
  id: string;
  title: string;
  subtitle: string;
  x: number;
  width: number;
  color: number;
  respawn: SpawnPoint;
};

export type CoursePlatform = {
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
};

export type TestCourseLayout = {
  worldWidth: number;
  worldHeight: number;
  fallResetBuffer: number;
  initialSpawn: SpawnPoint;
  sections: CourseSection[];
  platforms: CoursePlatform[];
  ceilingBlocks: CoursePlatform[];
};

const UPPER_FLOOR_Y = 896;
const LOWER_FLOOR_Y = 1024;
const FLOOR_HEIGHT = 64;

export const testCourseLayout: TestCourseLayout = {
  worldWidth: 7488,
  worldHeight: 1088,
  fallResetBuffer: 192,
  initialSpawn: { x: 96, y: 820 },
  sections: [
    {
      id: "start",
      title: "Start",
      subtitle: "Warm up and reset here",
      x: 0,
      width: 352,
      color: 0x183154,
      respawn: { x: 96, y: 820 },
    },
    {
      id: "runway",
      title: "Flat runway",
      subtitle: "Feel acceleration and top speed",
      x: 352,
      width: 960,
      color: 0x1d3557,
      respawn: { x: 416, y: 820 },
    },
    {
      id: "braking",
      title: "Braking zone",
      subtitle: "Release input and watch stopping distance",
      x: 1312,
      width: 736,
      color: 0x224265,
      respawn: { x: 1376, y: 820 },
    },
    {
      id: "small-gaps",
      title: "Small gaps",
      subtitle: "Check forgiving short-hop spacing",
      x: 2048,
      width: 864,
      color: 0x284f74,
      respawn: { x: 2112, y: 820 },
    },
    {
      id: "medium-gaps",
      title: "Medium gaps",
      subtitle: "Judge running jump consistency",
      x: 2912,
      width: 1024,
      color: 0x2f5c82,
      respawn: { x: 2976, y: 820 },
    },
    {
      id: "stairs",
      title: "Stairs",
      subtitle: "Reveal step handling and readability",
      x: 3936,
      width: 864,
      color: 0x356890,
      respawn: { x: 4000, y: 820 },
    },
    {
      id: "high-ledge",
      title: "High ledge",
      subtitle: "Needs a strong full jump",
      x: 4800,
      width: 576,
      color: 0x3d749e,
      respawn: { x: 4864, y: 820 },
    },
    {
      id: "low-ceiling",
      title: "Low ceiling",
      subtitle: "Test jump control and body clearance",
      x: 5376,
      width: 608,
      color: 0x467faa,
      respawn: { x: 5440, y: 820 },
    },
    {
      id: "drop",
      title: "Drop",
      subtitle: "Check fall speed and recovery",
      x: 5984,
      width: 672,
      color: 0x508bb5,
      respawn: { x: 6048, y: 820 },
    },
    {
      id: "air-control",
      title: "Air control",
      subtitle: "Steer onto the elevated landing",
      x: 6656,
      width: 832,
      color: 0x5b96bf,
      respawn: { x: 6720, y: 948 },
    },
  ],
  platforms: [
    { x: 1024, y: UPPER_FLOOR_Y, width: 2048, height: FLOOR_HEIGHT, color: 0x2a4667 },
    { x: 2176, y: UPPER_FLOOR_Y, width: 256, height: FLOOR_HEIGHT, color: 0x3a5c80 },
    { x: 2480, y: UPPER_FLOOR_Y, width: 224, height: FLOOR_HEIGHT, color: 0x3a5c80 },
    { x: 2792, y: UPPER_FLOOR_Y, width: 240, height: FLOOR_HEIGHT, color: 0x3a5c80 },
    { x: 3072, y: UPPER_FLOOR_Y, width: 320, height: FLOOR_HEIGHT, color: 0x45698c },
    { x: 3504, y: UPPER_FLOOR_Y, width: 288, height: FLOOR_HEIGHT, color: 0x45698c },
    { x: 3872, y: UPPER_FLOOR_Y, width: 128, height: FLOOR_HEIGHT, color: 0x45698c },
    { x: 4016, y: UPPER_FLOOR_Y, width: 160, height: FLOOR_HEIGHT, color: 0x4a7093 },
    { x: 4160, y: 864, width: 128, height: FLOOR_HEIGHT, color: 0x4f7799 },
    { x: 4288, y: 832, width: 128, height: FLOOR_HEIGHT, color: 0x547ea0 },
    { x: 4416, y: 800, width: 128, height: FLOOR_HEIGHT, color: 0x5985a6 },
    { x: 4640, y: 768, width: 320, height: FLOOR_HEIGHT, color: 0x5e8cad },
    { x: 5488, y: UPPER_FLOOR_Y, width: 1376, height: FLOOR_HEIGHT, color: 0x2a4667 },
    { x: 5280, y: 800, width: 160, height: 32, color: 0x7fa6c8 },
    { x: 6912, y: LOWER_FLOOR_Y, width: 1152, height: FLOOR_HEIGHT, color: 0x27415d },
    { x: 6768, y: 976, width: 96, height: FLOOR_HEIGHT, color: 0x3f678c },
    { x: 6896, y: 944, width: 96, height: FLOOR_HEIGHT, color: 0x4a7397 },
    { x: 7040, y: 912, width: 128, height: FLOOR_HEIGHT, color: 0x5680a3 },
    { x: 7336, y: 848, width: 176, height: 32, color: 0x86b5dc },
    { x: 7456, y: 848, width: 64, height: 32, color: 0x9dc8eb },
  ],
  ceilingBlocks: [
    { x: 5648, y: 752, width: 416, height: 24, color: 0x8cb8da },
  ],
};

export function getRespawnPointForX(x: number) {
  const matchingSection = [...testCourseLayout.sections]
    .reverse()
    .find((section) => x >= section.x);

  return matchingSection?.respawn ?? testCourseLayout.initialSpawn;
}
