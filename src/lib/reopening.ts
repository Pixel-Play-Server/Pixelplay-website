// Santiago observes UTC−03:00 on 16 December 2026. Every client targets the same instant.
export const reopening = {
  at: "2026-12-16T17:00:00-03:00",
  date: "16 de diciembre",
  time: "17:00 de Chile",
  article: "/blog/reapertura",
};

const version = "0.0.17";
const release = `https://github.com/Pixel-Play-Server/Pixelplay-website/releases/download/lunar-universal-1.21.1-${version}`;
const pack = "Pixel-SMP-Lunar-Universal-1.21.1";

export const modpack = {
  paused: false,
  version,
  neoForge: "21.1.249",
  modrinth: `${release}/${pack}.mrpack`,
  curseforge: `${release}/${pack}-CurseForge.zip`,
};
