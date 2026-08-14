import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Juntos somos más",
    short_name: "Juntos",
    description: "Red comunitaria de apoyo para emergencias en Colombia.",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfdfc",
    theme_color: "#78915e",
    lang: "es-CO",
    orientation: "portrait-primary",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
