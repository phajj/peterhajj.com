import { find, prefersReducedMotion } from "../viewers/viewer.ts";

/**
 * Adds the moving network behind the greeting.
 * The greeting is plain HTML, so it shows right away and stays if the network can't run.
 */
async function startHero(): Promise<void> {
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero) return;
  const stage = find(hero, ".hero-stage");
  const button = find<HTMLButtonElement>(hero, ".hero-pause");
  try {
    const { NetworkScene } = await import("./NetworkScene.ts"); // Three.js is large, so it loads after the text
    const scene = new NetworkScene(stage, hero);
    let isMoving = !prefersReducedMotion();
    const show = () => {
      scene.setMoving(isMoving);
      button.textContent = isMoving ? "Pause animation" : "Play animation";
    };
    button.addEventListener("click", () => {
      isMoving = !isMoving;
      show();
    });
    show();
    button.hidden = false;
  } catch (error) {
    stage.replaceChildren(); // For example, when WebGL is turned off
    console.info("The animated background could not start.", error);
  }
}

void startHero();
