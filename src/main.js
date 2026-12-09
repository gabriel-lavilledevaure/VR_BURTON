// src/main.js
import AFRAME from "aframe";
import "./style.css";

// Import des modèles GLB : Vite génère les bonnes URL au build.
import cameraUrl from "./models/camera-video.glb?url";
import fauteuilUrl from "./models/fauteuil.glb?url";
import popcornUrl from "./models/popcorn.glb?url";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

const modeles = {
  camera: cameraUrl,
  fauteuil: fauteuilUrl,
  popcorn: popcornUrl,
};

// Charge chaque modèle sur son entité A-Frame.
const scene = document.querySelector("a-scene");

function chargerModeles() {
  scene.querySelectorAll("a-gltf-model[data-modele]").forEach((objet) => {
    objet.setAttribute("gltf-model", modeles[objet.dataset.modele]);
  });
}

// On attend que les entités A-Frame soient initialisées.
if (scene.hasLoaded) {
  chargerModeles();
} else {
  scene.addEventListener("loaded", chargerModeles, { once: true });
}
