const w = (2 * Math.PI) / 0.22;

export function advanceSpring(position: number, velocity: number, target: number, seconds: number) {
  const steps = Math.max(1, Math.ceil(seconds / 0.008));
  const dt = seconds / steps;
  for (let i = 0; i < steps; i++) {
    const a = -w * w * (position - target) - 2 * w * velocity;
    velocity += a * dt;
    position += velocity * dt;
  }
  return { position, velocity };
}
