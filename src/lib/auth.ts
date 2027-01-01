import "server-only";
import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, magicLink, organization } from "better-auth/plugins";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { operation, subscription, departmentSettings } from "@/lib/db/app-schema";
import { rateLimit, invitation } from "@/lib/db/auth-schema";
import { sendEmail } from "@/lib/email/send";
import { inviteEmail, signInEmail } from "@/lib/email/templates";
import { prepareClosure } from "@/lib/account-closure";
import { plainText } from "@/lib/network/types";
import { checkSecret, microsoftVerified } from "@/lib/sign-in-safety";
import { appUrl } from "@/lib/site";

const googleOn = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const microsoftOn = Boolean(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET);

checkSecret(process.env);

const LINKS_PER_EMAIL = 5;
const LINK_WINDOW_MS = 60 * 60 * 1000;

async function allowLinkTo(email: string) {
  const now = Date.now();
  const key = `magic-link:${email.trim().toLowerCase()}`;
  const [row] = await db
    .insert(rateLimit)
    .values({ id: crypto.randomUUID(), key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${rateLimit.lastRequest} < ${now - LINK_WINDOW_MS} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${rateLimit.lastRequest} < ${now - LINK_WINDOW_MS} then ${now} else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count });
  return (row?.count ?? 0) <= LINKS_PER_EMAIL;
}

export const providers = { google: googleOn, microsoft: microsoftOn };

export const auth = betterAuth({
  appName: "Setwise",
  baseURL: process.env.BETTER_AUTH_URL ?? appUrl(),
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: false },
  },
  account: {
    accountLinking: { enabled: true, trustedProviders: [] },
    encryptOAuthTokens: true,
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    storage: "database",
    customRules: {
      "/sign-in/magic-link": { window: 60, max: 20 },
      "/magic-link/verify": { window: 60, max: 30 },
      "/sign-in/email-otp": { window: 60, max: 30 },
    },
  },
  disabledPaths: [
    "/email-otp/send-verification-otp",
    "/email-otp/check-verification-otp",
    "/email-otp/verify-email",
    "/email-otp/request-password-reset",
    "/email-otp/reset-password",
    "/forget-password/email-otp",
    "/email-otp/request-email-change",
    "/email-otp/change-email",
  ],
  user: {
    deleteUser: {
      enabled:true,
      beforeDelete: u => prepareClosure(u.id),
      afterDelete:async u => {
        await db.transaction(async tx => {
          await tx.delete(subscription).where(and(eq(subscription.referenceType,"user"),eq(subscription.referenceId,u.id),inArray(subscription.status,["canceled","incomplete_expired"])));
          await tx.delete(operation).where(inArray(operation.key,["checkout:user:"+u.id,"subscription:user:"+u.id]));
          await tx.delete(rateLimit).where(eq(rateLimit.key,"magic-link:"+u.email.trim().toLowerCase()));
          await tx.delete(invitation).where(eq(invitation.email,u.email.toLowerCase()));
          await tx.update(departmentSettings).set({memberLimits:sql`${departmentSettings.memberLimits} - ${u.id}::text`}).where(sql`${departmentSettings.memberLimits} ? ${u.id}`);
        });
      },
    },
  },
  socialProviders: {
    ...(googleOn
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            accessType: "offline" as const,
            prompt: "select_account" as const,
          },
        }
      : {}),
    ...(microsoftOn
      ? {
          microsoft: {
            clientId: process.env.MICROSOFT_CLIENT_ID!,
            clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
            tenantId: process.env.MICROSOFT_TENANT_ID ?? "common",
            mapProfileToUser: (claims) => (microsoftVerified(claims) ? { emailVerified: true } : {}),
          },
        }
      : {}),
  },
  plugins: [
    magicLink({
      expiresIn: 15 * 60,
      storeToken: "hashed",
      sendMagicLink: async ({ email, url }) => {
        if (!(await allowLinkTo(email))) {
          throw new APIError("TOO_MANY_REQUESTS", { message: "You've asked for a lot of sign-in links. Wait an hour, or use the newest link in your inbox." });
        }
        const code = await auth.api.createVerificationOTP({ body: { email, type: "sign-in" } });
        const m = signInEmail(url, email, code);
        await sendEmail({ to: email, ...m, devLink: url, devCode: code }, true);
      },
    }),
    emailOTP({
      otpLength: 6,
      expiresIn: 15 * 60,
      allowedAttempts: 3,
      storeOTP: "hashed",
      sendVerificationOTP: async () => {
        throw new APIError("NOT_FOUND");
      },
    }),
    organization({
      allowUserToCreateOrganization: true,
      organizationLimit: 1,
      requireEmailVerificationOnInvitation: true,
      invitationExpiresIn: 60 * 60 * 24 * 14,
      sendInvitationEmail: async (data) => {
        const url = `${appUrl()}/invite/${data.id}`;
        const m = inviteEmail({
          url,
          inviter: data.inviter.user.name && plainText(data.inviter.user.name) ? data.inviter.user.name : data.inviter.user.email,
          department: plainText(data.organization.name) ? data.organization.name : "their department",
          to: data.email,
        });
        await sendEmail({ to: data.email, ...m, devLink: url });
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
