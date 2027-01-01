"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { tryPhone } from "@/app/actions/phone";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { askToInstall, isIPhone, useInstalled, useInstallPrompt } from "@/lib/phone/installed";
import { noticeState, turnOffNotices, turnOnNotices, type NoticeState } from "@/lib/phone/notices";
import { emptyPocket, fillPocket, POCKET_EVENT, readPocket } from "@/lib/phone/pocket";
import { POCKET_PAPERS, type Pocket } from "@/lib/phone/types";
import { caughtTrouble } from "@/lib/trouble";

const heading = "m-0 text-[19px] font-[650]";
const never = () => () => {};

function Steps({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div>
      <h3 className="m-0 mb-2 text-[16px] font-[650]">{title}</h3>
      <ol className="m-0 flex flex-col gap-1.5 pl-5 text-text-2">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
    </div>
  );
}

function Install({ name }: { name: string }) {
  const installed = useInstalled();
  const ready = useInstallPrompt();
  const iphone = useSyncExternalStore(never, isIPhone, () => false);
  if (installed) return <Panel className="flex flex-col gap-2"><h2 className={heading}>You&apos;re all set</h2><p className="m-0 text-text-2">You&apos;ve opened {name} from your home screen.</p></Panel>;
  const apple = <Steps key="iphone" title="iPhone or iPad" steps={["Open this page in Safari.", "Press the Share button. On newer iPhones it may be behind the three dots.", "Choose Add to Home Screen. If you see Open as Web App, leave it on.", "Press Add, then open the new icon.", "Sign in with your email, then type the code from it. The link in the email opens Safari, not the app."]} />;
  const android = <Steps key="android" title="Android" steps={["Open this page in Chrome.", "Press the three dots, then Add to home screen or Install app.", "Press Install, then open the new icon. You'll already be signed in."]} />;
  return (
    <Panel className="flex flex-col gap-5">
      <h2 className={heading}>Add it to your home screen</h2>
      {ready ? <div><Button size="lg" onClick={() => void askToInstall()}>Install {name}</Button></div> : null}
      {iphone ? [apple, android] : [android, apple]}
    </Panel>
  );
}

function Notices({ pushKey }: { pushKey: string }) {
  const installed = useInstalled();
  const iphone = useSyncExternalStore(never, isIPhone, () => false);
  const [state, setState] = useState<NoticeState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "info" | "danger"; text: string } | null>(null);
  useEffect(() => {
    void noticeState().then(setState);
  }, []);

  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (error) {
      setMessage({ tone: "danger", text: caughtTrouble(error).text });
    } finally {
      setBusy(false);
    }
  }
  const on = () => run(async () => {
    const result = await turnOnNotices(pushKey);
    setState(result.state);
    if (result.error) setMessage({ tone: "danger", text: result.error });
  });
  const off = () => run(async () => {
    await turnOffNotices();
    setState("off");
  });
  const test = () => run(async () => {
    const result = await tryPhone();
    setMessage("error" in result && result.error ? { tone: "danger", text: result.error } : { tone: "info", text: "Sent. It should appear in a few seconds." });
  });

  return (
    <Panel className="flex flex-col gap-3">
      <h2 className={heading}>Notifications</h2>
      <p className="m-0 text-text-2">Get told the moment a paper finishes, if you&apos;ve closed it while it&apos;s being written. Nothing else is sent.</p>
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      {state === "unsupported" ? <p className="m-0 text-text-2">{iphone && !installed ? "On an iPhone these only work from the home screen icon. Add it first, then come back to this page there." : "This browser can't show notifications."}</p>
        : state === "blocked" ? <p className="m-0 text-text-2">Notifications are blocked. Allow them for this app in your phone&apos;s settings, then come back.</p>
        : state === "on" ? <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy} onClick={test}>Send a test</Button><Button variant="ghost" disabled={busy} onClick={off}>Turn off</Button></div>
        : <div><Button disabled={busy || state === null} onClick={on}>{busy ? "Turning on…" : "Turn on notifications"}</Button></div>}
    </Panel>
  );
}

function Saved() {
  const installed = useInstalled();
  const [pocket, setPocket] = useState<Pocket | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const load = () => void readPocket().then(setPocket);
    load();
    window.addEventListener(POCKET_EVENT, load);
    return () => window.removeEventListener(POCKET_EVENT, load);
  }, []);
  const count = pocket?.papers.length ?? 0;
  return (
    <Panel className="flex flex-col gap-3">
      <h2 className={heading}>Papers without internet</h2>
      <p className="m-0 text-text-2">
        {installed ? `Your newest ${POCKET_PAPERS} papers and their mark schemes are saved on this phone each time you open the app. Signing out removes them.` : `From the home screen icon, your newest ${POCKET_PAPERS} papers and their mark schemes are saved on your phone each time you open it.`}
      </p>
      {installed ? (
        <>
          <p role="status" className="m-0 font-semibold">{busy ? "Saving…" : count === 1 ? "1 paper saved" : `${count} papers saved`}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={async () => { setBusy(true); await fillPocket(); setBusy(false); }}>Save them now</Button>
            {count ? <ButtonLink variant="ghost" href="/offline?to=/phone" prefetch={false}>See them</ButtonLink> : null}
            {count ? <Button variant="ghost" disabled={busy} onClick={() => void emptyPocket()}>Remove from this phone</Button> : null}
          </div>
        </>
      ) : null}
    </Panel>
  );
}

export function PhoneSetup({ name, pushKey }: { name: string; pushKey: string | null }) {
  return (
    <div className="flex flex-col gap-4">
      <Install name={name} />
      {pushKey ? <Notices pushKey={pushKey} /> : null}
      <Saved />
    </div>
  );
}
