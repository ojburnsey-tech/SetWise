export function checkAction(ids: unknown[], ...values: [form?: FormData | null]) {
  if (ids.some(id => typeof id !== "string" || !/^[\w-]{1,128}$/.test(id))) {
    throw new Error("Invalid record");
  }
  if (!values.length) return;
  const [form] = values;
  if (!(form instanceof FormData)) throw new Error("Invalid form");
  let count = 0;
  let size = 0;
  for (const [key, value] of form.entries()) {
    size += key.length + (typeof value === "string" ? value.length : value.size);
    if (++count > 1000 || key.length > 256 || size > 1024 * 1024) throw new Error("Invalid form size");
    if (typeof value === "string" ? value.length > 8000 || value.includes("\0") : key !== "crest") {
      throw new Error("Invalid form field");
    }
  }
}
