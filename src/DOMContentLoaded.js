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

  let projecteurAllume = false;
  let audioAutorise = false;
  let salleRouge = false;
  const bleu = document.getElementById("fond-bleu");
  const rouge = document.getElementById("fond-rouge");

  const volumeBleu = 0.13;
  const volumeRouge = 0.22;
  const dureeFondu = 3000;

  scene.addEventListener(
    "mutation",
    function () {
      salleRouge = true;
      if (!audioAutorise) return;

      rouge.components.sound.playSound();
      bleu.setAttribute("animation__volume", {
        property: "sound.volume",
        from: volumeBleu,
        to: 0,
        dur: dureeFondu,
        easing: "easeInSine",
      });
      rouge.setAttribute("animation__volume", {
        property: "sound.volume",
        from: 0,
        to: volumeRouge,
        dur: dureeFondu,
        easing: "easeOutSine",
      });
    },
    { once: true }
  );

  bleu.addEventListener("animationcomplete__volume", function () {
    bleu.components.sound.stopSound();
  });

  // SON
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
    if (!scene.audioListener || !projecteur.components.sound) return;

    try {
      if (scene.audioListener.context.state === "suspended") {
        await scene.audioListener.context.resume();
      }

      if (audioAutorise) return;
      audioAutorise = true;

      const fond = salleRouge ? rouge : bleu;
      fond.setAttribute(
        "sound",
        "volume",
        salleRouge ? volumeRouge : volumeBleu
      );
      fond.components.sound.playSound();

      if (projecteurAllume) {
        projecteur.components.sound.playSound();
      }

      bouton.disabled = true;
      bouton.style.opacity = "0";
      setTimeout(() => bouton.remove(), 1000);
    } catch (erreur) {
      console.warn("Le son n'a pas pu démarrer :", erreur);
      bouton.textContent = "Réessayer pour activer le son";
    }
  });

  // RETICULE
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

  // INTERACTION
  interaction.addEventListener("click", function () {
    if (projecteurAllume) return;

    projecteurAllume = true;
    allumerProjecteur();

    interaction.classList.remove("cible");

    scene.emit("projecteur-allume", {}, false);
  });

  function allumerProjecteur() {
    faisceau.setAttribute("visible", true);
    halo.setAttribute("visible", true);

    ecran.setAttribute("material", "emissive", "#E8F2FF");
    ecran.setAttribute("material", "emissiveIntensity", 3);
    spot.setAttribute("light", "intensity", 8);
    lumiere.setAttribute("light", "intensity", 9);

    ecran.emit("allumer", {}, false);
    spot.emit("allumer", {}, false);

    if (audioAutorise && projecteur.components.sound) {
      projecteur.components.sound.playSound();
    }
  }
});
