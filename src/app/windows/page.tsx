import { permanentRedirect } from "next/navigation";

// Keep old bookmarks useful without offering the retired installer.
export default function LegacyDownloads() {
  permanentRedirect("/conectar/java");
}
