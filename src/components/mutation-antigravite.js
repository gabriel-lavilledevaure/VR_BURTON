import AFRAME from "aframe";

const THREE = AFRAME.THREE;

// PARAMETRES

const seuilEcran = -10.475;
const distanceFondu = 1.3;

const attente = 100;
const dureeEnvol = 2400;
const demiPeriode = 5200;
const oscillation = 0.18;
const inclinaison = 7;
const hauteurMin = 0.9;
const hauteurMax = 4.6;
const hauteurProjection = 1.65;
const tailles = [1, 0.5, 1.25, 1, 0.7, 1.4, 1, 0.85];

const geants = { 25: 3, 29: 4, 56: 3.5 };

const dureeFondu = 650;

AFRAME.registerComponent("mutation-antigravite", {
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

    this.scene.emit("mutation", {}, false);
    this.envol();
  },

  // FAUTEUILS

  envol() {
    const sieges = this.cinema.querySelectorAll('[mixin="fauteuil"]');
    sieges.forEach((siege, index) => {
      const i = index + Math.floor(index / 5);
      const taille = geants[i + 1] || tailles[i % tailles.length];

      const depart = siege.getAttribute("position");
      const x = depart.x * (taille >= 3 ? 2.2 : 1.65);
      const hauteur =
        hauteurMin + ((hauteurMax - hauteurMin) * ((i * 23) % 61)) / 60;
      const y = depart.y + hauteur + (taille - 1) * 0.735;
      this.soulever(siege, i, x, y, taille);
    });

    // POP-CORNS

    this.cinema.querySelectorAll('[mixin="popcorn"]').forEach((pot, i) => {
      const depart = pot.getAttribute("position");
      this.soulever(pot, i + 60, depart.x * 1.35, 1.3 + i * 0.54, 1);
    });

    // PROJECTION

    const projection = document.getElementById("projection");
    this.soulever(projection, 68, 0, hauteurProjection, 1, 1);
  },

  // ENVOL

  soulever(objet, i, x, y, taille, angle = inclinaison) {
    const z = objet.getAttribute("position").z;
    const rotation = objet.getAttribute("rotation").y;

    const colonne = Math.floor((i % 30) / 6);
    const delai = attente + (4 - colonne) * 190 + (i % 6) * 65;
    const duree = dureeEnvol + (i % 6) * 130;
    const arrivee = `${x} ${y} ${z}`;

    objet.setAttribute("animation__envol", {
      property: "position",
      to: arrivee,
      delay: delai,
      dur: duree,
      easing: "easeInOutSine",
    });

    // ECHELLE

    if (taille !== 1) {
      const k = objet.getAttribute("scale").x * taille;
      objet.setAttribute("animation__taille", {
        property: "scale",
        to: `${k} ${k} ${k}`,
        delay: delai + 250,
        dur: duree - 250,
        easing: "easeInOutSine",
      });
    }

    // FLOTTAISON

    const boucle = {
      startEvents: "animationcomplete__envol",
      dir: "alternate",
      loop: true,
      easing: "easeInOutSine",
    };
    const sens = i % 2 === 0 ? 1 : -1;
    objet.setAttribute("animation__flottaison", {
      ...boucle,
      property: "position",
      from: arrivee,
      to: `${x} ${y + sens * oscillation * 2} ${z}`,
      dur: demiPeriode + (i % 7) * 430,
    });
    objet.setAttribute("animation__bascule", {
      ...boucle,
      property: "rotation",
      to: `${angle * 0.5} ${rotation + sens * angle} ${-sens * angle}`,
      dur: demiPeriode * 1.5 + (i % 9) * 380,
    });
  },

  // NETTOYAGE

  remove() {
    this.scene.removeEventListener("projecteur-allume", this.autoriserPassage);
    this.fondu.removeEventListener("object3dset", this.preparerFondu);
  },
});
