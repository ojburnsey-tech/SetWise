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

export function signInEmail(url: string, to: string, code: string) {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  return {
    subject: "Your Setwise sign-in link",
    html: shell(
      "Sign in to Setwise",
      `<p style="margin:0">Tap the button on this device. It works once and stops working in 15 minutes.</p>${button(url, "Sign in")}<p style="margin:0">Using Setwise from your home screen? Type this code there instead:</p><p style="margin:8px 0 22px;font-size:30px;font-weight:700;letter-spacing:3px">${spaced}</p><p style="margin:0;font-size:14px;color:#3D4452">Didn't ask to sign in? You can ignore this email. Nobody can get in without it, so don't share the code. We'll never ask you for it.</p>`,
      `Sent to ${esc(to)} because someone asked to sign in.`,
    ),
    text: `Sign in to Setwise: ${url}\n\nOr type this code in the app: ${spaced}\n\nEach works once and stops working in 15 minutes. Don't share the code. If you didn't ask for it, ignore this email.`,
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

export function connectEmail(opts: { url: string; name: string; settingsUrl: string }) {
  return {
    subject: `${opts.name} would like to connect on Setwise`,
    html: shell(
      `${esc(opts.name)} would like to connect`,
      `<p style="margin:0">If you accept, you can send each other papers and questions. They won't be told if you decline.</p>${button(opts.url, "See the request")}<p style="margin:0;font-size:14px;color:#3D4452">Setwise hasn't checked who they are. You can report or block them from the same page.</p>`,
      `You get this when a teacher asks to connect. <a href="${opts.settingsUrl}" style="color:${INK}">Turn these off</a>`,
    ),
    text: `${opts.name} would like to connect on Setwise: ${opts.url}\n\nSetwise hasn't checked who they are. You can report or block them from the same page. Turn these emails off: ${opts.settingsUrl}`,
  };
}

export function sharedEmail(opts: { url: string; name: string; settingsUrl: string }) {
  return {
    subject: `${opts.name} sent you something on Setwise`,
    html: shell(
      `${esc(opts.name)} sent you something`,
      `<p style="margin:0">Open it to read it and save your own copy.</p>${button(opts.url, "Open it")}`,
      `You get this when a teacher you're connected to sends you something. <a href="${opts.settingsUrl}" style="color:${INK}">Turn these off</a>`,
    ),
    text: `${opts.name} sent you something on Setwise: ${opts.url}\n\nTurn these emails off: ${opts.settingsUrl}`,
  };
}

export function reportEmail(opts: { title: string; lines: string[]; url?: string; label?: string }) {
  return {
    subject: opts.title,
    html: shell(esc(opts.title), opts.lines.map((line) => `<p style="margin:0 0 12px">${esc(line)}</p>`).join("") + (opts.url ? button(opts.url, opts.label ?? "Open Setwise") : ""), "Sent because of a report on Setwise."),
    text: [opts.title, ...opts.lines, opts.url ?? ""].filter(Boolean).join("\n\n"),
  };
}

export function alertEmail(opts: { title: string; lines: string[]; url: string }) {
  return {
    subject: opts.title,
    html: shell(esc(opts.title), opts.lines.map((line) => `<p style="margin:0 0 12px">${esc(line)}</p>`).join("") + button(opts.url, "Open launch status"), "Sent to the people who run Setwise. You get each alert at most once a day."),
    text: [opts.title, ...opts.lines, opts.url].join("\n\n"),
  };
}

type NoticeRows = [string, string][];

function noticeEmail(subject: string, lead: string, rows: NoticeRows, action?: { href: string; label: string }, after = "", footer = "") {
  const table = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;font-size:14px;line-height:1.5">${rows
    .map(([label, detail]) => `<tr><td style="padding:9px 12px 9px 0;border-top:1px solid #EEF0F3;vertical-align:top;font-weight:600;width:34%">${esc(label)}</td><td style="padding:9px 0;border-top:1px solid #EEF0F3;vertical-align:top">${esc(detail)}</td></tr>`)
    .join("")}</table>`;
  const long = after ? `<div style="margin-top:22px;padding-top:14px;border-top:1px solid #EEF0F3;font-size:13px;color:#3D4452;white-space:pre-wrap">${esc(after)}</div>` : "";
  return {
    subject,
    html: shell(esc(subject), `<p style="margin:0">${esc(lead)}</p>${table}${action ? button(esc(action.href), esc(action.label)) : ""}${long}`, esc(footer)),
    text: [subject, lead, rows.map(([label, detail]) => `${label}: ${detail}`).join("\n"), action ? `${action.label}: ${action.href}` : "", after, footer].filter(Boolean).join("\n\n"),
  };
}

export function orderEmail(opts: { plan: string; rows: NoticeRows; url: string; terms: string; footer: string }) {
  return noticeEmail(`Your ${opts.plan} order is confirmed`, "Keep this email. It has the details of your order and the terms that apply.", opts.rows, { href: opts.url, label: "See your plan" }, opts.terms, opts.footer);
}

export function reminderEmail(opts: { plan: string; date: string; amount: string; rows: NoticeRows; url: string; footer: string }) {
  return noticeEmail(`Reminder: your next Setwise ${opts.plan} payment is ${opts.amount} on ${opts.date}`, `You'll be charged ${opts.amount} on ${opts.date} unless you cancel ${opts.plan} before then.`, opts.rows, { href: opts.url, label: `Cancel or keep ${opts.plan}` }, "", opts.footer);
}

export function endedEmail(opts: { plan: string; date: string; ended: boolean; rows: NoticeRows; footer: string }) {
  const verb = opts.ended ? "ended" : "ends";
  return noticeEmail(`Your ${opts.plan} plan ${verb} on ${opts.date}`, "This confirms that your plan has been cancelled or ended.", opts.rows, undefined, "", opts.footer);
}
