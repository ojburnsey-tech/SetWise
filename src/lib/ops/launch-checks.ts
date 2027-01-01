export type LaunchCheck = { label: string; state: "ready" | "todo" | "optional"; note: string };

type Env = Record<string, string | undefined>;

const PRICED = ["claude-sonnet-5-6", "claude-sonnet-5-5"];
const LEGAL = ["LEGAL_NAME", "LEGAL_ADDRESS", "LEGAL_PHONE", "LEGAL_ICO_NUMBER", "LEGAL_DATABASE_HOST", "LEGAL_DATABASE_REGION", "NEXT_PUBLIC_SUPPORT_EMAIL"];
const STRIPE = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_PRICE_PRO", "STRIPE_PRICE_TUTOR", "STRIPE_PRICE_SCHOOL_SEAT"];

function origin(value: string | undefined) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

export function launchChecks(env: Env): LaunchCheck[] {
  const has = (name: string) => Boolean(env[name]?.trim());
  const missing = (names: string[]) => names.filter((name) => !has(name));
  const check = (label: string, problem: string | null | false, ready: string): LaunchCheck => ({ label, state: problem ? "todo" : "ready", note: problem || ready });
  const pair = (label: string, names: string[], off: string, on: string): LaunchCheck => {
    const gaps = missing(names);
    if (gaps.length === names.length) return { label, state: "optional", note: off };
    return check(label, gaps.length > 0 && `Add ${gaps.join(" and ")}.`, on);
  };

  const site = origin(env.BETTER_AUTH_URL);
  const secret = env.BETTER_AUTH_SECRET ?? "";
  const key = env.ANTHROPIC_API_KEY ?? "";
  const demo = !key || key.includes("dummy") || key.includes("replace-me");
  const model = env.ANTHROPIC_MODEL || PRICED[0];
  const cap = Number(env.AI_DAILY_LIMIT_PENCE || 1000);
  const cron = env.CRON_SECRET ?? "";
  const stripeGaps = missing(STRIPE);
  const legalGaps = missing(LEGAL);

  return [
    check("Site address", !site ? "Set BETTER_AUTH_URL to the https address of the site." : origin(env.NEXT_PUBLIC_APP_URL) !== site && "Set NEXT_PUBLIC_APP_URL to the same address as BETTER_AUTH_URL.", site ?? ""),
    check("Sign-in secret", (secret.length < 32 || secret.includes("change-me")) && "Set BETTER_AUTH_SECRET to a new random string of at least 32 characters.", "Set."),
    check("Database", !has("DATABASE_URL") && "Set DATABASE_URL.", "Connected."),
    check("Paper writer", demo ? "Add ANTHROPIC_API_KEY. Until then every paper is a demo." : !PRICED.includes(model) && missing(["AI_INPUT_USD_PER_MILLION", "AI_OUTPUT_USD_PER_MILLION"]).length > 0 && `Add both AI prices for ${model}, or no paper can be written.`, `Writing with ${model}.`),
    check("Daily AI limit", !(Number.isSafeInteger(cap) && cap > 0) && "Set AI_DAILY_LIMIT_PENCE to a whole number of pence.", `£${(cap / 100).toFixed(2)} a day.`),
    check("Email", !has("RESEND_API_KEY") ? "Add RESEND_API_KEY. Nobody can sign in by email without it." : (!has("EMAIL_FROM") || env.EMAIL_FROM!.includes("example.com")) && "Set EMAIL_FROM to an address on your verified domain.", `Sending from ${env.EMAIL_FROM}.`),
    check("Alert emails", !has("ADMIN_EMAILS") && "Set ADMIN_EMAILS.", "Going to the addresses in ADMIN_EMAILS."),
    check("Scheduled jobs", (cron.length < 16 || cron !== cron.trim()) && "Set CRON_SECRET to a random string of at least 16 characters, with no spaces.", "Secret set."),
    check("Legal details", legalGaps.length > 0 && `Add ${legalGaps.join(", ")}. Nobody can buy a plan until they're set.`, "Complete."),
    stripeGaps.length === STRIPE.length
      ? { label: "Payments", state: "optional", note: "Off. Teachers can use the free plan only." }
      : check("Payments", stripeGaps.length ? `Add ${stripeGaps.join(" and ")}.` : env.STRIPE_SECRET_KEY!.includes("_test_") && "Stripe is in test mode, so no real payment will be taken.", "Live."),
    pair("Google sign-in and Classroom", ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], "Off. The Google button is hidden.", "On. Classroom also needs Google's approval."),
    pair("Microsoft sign-in", ["MICROSOFT_CLIENT_ID", "MICROSOFT_CLIENT_SECRET"], "Off. The Microsoft button is hidden.", "On. The secret expires, so note the date."),
    pair("Phone notifications", ["PUSH_PUBLIC_KEY", "PUSH_PRIVATE_KEY"], "Off. Teachers still get the paper-ready email.", "On."),
    has("NEXT_PUBLIC_SENTRY_DSN") ? check("Error reports", null, "On.") : { label: "Error reports", state: "optional", note: "Off. Add NEXT_PUBLIC_SENTRY_DSN to turn them on." },
    ...(env.TEACHER_NETWORK === "on" ? [{ label: "Sharing between schools", state: "todo" as const, note: "This is on. Leave it off until the steps in docs/legal/safety.md are finished." }] : []),
  ];
}
