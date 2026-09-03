import { describe, expect, it, vi } from "vitest";

vi.mock("@/utils/constants", () => ({
  globalVars: {
    baseURL: "/",
    externalUrl: "",
  },
}));

vi.mock("@/store", () => ({
  getters: { isShare: () => false },
  state: {
    sessionId: "test-session",
    shareInfo: { subPath: "", hash: "", token: "" },
    req: { parentDirItems: [{ name: "app.js", viewToken: "sibling-view-token" }] },
  },
}));

vi.mock("@/api/media", () => ({
  getStreamURL: (_source, path, viewToken) =>
    `http://localhost/api/media/stream?file=${encodeURIComponent(path)}&viewToken=${viewToken}`,
  getStreamURLPublic: () => "http://localhost/public/stream",
}));

import { getViewURL, getOpenFileURL, getDownloadURL } from "@/api/resources";

describe("getViewURL", () => {
  it("routes audio to media stream with viewToken", () => {
    const url = getViewURL(
      "src",
      "/music/song.mp3",
      "view-tok",
      null,
      false,
      "audio/mpeg",
    );
    expect(url).toContain("/api/media/stream");
    expect(url).toContain("viewToken=view-tok");
  });

  it("routes documents to resources view with viewToken", () => {
    const url = getViewURL(
      "src",
      "/docs/readme.txt",
      "view-tok",
      null,
      false,
      "text/plain",
    );
    expect(url).toContain("/api/resources/view");
    expect(url).toContain("viewToken=view-tok");
  });

  it("returns null without viewToken when fallback disabled", () => {
    expect(getViewURL("src", "/a.txt", null, null, false, "text/plain")).toBeNull();
  });
});

describe("getOpenFileURL", () => {
  it("returns null for media files", () => {
    expect(getOpenFileURL("src", "/video/clip.mp4")).toBeNull();
    expect(getOpenFileURL("src", "/music/song.mp3")).toBeNull();
  });
});

// Replacing a file reuses its path, so the URL stays identical and the browser
// serves its cached copy of the previous file. Keying on the modified time makes
// the replacement a different URL.
describe("cache busting replaced files", () => {
  const modified = "2026-01-02T03:04:05.000Z";
  const viewUrl = (mod) =>
    getViewURL("src", "/docs/report.pdf", "view-tok", null, false, "application/pdf", mod);

  it("keys the view URL on the file's modified time", () => {
    expect(viewUrl(modified)).toContain(`key=${Date.parse(modified)}`);
  });

  it("gives a replaced file a different view URL", () => {
    expect(viewUrl("2026-02-03T04:05:06.000Z")).not.toEqual(viewUrl(modified));
  });

  it("omits the key when the modified time is unknown", () => {
    expect(viewUrl(undefined)).not.toContain("key=");
  });

  it("keys the download URL on the file's modified time", () => {
    expect(getDownloadURL("src", "/docs/report.pdf", false, false, modified)).toContain(
      `key=${Date.parse(modified)}`,
    );
  });
});
