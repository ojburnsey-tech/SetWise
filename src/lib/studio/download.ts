import "server-only";
import { fileDisposition, fileName } from "@/lib/export/file-name";

export function fileResponse(bytes: Uint8Array, format: "pdf" | "docx", title: string) {
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": fileDisposition("attachment", `${fileName(title, 100)}.${format}`),
      "cache-control":"private, no-store",
      "x-content-type-options":"nosniff",
    },
  });
}
