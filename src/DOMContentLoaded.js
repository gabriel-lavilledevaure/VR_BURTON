document.addEventListener("DOMContentLoaded", function () {

  const scene = document.querySelector("a-scene");
  const bouton = document.getElementById("btn-entrer");
  const interaction = document.getElementById("interaction-projecteur");
  const projecteur = document.getElementById("projecteur");
  const ecran = document.getElementById("ecran");
  const faisceau = document.getElementById("faisceau");
  const halo = document.getElementById("halo-ecran");
  const spot = document.getElementById("spot-projecteur");
  const lumiere = document.getElementById("lumiere-ecran");

  const reticule = document.getElementById("reticule");
  const anneauFond = document.getElementById("anneau-fond");
  const pointCentral = document.getElementById("point-central");

  let projecteurAllume = true;
  let audioAutorise = false;
  let interactionEffectuee = false;

  // SON : exemple du professeur, section 7.4.
  // Le bouton conserve son apparence et ne bloque pas la scène.

  function preparerSon() {
    bouton.disabled = false;
    bouton.textContent = "Entrer dans le cinéma · activer le son";
  }

  if (scene.hasLoaded) {
    preparerSon();
  } else {
    scene.addEventListener("loaded", preparerSon, { once: true });
  }

  bouton.addEventListener("click", async function () {

    // Réveiller le contexte audio après un clic.
    if (!scene.audioListener || !projecteur.components.sound) return;

    try {
      if (scene.audioListener.context.state === "suspended") {
        await scene.audioListener.context.resume();
      }

      audioAutorise = true;

      // Lancer le son uniquement si le projecteur est allumé.
      if (projecteurAllume) {
        projecteur.components.sound.playSound();
      }

      // Masquer le bouton en fondu, comme dans le cours.
      bouton.disabled = true;
      bouton.style.opacity = "0";
      setTimeout(() => bouton.remove(), 1000);

    } catch (erreur) {
      console.warn("Le son n'a pas pu démarrer :", erreur);
      bouton.textContent = "Réessayer pour activer le son";
    }

  });


  // RETICULE : section 9.4.
  // Le curseur reçoit directement les événements A-Frame.
  // Les deux enfants reçoivent les mêmes événements afin de suivre ses animations.

  reticule.addEventListener("fusing", function () {
    anneauFond.emit("fusing", {}, false);
    pointCentral.emit("fusing", {}, false);
  });

  reticule.addEventListener("mouseleave", function () {
    anneauFond.emit("mouseleave", {}, false);
    pointCentral.emit("mouseleave", {}, false);
  });

  reticule.addEventListener("click", function () {
    anneauFond.emit("click", {}, false);
    pointCentral.emit("click", {}, false);
  });


  // INTERACTION : section 9.5.
  // Le clic est émis par le curseur après 2 secondes de regard.
  // Un booléen conserve l'état du projecteur d'une interaction à l'autre.

  interaction.addEventListener("click", function () {
    if (interactionEffectuee) return;
    interactionEffectuee = true;

    projecteurAllume = !projecteurAllume;
    changerEtatProjecteur();
  });

  interaction.addEventListener("mouseleave", function () {
    interactionEffectuee = false;
  });


  function changerEtatProjecteur() {

    faisceau.setAttribute("visible", projecteurAllume);
    halo.setAttribute("visible", projecteurAllume);

    // Clignotement de l'écran et du spot.
    ecran.setAttribute("animation", "enabled", projecteurAllume);
    spot.setAttribute("animation", "enabled", projecteurAllume);

    if (projecteurAllume) {
      ecran.setAttribute("material", "emissive", "#E8F2FF");
      ecran.setAttribute("material", "emissiveIntensity", 3);
      spot.setAttribute("light", "intensity", 8);
      lumiere.setAttribute("light", "intensity", 9);
    } else {
      ecran.setAttribute("material", "emissive", "#000000");
      ecran.setAttribute("material", "emissiveIntensity", 0);
      spot.setAttribute("light", "intensity", 0);
      lumiere.setAttribute("light", "intensity", 0);
    }

    // Le son se coupe en même temps que l'écran.
    const son = projecteur.components.sound;

    if (son) {
      if (!projecteurAllume) {
        son.stopSound();
      } else if (audioAutorise) {
        son.playSound();
      }
    }

  }

});
