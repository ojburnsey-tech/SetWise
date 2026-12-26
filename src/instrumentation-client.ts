if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  import("@sentry/nextjs").then((Sentry) =>
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0,
        beforeSend: event => ({
          type:event.type,
          event_id:event.event_id,
          timestamp:event.timestamp,
          level:event.level,
          message:"SetAndMark application error",
          environment:event.environment,
          release:event.release,
        }),
    }),
  );
}
