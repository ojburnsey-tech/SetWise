import type { GlassHandle } from "./engine";

const interactive = "(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function attachGlass(root: HTMLElement, canvas: HTMLCanvasElement, menu: boolean) {
  const media = window.matchMedia(interactive);
  let handle: GlassHandle | null = null;
  let revision = 0;
  function stop() {
    revision++;
    handle?.destroy();
    handle = null;
    canvas.hidden = true;
    root.classList.remove("has-webgl");
  }
  function update() {
    stop();
    if (!media.matches) return;
    const current = revision;
    import("./engine").then(({ mountGlass }) => {
      if (current !== revision) return;
      canvas.hidden = false;
      handle = mountGlass(root, canvas, { menu });
      if (!handle) stop();
    }).catch(() => {
      if (current === revision) stop();
    });
  }
  media.addEventListener("change", update);
  update();
  return () => {
    media.removeEventListener("change", update);
    stop();
  };
}
