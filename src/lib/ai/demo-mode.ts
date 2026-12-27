export function isDemoMode() {
  const key = process.env.ANTHROPIC_API_KEY ?? "";
  return !key || key.includes("dummy") || key.includes("replace-me");
}
