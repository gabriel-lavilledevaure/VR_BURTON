import AFRAME from "aframe";

const THREE = AFRAME.THREE;

// COULEURS GLB

const palettes = {
  fauteuil: {
    mat8: { bleu: "#496694", rouge: "#9B3F55" },
    mat23: { bleu: "#192439", rouge: "#331622" },
  },
  popcorn: {
    mat12: { bleu: "#798AA2", rouge: "#A76B70" },
    mat21: { bleu: "#5C718D", rouge: "#92525E" },
    mat8: { bleu: "#344866", rouge: "#632A3B" },
  },
  projecteur: {
    Grey: { bleu: "#526581", rouge: "#86505C" },
    Back: { bleu: "#202D43", rouge: "#3A1D29" },
  },
};

const dureeTransition = 650;

// MATERIAUX

AFRAME.registerComponent("tint", {
  schema: { type: "string" },

  init() {
    this.materiaux = new Map();
    this.progression = 0;
    this.debut = null;

    this.charger = () => {
      this.liberer();
      this.el.object3D.traverse((objet) => {
        if (!objet.isMesh) return;
        objet.material = Array.isArray(objet.material)
          ? objet.material.map((m) => this.teinter(m))
          : this.teinter(objet.material);
      });
    };

    this.mutation = () => {
      this.debut = this.el.sceneEl.time;
    };

    this.el.addEventListener("model-loaded", this.charger);
    this.el.sceneEl.addEventListener("mutation", this.mutation);
    if (this.el.getObject3D("mesh")) this.charger();
  },

  teinter(original) {
    const nuances = palettes[this.data][original.name];
    if (!nuances) return original;
    if (!this.materiaux.has(original)) {
      const copie = original.clone();
      const bleu = new THREE.Color(nuances.bleu);
      const rouge = new THREE.Color(nuances.rouge);
      copie.fog = true;
      copie.color.lerpColors(bleu, rouge, this.progression);
      this.materiaux.set(original, { copie, bleu, rouge });
    }
    return this.materiaux.get(original).copie;
  },

  // TRANSITION

  tick(temps) {
    if (this.debut === null) return;
    const t = THREE.MathUtils.clamp(
      (temps - this.debut) / dureeTransition,
      0,
      1
    );
    this.progression = t * t * (3 - 2 * t);
    for (const { copie, bleu, rouge } of this.materiaux.values()) {
      copie.color.lerpColors(bleu, rouge, this.progression);
    }
    if (t === 1) this.debut = null;
  },

  // NETTOYAGE

  liberer() {
    for (const { copie } of this.materiaux.values()) copie.dispose();
    this.materiaux.clear();
  },

  remove() {
    this.el.removeEventListener("model-loaded", this.charger);
    this.el.sceneEl.removeEventListener("mutation", this.mutation);
    this.liberer();
  },
});
