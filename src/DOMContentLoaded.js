document.addEventListener("DOMContentLoaded", function () {
  const interaction = document.getElementById("interaction-projecteur");
  const projecteur = document.getElementById("projecteur");
  const ecran = document.getElementById("ecran");
  const faisceau = document.getElementById("faisceau");
  const halo = document.getElementById("halo-ecran");
  const spot = document.getElementById("spot-projecteur");
  const lumiere = document.getElementById("lumiere-ecran");

  let projecteurAllume = true;
  let minuteur = null;

  // DETECTION DU REGARD

  interaction.addEventListener("mouseenter", function () {
    clearTimeout(minuteur);

    minuteur = setTimeout(function () {
      projecteurAllume = !projecteurAllume;

      // FAISCEAU ET HALO

      faisceau.setAttribute("visible", projecteurAllume);
      halo.setAttribute("visible", projecteurAllume);

      // ACTIVATION DES ANIMATIONS

      ecran.setAttribute("animation", "enabled", projecteurAllume);
      spot.setAttribute("animation", "enabled", projecteurAllume);

      // ECRAN LUMINEUX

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

      // LUMIERES DU PROJECTEUR ET DE L'ECRAN

      spot.setAttribute("light", "intensity", projecteurAllume ? 8 : 0);

      lumiere.setAttribute("light", "intensity", projecteurAllume ? 9 : 0);

      // SON DU PROJECTEUR

      if (projecteur.components.sound) {
        if (projecteurAllume === true) {
          projecteur.components.sound.playSound();
        } else {
          projecteur.components.sound.stopSound();
        }
      }

      minuteur = null;
    }, 2000);
  });

  // ANNULATION SI LE VISITEUR DETOURNE LE REGARD

  interaction.addEventListener("mouseleave", function () {
    clearTimeout(minuteur);

    minuteur = null;
  });
});
