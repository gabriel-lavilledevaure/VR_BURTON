// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

// Chapitre 7 : le navigateur exige un clic pour activer le son.
const scene = document.querySelector("a-scene");
const bouton = document.querySelector("#btn-son");
const projecteur = document.querySelector("#projecteur");

function preparerSon() {
  bouton.disabled = false;
  bouton.textContent = "Entrer dans le cinéma · activer le son";
}

if (scene.hasLoaded) {
  preparerSon();
} else {
  scene.addEventListener("loaded", preparerSon, { once: true });
}

bouton.addEventListener("click", async () => {
  const son = projecteur.components.sound;
  if (!son || !scene.audioListener) return;

  try {
    await scene.audioListener.context.resume();
    projecteur.dataset.audioAutorise = "true";
    if (projecteur.dataset.allume !== "false") {
      son.playSound();
    }
    bouton.remove();
  } catch (erreur) {
    console.warn("Le son n'a pas pu démarrer :", erreur);
    bouton.textContent = "Réessayer pour activer le son";
  }
});
