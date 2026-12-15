import AFRAME from "aframe";

const THREE = AFRAME.THREE;

// PARAMETRES

const seuilEcran = -10.475;
const distanceFondu = 1.3;

const dureeRepli = 14000;
const decalage = 900;

const angles = [12, 20, 24, 28, 30];
const dureeFondu = 650;

AFRAME.registerComponent("mutation-repli", {
  // INITIALISATION

  init() {
    this.scene = this.el.sceneEl;
    this.visiteur = document.getElementById("visiteur");
    this.rig = document.getElementById("rig");
    this.fondu = document.getElementById("fondu-mutation");
    this.ambiance = document.getElementById("ambiance");
    this.sol = document.getElementById("sol");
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

  // TRANSITION

  tick(temps) {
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
    const approche =
      devantEcran && distance >= 0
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

  // FONDU

  afficherFondu(opacite) {
    if (this.opacite === opacite) return;
    this.opacite = opacite;
    this.fondu.setAttribute("visible", opacite > 0);
    this.fondu.setAttribute("material", "opacity", opacite);
  },

  // MUTATION

  declencherMutation(temps) {
    this.mutation = true;
    this.tempsMutation = temps;
    this.afficherFondu(1);

    this.scene.setAttribute("background", "color", "#510F1D");
    this.scene.setAttribute("fog", "color", "#510F1D");
    this.scene.setAttribute("fog", "density", 0.09);
    this.ambiance.setAttribute("light", "color", "#FFD0AE");
    this.ambiance.setAttribute("light", "intensity", 0.9);
    this.sol.setAttribute("material", "color", "#240C24");

    this.cinema.setAttribute("rotation", "0 180 0");

    const rigPos = this.rig.getAttribute("position");
    const sortieZ = Math.min(this.position.z, -10.62);
    this.rig.setAttribute("position", {
      x: rigPos.x,
      y: rigPos.y,
      z: rigPos.z + sortieZ - this.position.z,
    });

    this.cinema.setAttribute("position", "0 0 -21");

    angles.forEach((angle, i) => {
      const attente = dureeFondu + (angles.length - 1 - i) * decalage;
      this.replierColonne("gauche-" + (i + 1), -angle, attente);
      this.replierColonne("droite-" + (i + 1), angle, attente);
    });
    this.scene.emit("mutation", {}, false);
  },

  // REPLI

  replierColonne(id, angle, attente) {
    const colonne = document.getElementById(id);
    colonne.setAttribute("animation__repli", {
      property: "rotation",
      from: "0 0 0",
      to: `0 0 ${angle}`,
      delay: attente,
      dur: dureeRepli,
      easing: "easeInOutSine",
      startEvents: "replier",
    });
    colonne.emit("replier", {}, false);
  },

  // NETTOYAGE

  remove() {
    this.scene.removeEventListener("projecteur-allume", this.autoriserPassage);
    this.fondu.removeEventListener("object3dset", this.preparerFondu);
  },
});
