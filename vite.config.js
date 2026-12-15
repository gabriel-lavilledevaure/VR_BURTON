import { defineConfig } from "vite";

// base : préfixe des chemins du site. Sur GitHub Pages, le site est publié sous
// https://identifiant.github.io/nom-du-depot/ : base doit donc valoir "/nom-du-depot/"
// (avec les deux « / »). Une valeur incorrecte donne une page blanche en production.
export default defineConfig({
  base: "/VR_BURTON/", // nom du dépôt GitHub

  build: { rolldownOptions: { input: ["index.html", "carrousel.html"] } },

  // Les GLB sont des ressources Vite, conservées dans src/models.
  assetsInclude: ["**/*.glb"],

  // Vite doit aussi traiter les chemins src des éléments A-Frame.
  html: {
    additionalAssetSources: {
      "a-asset-item": { srcAttributes: ["src"] },
    },
  },
});
