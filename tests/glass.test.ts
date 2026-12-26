import { afterEach, expect, it, vi } from "vitest";
import { attachGlass } from "@/lib/glass/activate";
import { advanceSpring } from "@/lib/glass/spring";

const engine = vi.hoisted(() => ({ mountGlass: vi.fn() }));
vi.mock("@/lib/glass/engine", () => engine);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function surface(initial: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches: initial,
    addEventListener: (_: string, callback: () => void) => listeners.add(callback),
    removeEventListener: (_: string, callback: () => void) => listeners.delete(callback),
  };
  const matchMedia = vi.fn(() => media);
  vi.stubGlobal("window", { matchMedia });
  const remove = vi.fn();
  const root = { classList: { remove } } as unknown as HTMLElement;
  const canvas = { hidden: false } as HTMLCanvasElement;
  const detach = attachGlass(root, canvas, false);
  return { matchMedia, canvas, detach, remove, listeners, change(matches: boolean) {
    media.matches = matches;
    listeners.forEach(fn => fn());
  } };
}

it("uses static glass by default on small, touch and reduced motion screens", async () => {
  const { matchMedia, detach, canvas } = surface(false);
  expect(matchMedia).toHaveBeenCalledWith(expect.stringMatching(/min-width:.*hover: hover.*pointer: fine.*prefers-reduced-motion: no-preference/));
  await vi.dynamicImportSettled();
  expect(engine.mountGlass).not.toHaveBeenCalled();
  expect(canvas.hidden).toBe(true);
  detach();
});

it("stops drawing when the screen or motion preference changes and releases every listener", async () => {
  const destroy = vi.fn();
  engine.mountGlass.mockReturnValue({ destroy });
  const { change, detach, canvas, remove, listeners } = surface(true);
  await vi.dynamicImportSettled();
  expect(engine.mountGlass).toHaveBeenCalledTimes(1);
  expect(canvas.hidden).toBe(false);
  change(false);
  expect(destroy).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledWith("has-webgl");
  expect(canvas.hidden).toBe(true);
  change(true);
  await vi.dynamicImportSettled();
  expect(engine.mountGlass).toHaveBeenCalledTimes(2);
  detach();
  expect(destroy).toHaveBeenCalledTimes(2);
  expect(listeners.size).toBe(0);
});

it("ignores a late graphics module after leaving the page", async () => {
  const { detach } = surface(true);
  detach();
  await vi.dynamicImportSettled();
  expect(engine.mountGlass).not.toHaveBeenCalled();
});

it.each([20, 30, 60, 120])("settles after a pointer movement at %i frames per second", fps => {
  let position = 10;
  let velocity = 0;
  for (let frame = 0; frame < fps; frame++) {
    const next = advanceSpring(position, velocity, 1420, 1 / fps);
    expect(next.position).toBeGreaterThanOrEqual(position);
    expect(next.position).toBeLessThanOrEqual(1420);
    ({ position, velocity } = next);
  }
  expect(position).toBeCloseTo(1420);
  expect(velocity).toBeCloseTo(0);
});
