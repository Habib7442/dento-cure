import type { MetadataRoute } from "next";

/** Web app manifest (served at /manifest.webmanifest and linked in every page's <head>). Icons: npm run icons */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dent-O-Care Advanced Multi-speciality Dental Clinic",
    short_name: "Dent-O-Care",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F6FD",
    theme_color: "#0A1B3D",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
