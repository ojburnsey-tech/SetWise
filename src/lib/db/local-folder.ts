import { mkdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { uptime } from "node:os";
import { isMainThread } from "node:worker_threads";

const CLOCK_SLACK_MS = 5000;
const EXIT_WAIT_MS = 3000;
const POLL_MS = 100;

function isRunning(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

function currentOwner(lock: string) {
  try {
    const pid = Number(readFileSync(lock, "utf8"));
    const startedBeforeBoot = statSync(lock).mtimeMs < Date.now() - uptime() * 1000 - CLOCK_SLACK_MS;
    if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid || startedBeforeBoot) return null;
    return isRunning(pid) ? pid : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

function release(lock: string) {
  try {
    if (Number(readFileSync(lock, "utf8")) === process.pid) rmSync(lock);
  } catch {}
}

function pause() {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, POLL_MS);
}

export function claimFolder(dir: string) {
  if (!isMainThread) return false;
  mkdirSync(dir, { recursive: true });
  const lock = `${realpathSync(dir)}.lock`;
  const deadline = Date.now() + EXIT_WAIT_MS;
  while (true) {
    try {
      writeFileSync(lock, String(process.pid), { flag: "wx" });
      process.once("exit", () => release(lock));
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    const owner = currentOwner(lock);
    if (owner === process.ppid) return false;
    if (owner === null) {
      rmSync(lock, { force: true });
    } else if (Date.now() < deadline) {
      pause();
    } else {
      throw new Error(
        `SetAndMark is already running (process ${owner}) and using the saved papers in ${dir}. Opening them twice would damage them. Close the other SetAndMark first. If nothing else is running, delete ${lock} and start again.`,
      );
    }
  }
}
