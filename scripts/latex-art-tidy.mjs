import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../assets/latex/setandmark-art.lua", import.meta.url);
const kept = readFileSync(file, "utf8").split("\n").filter((line) => line.trim() && !/^\s*--/.test(line));
writeFileSync(file, `${kept.join("\n").trimEnd()}\n`);
