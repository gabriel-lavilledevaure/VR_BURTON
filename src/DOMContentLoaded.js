document.addEventListener("DOMContentLoaded", function () {
  const interaction = document.getElementById("interaction-projecteur");
  const projecteur = document.getElementById("projecteur");
  const ecran = document.getElementById("ecran");
  const faisceau = document.getElementById("faisceau");
  const halo = document.getElementById("halo-ecran");
  const spot = document.getElementById("spot-projecteur");
  const lumiere = document.getElementById("lumiere-ecran");

  const chargement = document.getElementById("chargement");
  const anneauFond = document.getElementById("anneau-fond");
  const progression = document.getElementById("progression");
  const pointCentral = document.getElementById("point-central");

  let projecteurAllume = true;
  let regardEnCours = false;
  let interactionEffectuee = false;
  let enSortie = false;

  projecteur.dataset.allume = "true";

  // Le curseur A-Frame lance le compte à rebours du regard.
  interaction.addEventListener("fusing", function () {
    if (interactionEffectuee) return;

    regardEnCours = true;
    enSortie = false;

    chargement.setAttribute("visible", true);
    progression.setAttribute("geometry", "thetaLength", 0);

    // Les animations sont définies dans index.html.
    chargement.emit("charger", {}, false);
    anneauFond.emit("charger", {}, false);
    progression.emit("charger", {}, false);
    pointCentral.emit("charger", {}, false);
  });

  // Le clic est émis par A-Frame après 2 secondes de regard.
  // Un clic souris sur la cible fonctionne aussi pour les tests.
  interaction.addEventListener("click", function () {
    if (interactionEffectuee) return;

    interactionEffectuee = true;
    regardEnCours = false;

    changerEtatProjecteur();
    masquerChargement();
  });

  // Le regard quitte la cible : annulation et retour visuel.
  interaction.addEventListener("mouseleave", function () {
    interactionEffectuee = false;
    regardEnCours = false;

    masquerChargement();
  });

  function masquerChargement() {
    if (enSortie || !chargement.getAttribute("visible")) return;

    enSortie = true;

    chargement.emit("masquer", {}, false);
    anneauFond.emit("masquer", {}, false);
    progression.emit("masquer", {}, false);
    pointCentral.emit("masquer", {}, false);
  }

  // Masquer le réticule uniquement lorsque le fondu est terminé.
  progression.addEventListener("animationcomplete__sortie", function () {
    if (!enSortie || regardEnCours) return;

    chargement.setAttribute("visible", false);
    progression.setAttribute("geometry", "thetaLength", 0);

    enSortie = false;
  });

  function changerEtatProjecteur() {
    projecteurAllume = !projecteurAllume;
    projecteur.dataset.allume = String(projecteurAllume);

    // Faisceau et halo.
    faisceau.setAttribute("visible", projecteurAllume);
    halo.setAttribute("visible", projecteurAllume);

    // Activer ou arrêter le scintillement.
    ecran.setAttribute("animation", "enabled", projecteurAllume);
    spot.setAttribute("animation", "enabled", projecteurAllume);

    // Émission de l'écran.
    ecran.setAttribute(
      "material",
      "emissive",
      projecteurAllume ? "#E8F2FF" : "#000000"
    );

    ecran.setAttribute(
      "material",
      "emissiveIntensity",
      projecteurAllume ? 3 : 0
    );

    // Lumières du projecteur et de l'écran.
    spot.setAttribute("light", "intensity", projecteurAllume ? 8 : 0);
    lumiere.setAttribute("light", "intensity", projecteurAllume ? 9 : 0);

    // Son : ne démarrer qu'après autorisation du navigateur.
    const son = projecteur.components.sound;

    if (son) {
      if (!projecteurAllume) {
        son.stopSound();
      } else if (projecteur.dataset.audioAutorise === "true") {
        son.playSound();
      }
    }
  }
});
