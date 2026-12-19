const INK = "#23439A";

function shell(title: string, body: string, footer: string) {
  return `<!doctype html><html><body style="margin:0;background:#F2F4F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#15171C">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="padding:32px 30px 8px;font-size:15px;line-height:1.55">
<p style="margin:0 0 18px;font-weight:700;color:${INK};font-size:17px">Setwise</p>
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.2">${title}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 30px 24px;font-size:12px;color:#5E6573;border-top:1px solid #EEF0F3">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string) {
  return `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;padding:13px 22px;border-radius:12px;background:${INK};color:#ffffff;text-decoration:none;font-weight:600">${label}</a></p>`;
}

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

export function signInEmail(url: string, to: string) {
  return {
    subject: "Your Setwise sign-in link",
    html: shell(
      "Sign in to Setwise",
      `<p style="margin:0">Tap the button on this device. It works once and stops working in 15 minutes.</p>${button(url, "Sign in")}<p style="margin:0;font-size:14px;color:#3D4452">Didn't ask to sign in? You can ignore this email. Nobody can get in without the link.</p>`,
      `Sent to ${esc(to)} because someone asked to sign in.`,
    ),
    text: `Sign in to Setwise: ${url}\n\nThe link works once and stops working in 15 minutes. If you didn't ask for it, ignore this email.`,
  };
}

export function paperReadyEmail(opts: { url: string; title: string; meta: string; settingsUrl: string }) {
  return {
    subject: `Your paper is ready: ${opts.title}`,
    html: shell(
      esc(opts.title),
      `<p style="margin:0;color:#3D4452">${esc(opts.meta)}</p>${button(opts.url, "Open the paper")}<p style="margin:0;font-size:14px;color:#3D4452">Check it before you print. If a question isn't right, you can remake just that one.</p>`,
      `You get this when a paper finishes while you're away. <a href="${opts.settingsUrl}" style="color:${INK}">Turn these off</a>`,
    ),
    text: `${opts.title} is ready: ${opts.url}`,
  };
}

export function inviteEmail(opts: { url: string; inviter: string; department: string; to: string }) {
  return {
    subject: `${opts.inviter} invited you to ${opts.department} on Setwise`,
    html: shell(
      `Join ${esc(opts.department)}`,
      `<p style="margin:0">${esc(opts.inviter)} has invited you to join the department on Setwise. The school pays, so you won't be asked for a card.</p>${button(opts.url, "Accept the invite")}<p style="margin:0;font-size:14px;color:#3D4452">The invite lasts 14 days. Not expecting it? Ignore this email and nothing happens.</p>`,
      `Sent to ${esc(opts.to)}.`,
    ),
    text: `${opts.inviter} invited you to ${opts.department} on Setwise: ${opts.url}`,
  };
}
