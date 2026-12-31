import type { MetadataRoute } from "next";

/** The name and icon for a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "পাওনা একসাথে",
    short_name: "পাওনা একসাথে",
    description: "কারখানা বন্ধ হলে শ্রমিকের পাওনার হিসাব আর দাবিপত্র।",
    lang: "bn",
    start_url: "/",
    // On an iPhone a "standalone" app gets its own storage, so a group joined in the browser would not open in it.
    display: "browser",
    background_color: "#0a4434",
    theme_color: "#0a4434",
    icons: [192, 512].map((size) => ({
      src: `/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
      purpose: "maskable",
    })),
  };
}
