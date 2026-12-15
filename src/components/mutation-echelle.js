import AFRAME from "aframe";

const THREE = AFRAME.THREE;
const seuilEcran = -10.475; // Face avant de l'écran d'origine.
const distanceFondu = 1.3;

// Le facteur d'échelle du décor, et non de la caméra du visiteur.
const facteurEchelle = 5;
const dureeAgrandissement = 3200;
const pivotZ = -13.895; // Centre au sol de la rangée la plus proche après le passage.

AFRAME.registerComponent("mutation-echelle", {
  init() {
    this.scene = this.el.sceneEl;
    this.visiteur = document.getElementById("visiteur");
    this.rig = document.getElementById("rig");
    this.fondu = document.getElementById("fondu-mutation");
    this.ambiance = document.getElementById("ambiance");
    this.sol = document.getElementById("sol");
    this.pivot = document.getElementById("pivot-echelle");
    this.spot = document.getElementById("spot-projecteur");
    this.lumiere = document.getElementById("lumiere-ecran");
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
      const p = Math.min(1, (temps - this.tempsMutation) / 650);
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
    this.scene.setAttribute("background", "color", "#A64739");
    this.scene.setAttribute("fog", "color", "#A64739");
    this.scene.setAttribute("fog", "density", 0.032);
    this.ambiance.setAttribute("light", "color", "#FFD0AE");
    this.ambiance.setAttribute("light", "intensity", 0.9);
    this.sol.setAttribute("material", "color", "#240C24");
    // Le sol reste à y = 0 et couvre aussi la salle agrandie.
    this.sol.setAttribute("geometry", "width", 300);
    this.sol.setAttribute("geometry", "height", 300);

    // La salle rouge se trouve vraiment de l'autre côté de l'écran.
    // On pivote le décor autour du centre de l'écran (z = -10.5),
    // sous le fondu blanc : z devient -21 - z. L'écran garde sa place.
    // Le visiteur ne subit aucun demi-tour et continue dans le même sens.
    this.cinema.setAttribute("rotation", "0 180 0");
    // Le parent définit le point fixe de la future transformation :
    // initialement, -13.895 - 7.105 = -21 (position identique).
    this.pivot.setAttribute("position", { x: 0, y: 0, z: pivotZ });
    this.cinema.setAttribute("position", { x: 0, y: 0, z: -21 - pivotZ });

    // Sortir de quelques centimètres de la surface arrière de l'écran.
    // Ne jamais reculer si le visiteur avait déjà franchi toute l'épaisseur.
    const rigPos = this.rig.getAttribute("position");
    const sortieZ = Math.min(this.position.z, -10.62);
    this.rig.setAttribute("position", {
      x: rigPos.x, y: rigPos.y,
      z: rigPos.z + sortieZ - this.position.z
    });

    // Après le fondu, toute la salle grandit autour d'un pivot au sol.
    // Les fauteuils conservent leurs espacements relatifs et restent au sol.
    // Le projecteur, son support, l'écran, le halo et le faisceau sont
    // agrandis ensemble : aucune perte d'alignement.
    // Le visiteur ne fait PAS partie de ce groupe : il garde sa taille.
    // Animation native du cours (chapitre 6, scale et startEvents).
    const animationEchelle = {
      delay: 750,
      dur: dureeAgrandissement,
      easing: "easeInOutSine",
      startEvents: "agrandir"
    };
    this.pivot.setAttribute("animation__echelle", {
      ...animationEchelle,
      property: "scale",
      from: "1 1 1",
      to: `${facteurEchelle} ${facteurEchelle} ${facteurEchelle}`
    });

    // Les distances de portée des lumières sont exprimées en mètres ;
    // on les adapte à l'échelle sans arrêter le clignotement d'origine.
    this.spot.setAttribute("animation__portee", {
      ...animationEchelle, property: "light.distance",
      from: 18, to: 18 * facteurEchelle
    });
    this.lumiere.setAttribute("animation__portee", {
      ...animationEchelle, property: "light.distance",
      from: 7, to: 7 * facteurEchelle
    });
    this.pivot.emit("agrandir", {}, false);
    this.spot.emit("agrandir", {}, false);
    this.lumiere.emit("agrandir", {}, false);

    this.scene.emit("mutation", {}, false);
  },

  remove() {
    this.scene.removeEventListener("projecteur-allume", this.autoriserPassage);
    this.fondu.removeEventListener("object3dset", this.preparerFondu);
  }
});
