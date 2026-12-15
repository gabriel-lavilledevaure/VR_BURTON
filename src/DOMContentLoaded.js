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

  // ETAT

  let projecteurAllume = false;
  let audioAutorise = false;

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

  // INTERACTIONS

  interaction.addEventListener("click", function () {
    if (projecteurAllume) return;

    projecteurAllume = true;
    allumerProjecteur();

    interaction.classList.remove("cible");

    scene.emit("projecteur-allume", {}, false);
  });

  // PROJECTEUR

  function allumerProjecteur() {
    faisceau.setAttribute("visible", true);
    halo.setAttribute("visible", true);

    ecran.setAttribute("material", "emissive", "#E8F2FF");
    lancerClignotement();

    if (audioAutorise && projecteur.components.sound) {
      projecteur.components.sound.playSound();
    }
  }

  // CLIGNOTEMENT

  function reglerProjection(intensite) {
    ecran.setAttribute("material", "emissiveIntensity", 3 * intensite);
    halo.setAttribute("material", "opacity", 0.65 * intensite);
    spot.setAttribute("light", "intensity", 8 * intensite);
    lumiere.setAttribute("light", "intensity", 9 * intensite);

    for (const face of faisceau.children) {
      face.setAttribute("material", "opacity", 0.05 * intensite);
    }
  }

  function lancerClignotement() {
    let minuterie;

    function allumer() {
      reglerProjection(1);
      const variations = 4 + Math.floor(Math.random() * 3);
      minuterie = setTimeout(() => varier(variations), 350);
    }

    function varier(restantes) {
      if (restantes === 0) {
        reglerProjection(0.025);
        const coupure = 280 + Math.random() * 220;
        minuterie = setTimeout(allumer, coupure);
        return;
      }

      reglerProjection(0.88 + Math.random() * 0.12);
      const attente = 220 + Math.random() * 200;
      minuterie = setTimeout(() => varier(restantes - 1), attente);
    }

    allumer();

    scene.addEventListener(
      "mutation",
      () => {
        clearTimeout(minuterie);
        reglerProjection(1);
      },
      { once: true }
    );
  }
});
