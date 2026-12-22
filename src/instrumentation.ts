import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      const Sentry = await import("@sentry/nextjs");
      Sentry.init({
        dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
        environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
        tracesSampleRate: 0,
        sendDefaultPii:false,
        maxBreadcrumbs:0,
        beforeSend: event => ({
          type:event.type,
          event_id:event.event_id,
          timestamp:event.timestamp,
          level:event.level,
          message:"Setwise application error",
          environment:event.environment,
          release:event.release,
        }),
      });
    }
    const { dbReady } = await import("@/lib/db");
    await dbReady();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(...args);
};
