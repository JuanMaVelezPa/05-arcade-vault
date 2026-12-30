import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { SITE_IMAGE, SITE_URL } from "./site";

export const SHARE_IMAGE_SIZE = {
  width: SITE_IMAGE.width,
  height: SITE_IMAGE.height,
};

// ImageResponse cannot read CSS variables: same values as app/globals.css
const COLORS: Record<string, string> = {
  cyan: "#00f5ff",
  magenta: "#ff006e",
  yellow: "#f5ff00",
  green: "#00ff88",
};

const PADDING = 80;

const pressStart = await readFile(
  join(process.cwd(), "public/fonts/Press_Start_2P/PressStart2P-Regular.ttf"),
);

// "#" is a lit pixel
const INVADER = [
  "..#.....#..",
  "...#...#...",
  "..#######..",
  ".##.###.##.",
  "###########",
  "#.#######.#",
  "#.#.....#.#",
  "...##.##...",
];

function Invader({ color, pixel }: { color: string; pixel: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {INVADER.map((row, y) => (
        <div key={y} style={{ display: "flex" }}>
          {[...row].map((cell, x) => (
            <div
              key={x}
              style={{
                width: pixel,
                height: pixel,
                background: cell === "#" ? color : "transparent",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function shareImage({
  kicker,
  title,
  tagline,
  color,
}: {
  kicker: string; // small text at the top
  title: string;
  tagline: string;
  color: string; // games.color
}) {
  const neon = COLORS[color] ?? COLORS.cyan;
  // Every Press Start 2P character is as wide as the font size
  const width = SHARE_IMAGE_SIZE.width - PADDING * 2;
  const titleSize = Math.min(104, Math.floor(width / title.length));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: PADDING,
        background: "#0a0a0f",
        backgroundImage: `linear-gradient(to bottom, #0a0a0f 45%, ${neon}33 100%)`,
        borderBottom: `16px solid ${neon}`,
        color: "#e6e9ff",
        fontFamily: "Press Start 2P",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 28,
        }}
      >
        <div style={{ display: "flex" }}>{kicker}</div>
        <Invader color={neon} pixel={10} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            color: neon,
            textShadow: `0 0 32px ${neon}`,
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            fontSize: 28,
            lineHeight: 1.7,
          }}
        >
          {tagline}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 22, color: "#b4b8d8" }}>
        {new URL(SITE_URL).host}
      </div>
    </div>,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        {
          name: "Press Start 2P",
          data: pressStart,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}
