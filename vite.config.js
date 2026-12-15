import { defineConfig } from "vite";

// VITE

export default defineConfig({
  base: "/VR_BURTON/",

  // MODELES

  assetsInclude: ["**/*.glb"],
  html: {
    additionalAssetSources: {
      "a-asset-item": { srcAttributes: ["src"] },
    },
  },
});
