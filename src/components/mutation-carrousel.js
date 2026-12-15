import AFRAME from "aframe";

const THREE = AFRAME.THREE;
const seuilEcran = -10.475; // Face avant de l'écran d'origine.
const distanceFondu = 1.3;

// Durées en millisecondes.
const dureeTour = 40000;
const dureeAcceleration = 3000;
const dureeFondu = 650;

AFRAME.registerComponent("mutation-carrousel", {
  init() {
    this.scene = this.el.sceneEl;
    this.visiteur = document.getElementById("visiteur");
    this.rig = document.getElementById("rig");
    this.fondu = document.getElementById("fondu-mutation");
    this.ambiance = document.getElementById("ambiance");
    this.sol = document.getElementById("sol");
    this.pivot = document.getElementById("pivot-carrousel");
    this.cinema = document.getElementById("cinema-initial");

    this.projecteurAllume = false;
    this.mutation = false;
    this.tempsMutation = 0;
    this.opacite = 0;
    this.position = new THREE.Vector3();
    this.precedente = null;

    this.autoriserPassage = () => {
      this.projecteurAllume = true;
      this.precedente = null;
    };
    this.scene.addEventListener("projecteur-allume", this.autoriserPassage);

    this.preparerFondu = () => {
      const mesh = this.fondu.getObject3D("mesh");
      if (mesh) mesh.renderOrder = 9999;
    };
    this.fondu.addEventListener("object3dset", this.preparerFondu);
    this.preparerFondu();
  },

  tick(temps) {
    // Une fois la mutation passée, seul le fondu reste à terminer.
    // Aucun test de franchissement n'est effectué dans la salle rouge.
    if (this.mutation) {
      const p = Math.min(1, (temps - this.tempsMutation) / dureeFondu);
      this.afficherFondu(1 - p * p * (3 - 2 * p));
      return;
    }
    if (!this.projecteurAllume) return;

    this.visiteur.object3D.getWorldPosition(this.position);
    const { x, y, z } = this.position;
    const distance = z - seuilEcran;
    const devantEcran = Math.abs(x) <= 4 && y >= 0.25 && y <= 4.75;
    const approche = devantEcran && distance >= 0
      ? THREE.MathUtils.clamp(1 - distance / distanceFondu, 0, 1)
      : 0;
    this.afficherFondu(approche * approche);

    if (this.precedente && this.precedente.z > seuilEcran && z <= seuilEcran) {
      const t = (this.precedente.z - seuilEcran) / (this.precedente.z - z);
      const xPassage = THREE.MathUtils.lerp(this.precedente.x, x, t);
      const yPassage = THREE.MathUtils.lerp(this.precedente.y, y, t);
      if (Math.abs(xPassage) <= 4 && yPassage >= 0.25 && yPassage <= 4.75) {
        this.declencherMutation(temps);
        return;
      }
    }
    if (!this.precedente) this.precedente = new THREE.Vector3();
    this.precedente.copy(this.position);
  },

  afficherFondu(opacite) {
    if (this.opacite === opacite) return;
    this.opacite = opacite;
    this.fondu.setAttribute("visible", opacite > 0);
    this.fondu.setAttribute("material", "opacity", opacite);
  },

  declencherMutation(temps) {
    this.mutation = true; // Etat définitif : retour interdit.
    this.tempsMutation = temps;
    this.afficherFondu(1);

    // La même salle, sans aucune duplication de modèle.
    this.scene.setAttribute("background", "color", "#510F1D");
    this.scene.setAttribute("fog", "color", "#510F1D");
    this.scene.setAttribute("fog", "density", 0.09);
    this.ambiance.setAttribute("light", "color", "#FFD0AE");
    this.ambiance.setAttribute("light", "intensity", 0.9);
    this.sol.setAttribute("material", "color", "#240C24");

    // La salle rouge se trouve vraiment de l'autre côté de l'écran.
    // On pivote le décor autour du centre de l'écran (z = -10.5),
    // sous le fondu blanc : z devient -21 - z. L'écran garde sa place.
    // Le visiteur ne subit aucun demi-tour et continue dans le même sens.
    this.cinema.setAttribute("rotation", "0 180 0");

    // Sortir de quelques centimètres de la surface arrière de l'écran.
    // Ne jamais reculer si le visiteur avait déjà franchi toute l'épaisseur.
    const rigPos = this.rig.getAttribute("position");
    const sortieZ = Math.min(this.position.z, -10.62);
    this.rig.setAttribute("position", {
      x: rigPos.x, y: rigPos.y,
      z: rigPos.z + sortieZ - this.position.z
    });

    // Axe fixe au point de sortie. Le décalage inverse du décor
    // conserve exactement sa position quand la rotation commence.
    const x = this.position.x;
    this.pivot.setAttribute("position", { x, y: 0, z: sortieZ });
    this.cinema.setAttribute("position", { x: -x, y: 0, z: -21 - sortieZ });

    // Avec easeInQuad, la vitesse moyenne vaut la moitié de la vitesse finale.
    const angle = (360 / dureeTour) * dureeAcceleration / 2;
    this.pivot.setAttribute("animation__depart", {
      property: "rotation",
      from: "0 0 0",
      to: `0 ${angle} 0`,
      delay: dureeFondu,
      dur: dureeAcceleration,
      easing: "easeInQuad",
      startEvents: "demarrer"
    });
    this.pivot.setAttribute("animation__tour", {
      property: "rotation",
      from: `0 ${angle} 0`,
      to: `0 ${angle + 360} 0`,
      dur: dureeTour,
      easing: "linear",
      loop: true,
      startEvents: "animationcomplete__depart"
    });
    this.pivot.emit("demarrer", {}, false);
    this.scene.emit("mutation", {}, false);
  },

  remove() {
    this.scene.removeEventListener("projecteur-allume", this.autoriserPassage);
    this.fondu.removeEventListener("object3dset", this.preparerFondu);
  }
});
