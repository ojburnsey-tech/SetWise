import { cacheLife } from "next/cache";
import { samplePdf } from "@/lib/export/public-sample";
import { publicFiles } from "@/lib/public-samples/files";

export function generateStaticParams() {
  return Array.from(publicFiles.keys(), file => ({ file }));
}

async function renderSample(file: string) {
  "use cache";
  cacheLife("max");
  const { sample, side } = publicFiles.get(file)!;
  return new Uint8Array(await samplePdf(sample, side));
}

export async function GET(_: Request, { params }: RouteContext<"/samples/[file]">) {
  const { file } = await params;
  if (!publicFiles.has(file)) return new Response("Sample not found", { status: 404 });
  return new Response(await renderSample(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file}"`,
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
