import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nzila",
    short_name: "Nzila",
    description: "Réservez un taxi à Matadi et Boma",
    start_url: "/",
    display: "standalone",
    background_color: "#edf4f7",
    theme_color: "#0B8DCA",
    icons: [
      {
        src: "/logoNzilApp.webp",
        sizes: "512x512",
        type: "image/webp",
      },
    ],
  };
}
