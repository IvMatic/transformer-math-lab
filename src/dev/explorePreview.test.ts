import { describe, expect, it, vi } from "vitest";
import config from "../../astro.config.mjs";

const integration = config.integrations?.find(item => item && "name" in item && item.name === "generated-explore-preview");
if (!integration || !("hooks" in integration)) throw Error("Missing development preview registration");
const setup = integration.hooks["astro:config:setup"]!;

describe("External Explore preview isolation", () => {
  it("registers the isolated page only in development", async () => {
    const injectRoute = vi.fn();
    await setup({ command: "dev", injectRoute } as Parameters<typeof setup>[0]);
    expect(injectRoute).toHaveBeenCalledTimes(4);
    expect(injectRoute).toHaveBeenCalledWith({ pattern: "/_dev/explore-preview", entrypoint: "./src/dev/explore-preview.astro" });
    for (const fixture of ["ordinary", "cancellation", "beginner"]) expect(injectRoute).toHaveBeenCalledWith({ pattern: `/_dev/vector-addition/${fixture}`, entrypoint: "./src/dev/vector-addition-preview.astro" });
  });
  it.each(["build", "preview", "sync"] as const)("does not register an experimental route during %s", async command => {
    const injectRoute = vi.fn();
    await setup({ command, injectRoute } as Parameters<typeof setup>[0]);
    expect(injectRoute).not.toHaveBeenCalled();
  });
});
