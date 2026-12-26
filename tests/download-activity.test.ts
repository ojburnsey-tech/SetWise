import { beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { GET } from "@/app/api/papers/[id]/file/route";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(), getPaperFor: vi.fn(), render: vi.fn(),
  count: vi.fn((_: Request, response: Response) => response),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: mocks.getSession } } }));
vi.mock("@/lib/session", () => ({ getDepartment: async () => null }));
vi.mock("@/lib/queries", () => ({ getPaperFor: mocks.getPaperFor, resolveTemplate: async () => ({}), getBranding: async () => null }));
vi.mock("@/lib/export/docx", () => ({ renderDocx: mocks.render }));
vi.mock("@/lib/export/pdf", () => ({ renderPdf: mocks.render }));
vi.mock("@/lib/studio/papers", () => ({ digest: () => "current" }));
vi.mock("@/lib/measurement/download", () => ({ countPaperDownload: mocks.count }));

function serve(query: string) {
  const url = "https://example.invalid/api/papers/1/file?" + query;
  return GET(new Request(url), { params: Promise.resolve({ id: "1" }) });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSession.mockResolvedValue({ user: { id: "1" } });
  mocks.getPaperFor.mockResolvedValue({
    paper: { title: "Synthetic paper", variant: "A", request: { subject: "ccea-business", level: "AS" }, content: SAMPLE_PAPER },
    owner: true,
  });
  mocks.render.mockResolvedValue(new Uint8Array([1, 2, 3]));
});

it.each(["format=pdf", "format=docx&what=both", "format=pdf&what=markscheme", "pupil=1&v=current"])("counts a completed %s export once", async query => {
  const response = await serve(query);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(mocks.count).toHaveBeenCalledTimes(1);
  expect(mocks.count.mock.calls[0][1]).toBe(response);
  expect(mocks.count.mock.invocationCallOrder[0]).toBeGreaterThan(mocks.render.mock.invocationCallOrder[0]);
});

it("schedules nothing when signed out, missing access, not ready, stale or unable to render", async () => {
  mocks.getSession.mockResolvedValueOnce(null);
  expect((await serve("")).status).toBe(401);
  mocks.getPaperFor.mockRejectedValueOnce(new Error("Denied"));
  await expect(serve("")).rejects.toThrow("Denied");
  mocks.getPaperFor.mockResolvedValueOnce({ paper: { content: null } });
  expect((await serve("")).status).toBe(409);
  expect((await serve("pupil=1&v=old")).status).toBe(409);
  mocks.render.mockRejectedValueOnce(new Error("No file"));
  await expect(serve("")).rejects.toThrow("No file");
  expect(mocks.count).not.toHaveBeenCalled();
});
