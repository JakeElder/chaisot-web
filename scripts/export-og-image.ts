import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_BACKGROUND_TILE_WIDTH = 480;
export const OG_BACKGROUND_TILE_HEIGHT = 600;
export const OG_LOCKUP_HEIGHT = 96;
export const OG_LOCKUP_GAP = 21;
export const OG_WEBP_QUALITY = 95;

const ICON_ASPECT_RATIO = 479.24 / 457.84;
const WORDMARK_ASPECT_RATIO = 173.95 / 101.05;
const JPEG_OUTPUT_PATH = resolve("src/assets/og/chaisot-og-v1.jpg");
const WEBP_OUTPUT_PATH = resolve("src/assets/og/chaisot-og-v1.webp");
const ROOT = resolve(import.meta.dir, "..");
const ASSETS = join(ROOT, "src/assets");

const run = (command: string, args: string[]) => {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status}`);
  }
};

const iconWidth = Math.round(OG_LOCKUP_HEIGHT * ICON_ASPECT_RATIO);
const wordmarkWidth = Math.round(OG_LOCKUP_HEIGHT * WORDMARK_ASPECT_RATIO);
const lockupWidth = iconWidth + OG_LOCKUP_GAP + wordmarkWidth;
const iconX = Math.round((OG_IMAGE_WIDTH - lockupWidth) / 2);
const wordmarkX = iconX + iconWidth + OG_LOCKUP_GAP;
const lockupY = Math.round((OG_IMAGE_HEIGHT - OG_LOCKUP_HEIGHT) / 2);

const temporaryDirectory = mkdtempSync(join(tmpdir(), "chaisot-og-"));
const backgroundPath = join(temporaryDirectory, "background.jpg");
const iconPath = join(temporaryDirectory, "icon.png");
const wordmarkPath = join(temporaryDirectory, "wordmark.png");
const coloredIconPath = join(temporaryDirectory, "icon-colored.png");
const coloredWordmarkPath = join(temporaryDirectory, "wordmark-colored.png");
const masterPath = join(temporaryDirectory, "master.png");

try {
  run("magick", [
    join(ASSETS, "bg-lab/bg-4x5.jpg"),
    "-resize",
    `${OG_BACKGROUND_TILE_WIDTH}x${OG_BACKGROUND_TILE_HEIGHT}!`,
    backgroundPath,
  ]);
  run("rsvg-convert", [
    "--format",
    "png",
    "--width",
    String(iconWidth),
    "--height",
    String(OG_LOCKUP_HEIGHT),
    "--output",
    iconPath,
    join(ASSETS, "chaisot.svg"),
  ]);
  run("rsvg-convert", [
    "--format",
    "png",
    "--width",
    String(wordmarkWidth),
    "--height",
    String(OG_LOCKUP_HEIGHT),
    "--output",
    wordmarkPath,
    join(ASSETS, "wordmark.svg"),
  ]);
  run("magick", [
    iconPath,
    "-channel",
    "RGB",
    "-fill",
    "#62666e",
    "-colorize",
    "100",
    "+channel",
    coloredIconPath,
  ]);
  run("magick", [
    wordmarkPath,
    "-channel",
    "RGB",
    "-fill",
    "#52555c",
    "-colorize",
    "100",
    "+channel",
    coloredWordmarkPath,
  ]);

  mkdirSync(dirname(WEBP_OUTPUT_PATH), { recursive: true });
  run("magick", [
    "-size",
    `${OG_IMAGE_WIDTH}x${OG_IMAGE_HEIGHT}`,
    `tile:${backgroundPath}`,
    "(",
    coloredIconPath,
    ")",
    "-geometry",
    `+${iconX}+${lockupY}`,
    "-composite",
    "(",
    coloredWordmarkPath,
    ")",
    "-geometry",
    `+${wordmarkX}+${lockupY}`,
    "-composite",
    masterPath,
  ]);
  run("magick", [
    masterPath,
    "-strip",
    "-sampling-factor",
    "4:2:0",
    "-quality",
    "88",
    JPEG_OUTPUT_PATH,
  ]);
  run("magick", [
    masterPath,
    "-strip",
    "-define",
    "webp:method=6",
    "-define",
    "webp:use-sharp-yuv=true",
    "-quality",
    String(OG_WEBP_QUALITY),
    WEBP_OUTPUT_PATH,
  ]);
  console.log(`${JPEG_OUTPUT_PATH} (${OG_IMAGE_WIDTH}x${OG_IMAGE_HEIGHT})`);
  console.log(`${WEBP_OUTPUT_PATH} (${OG_IMAGE_WIDTH}x${OG_IMAGE_HEIGHT})`);
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
