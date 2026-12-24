const frequency = (2 * Math.PI) / 0.22;

export function advanceSpring(position: number, velocity: number, target: number, seconds: number) {
  const offset = position - target;
  const drift = (velocity + frequency * offset) * seconds;
  const decay = Math.exp(-frequency * seconds);
  return {
    position: target + (offset + drift) * decay,
    velocity: (velocity - frequency * drift) * decay,
  };
}
