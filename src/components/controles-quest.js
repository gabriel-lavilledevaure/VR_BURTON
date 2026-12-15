import AFRAME from "aframe";

const THREE = AFRAME.THREE;

// MANETTES

AFRAME.registerComponent("controles-quest", {
  schema: {
    vitesse: { default: 1.2 },
    zoneMorte: { default: 0.15 },
    angle: { default: 30 },
  },

  init() {
    this.rig = this.el.object3D;
    this.tete = document.getElementById("visiteur").object3D;
    this.joystick = new THREE.Vector2();
    this.avant = new THREE.Vector3();
    this.pivot = new THREE.Vector3();
    this.apres = new THREE.Vector3();
    this.reset = () => {
      this.joystick.set(0, 0);
      this.rotationPrete = true;
    };
    this.reset();
    this.el.sceneEl.addEventListener("exit-vr", this.reset);
  },

  events: {
    thumbstickmoved(event) {
      const { x, y } = event.detail;
      if (event.target.id === "main-gauche") {
        this.joystick.set(x, y);
      }
      if (event.target.id === "main-droite") {
        if (Math.hypot(x, y) < 0.3) this.rotationPrete = true;
        if (this.rotationPrete && Math.abs(x) >= 0.7) {
          this.rotationPrete = false;
          this.tourner(-Math.sign(x) * this.data.angle);
        }
      }
    },

    controllerdisconnected() {
      this.reset();
    },
  },

  // DEPLACEMENT

  tick(temps, delta) {
    const force = this.joystick.length();
    const { vitesse, zoneMorte } = this.data;
    if (force <= zoneMorte || !delta) return;

    this.el.sceneEl.camera.getWorldDirection(this.avant);
    this.avant.y = 0;
    if (this.avant.lengthSq() < 0.0001) return;
    this.avant.normalize();

    const intensite = (Math.min(force, 1) - zoneMorte) / (1 - zoneMorte);
    const pas = (vitesse * intensite * Math.min(delta, 100)) / 1000;
    const { x, y } = this.joystick;
    const avant = this.avant;
    this.rig.position.x += ((-y * avant.x - x * avant.z) * pas) / force;
    this.rig.position.z += ((-y * avant.z + x * avant.x) * pas) / force;
  },

  // ROTATION

  tourner(angle) {
    this.tete.getWorldPosition(this.pivot);
    this.rig.rotation.y += THREE.MathUtils.degToRad(angle);
    this.tete.getWorldPosition(this.apres);
    this.rig.position.x += this.pivot.x - this.apres.x;
    this.rig.position.z += this.pivot.z - this.apres.z;
  },

  pause() {
    this.reset();
  },

  remove() {
    this.el.sceneEl.removeEventListener("exit-vr", this.reset);
  },
});
