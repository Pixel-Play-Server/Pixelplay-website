export const siteConfig = {
  name: "PixelPlay",
  tagline: "Survival con mods · Java",
  discord: "https://discord.pixelplay.gg",
  tienda: "https://praktico.shop",
  java: {
    host: "mc.pixelplay.gg",
    versions: "1.21.1",
  },
  bedrock: {
    host: "bedrock.pixelplay.gg",
    port: 19132,
    xboxUser: "pixelplay5607",
  },
  /** @deprecated use siteConfig.java.host */
  serverIp: "mc.pixelplay.gg",
  /** @deprecated use siteConfig.java.versions */
  versions: "1.21.1",
} as const;

export function bedrockAddress() {
  return `${siteConfig.bedrock.host}:${siteConfig.bedrock.port}`;
}
