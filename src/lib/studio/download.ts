import "server-only";

export function fileResponse(bytes: Uint8Array, format: "pdf" | "docx", title: string) {
  const name = title.replace(/[^A-Za-z0-9 ._-]+/g, "").trim().slice(0,100) || "SetAndMark";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": 'attachment; filename="' + name + '.' + format + '"',
      "cache-control":"private, no-store",
      "x-content-type-options":"nosniff",
    },
  });
}
