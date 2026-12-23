type Clock = { remaining: number; started: number | null };

export function initialClock(): Clock {
  return { remaining: 600000, started: null };
}

function left(clock: Clock, now: number) {
  const elapsed = clock.started === null ? 0 : Math.max(now - clock.started, 0);
  return Math.max(0, clock.remaining - elapsed);
}

export function clockReading(clock: Clock, now: number) {
  return Math.ceil(left(clock, now) / 1000);
}

export function toggleClock(clock: Clock, now: number): Clock {
  if (clock.started === null) return { ...clock, started: now };
  return { remaining: left(clock, now), started: null };
}
