import { beforeEach, describe, expect, it, vi } from "vitest";

// getters.ts binds `state` from "@/store/state" directly (not the "@/store" barrel
// that tests/mocks/setup.js stubs), so this test imports and mutates that same
// singleton. Constants are mocked here because the global setup stub only carries
// baseURL, while getters.ts and the module graph it pulls in need the full shape.
vi.mock("@/utils/constants", () => {
  return {
    globalVars: {
      baseURL: "/files/",
      name: "Test App",
      mediaAvailable: true,
      muPdfAvailable: true,
      onlyOfficeUrl: "",
      recaptcha: false,
      recaptchaKey: "",
      darkMode: false,
      oidcAvailable: false,
      passwordAvailable: true,
      externalUrl: "",
      minSearchLength: 1,
      disableNavButtons: false,
      userSelectableThemes: {},
      enableThumbs: true,
      noAuth: false,
      signup: false,
      version: "test",
      commitSHA: "test",
      disableExternal: false,
      externalLinks: [],
      updateAvailable: "",
    },
    shareInfo: {
      isShare: false,
      disableThumbnails: false,
      hash: "",
      enforceDarkLightMode: "",
      disableSidebar: false,
      isValid: true,
    },
    previewViews: [
      "preview",
      "markdownViewer",
      "epubViewer",
      "docViewer",
      "onlyOfficeEditor",
      "editor",
      "loading",
      "threeJsViewer",
    ],
    tools: () => [],
    getIconClass: () => "",
    logoURL: "test-logo.png",
    origin: "http://localhost",
    settings: [],
  };
});

import { getters } from "@/store/getters";
import { state } from "@/store/state";

// Regression: a PDF must open in the PDF preview (iframe), never the text editor,
// even when the backend included a `content` field for it. Some ASCII-heavy PDFs
// pass the backend's text byte-heuristic and would otherwise be misrouted to the
// editor by the generic `'content' in req -> editor` fallback.
describe("getters.currentView PDF routing", () => {
  beforeEach(() => {
    state.navigation = { ...state.navigation, isTransitioning: false };
    state.user = { ...state.user, username: "tester", disableViewingExt: "" };
    state.route = { path: "/files/report.pdf" };
  });

  it("routes a PDF that has a content field to the preview, not the editor", () => {
    state.req = {
      type: "application/pdf",
      name: "report.pdf",
      content: "%PDF-1.4 catalog pages ...",
    };
    expect(getters.currentView()).toBe("preview");
  });

  it("routes a PDF without a content field to the preview", () => {
    state.req = { type: "application/pdf", name: "report.pdf" };
    expect(getters.currentView()).toBe("preview");
  });

  it("still routes a genuine text file with content to the editor", () => {
    state.req = { type: "text/plain", name: "notes.txt", content: "hello" };
    expect(getters.currentView()).toBe("editor");
  });
});
