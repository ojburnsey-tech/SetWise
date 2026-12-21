import Module from "node:module";

const mod = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown };
const load = mod._load;
mod._load = function (request: string, ...rest: unknown[]) {
  if (request === "server-only") return {};
  return load.call(this, request, ...rest);
};
