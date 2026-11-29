import { afterEach, describe, expect, it, vi } from "vitest";
import { DISPLACEMENT_PRESETS } from "../../lib/learning/displacementGuidance";
import { displacementReducer, INITIAL_DISPLACEMENT_START } from "../../lib/math/displacement";
import { initializeLessonNavigation } from "./lessonNavigation";

// DOM boundary stubs exercise the production controller, not a browser or React
// mount. Native focus, capture, observer scheduling and reflow need browser review.
function node() {
  const attributes = new Map<string, string>();
  const events = new Map<string, (event: any) => void>();
  return {
    hidden: false, disabled: false, tabIndex: 0, textContent: "",
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
    getAttribute: (name: string) => attributes.get(name) ?? null,
    addEventListener: (name: string, handler: (event: any) => void) => events.set(name, handler),
    click() { if (!this.disabled) events.get("click")?.({}); },
    key(key: string) { const preventDefault = vi.fn(); events.get("keydown")?.({ key, preventDefault }); return preventDefault; },
    focus: vi.fn(),
  };
}
function setup(count: number, remember = false) {
  const tabs = Array.from({ length: 4 }, node), panels = Array.from({ length: 4 }, node);
  const headings = Array.from({ length: count }, node);
  const experiments = Array.from({ length: count }, () => ({ vector: [3, 4], feedback: "saved" }));
  const phases = Array.from({ length: count }, (_, i) => ({ ...node(), experiment: experiments[i], querySelectorAll: () => [], querySelector: (selector: string) => selector === "h2" ? headings[i] : null }));
  const buttons = Array.from({ length: count }, node);
  const previous = node(), next = node(), tracker = node(), status = node(), tablist = node(), controls = node();
  tracker.hidden = true; tablist.hidden = true; controls.hidden = true;
  const root = {
    id: "test-lesson", dataset: { rememberIntroduction: String(remember) },
    querySelectorAll: (selector: string) => ({ '[role="tab"]': tabs, '[role="tabpanel"]': panels, '[data-phase]': phases, '[data-select-phase]': buttons })[selector],
    querySelector: (selector: string) => ({ '[data-previous]': count ? previous : null, '[data-continue]': count ? next : null, '[data-phase-tracker]': count ? tracker : null, '[data-phase-status]': count ? status : null, '.lesson-tabs': tablist, '.phase-controls': count ? controls : null })[selector],
  };
  initializeLessonNavigation(root as unknown as HTMLElement);
  return { tabs, panels, phases, headings, experiments, buttons, previous, next, tracker, status, tablist, controls };
}
afterEach(() => vi.unstubAllGlobals());

describe("LessonNavigation phase tracker", () => {
  it.each([1, 2, 5, 12])("supports %s configured phases", (count) => {
    const s = setup(count);
    expect(s.buttons).toHaveLength(count);
    expect(s.status.textContent).toBe(`Phase 1 of ${count}`);
    expect(s.previous.disabled).toBe(true);
    expect(s.tracker.hidden).toBe(false);
    expect(s.phases.filter((phase) => !phase.hidden)).toEqual([s.phases[0]]);
    expect(s.buttons[0].getAttribute("aria-current")).toBe("step");
    expect(s.next.textContent).toBe(count === 1 ? "Continue to Math Theory" : "Continue");
  });
  it("selects every phase directly without completing earlier phases", () => {
    const s = setup(5);
    for (const i of [4, 2, 0, 3, 1]) {
      s.buttons[i].click();
      expect(s.status.textContent).toBe(`Phase ${i + 1} of 5`);
      expect(s.phases.filter((p) => !p.hidden)).toEqual([s.phases[i]]);
      expect(s.headings[i].focus).toHaveBeenCalled();
      expect(s.buttons.filter((b) => b.getAttribute("aria-current") === "step")).toEqual([s.buttons[i]]);
    }
  });
  it("synchronizes direct selection with Previous and Continue", () => {
    const s = setup(5);
    s.buttons[3].click(); s.previous.click();
    expect(s.status.textContent).toBe("Phase 3 of 5");
    expect(s.buttons[2].getAttribute("aria-current")).toBe("step");
    s.next.click(); s.next.click();
    expect(s.status.textContent).toBe("Phase 5 of 5");
    expect(s.next.textContent).toBe("Continue to Math Theory");
    s.buttons[0].click();
    expect(s.previous.disabled).toBe(true);
    s.previous.click();
    expect(s.status.textContent).toBe("Phase 1 of 5");
  });
  it("preserves the final transition, tab access and phase when returning to Discover", () => {
    const s = setup(5);
    s.tabs[3].click();
    expect(s.panels[3].hidden).toBe(false);
    s.tabs[0].click(); s.buttons[4].click(); s.next.click();
    expect(s.panels[1].hidden).toBe(false);
    expect(s.tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(s.tabs[1].focus).toHaveBeenCalled();
    s.tabs[0].click();
    expect(s.phases[4].hidden).toBe(false);
    expect(s.status.textContent).toBe("Phase 5 of 5");
  });
  it("hides rather than replaces mounted experiment containers or their saved state", () => {
    const s = setup(5), phase = s.phases[0], experiment = s.experiments[0];
    experiment.vector = [-2, 1]; experiment.feedback = "attempt preserved";
    s.buttons[4].click();
    expect(phase.hidden).toBe(true); // Existing experiment observers see this same attribute.
    s.tabs[2].click();
    expect(s.panels[0].hidden).toBe(true);
    s.tabs[0].click(); s.buttons[0].click();
    expect(s.phases[0]).toBe(phase);
    expect(phase.experiment).toBe(experiment);
    expect(phase.experiment).toEqual({ vector: [-2, 1], feedback: "attempt preserved" });
  });
  it.each([['ArrowRight', 1], ['ArrowLeft', 4], ['End', 4], ['Home', 0]] as const)("supports tracker %s navigation", (key, index) => {
    const s = setup(5);
    expect(s.buttons[0].key(key)).toHaveBeenCalled();
    expect(s.buttons[index].focus).toHaveBeenCalled();
    expect(s.status.textContent).toBe(`Phase ${index + 1} of 5`);
  });
  it("preserves preset positions across hiding and never gates Continue on actions or explanations", () => {
    const s = setup(5);
    // The controller only touches visibility; this retained experiment slot
    // represents the independently mounted React state, not a browser mount.
    for (const preset of DISPLACEMENT_PRESETS) {
      const start = displacementReducer(INITIAL_DISPLACEMENT_START, { type: "set", start: preset.parameters.start });
      const experiment = s.experiments[0];
      experiment.vector = [start.x, start.y];
      s.buttons[4].click(); s.next.click();
      expect(s.panels[1].hidden).toBe(false);
      s.tabs[0].click(); s.buttons[0].click();
      expect(s.experiments[0]).toBe(experiment);
      expect(experiment.vector).toEqual([start.x, start.y]);
    }
    // No action selected and no disclosure opened is also a valid path.
    const untouched = setup(5);
    for (let i = 0; i < 5; i++) untouched.next.click();
    expect(untouched.panels[1].hidden).toBe(false);
  });
  it("leaves native Tab/Enter/Space handling to the buttons", () => {
    const s = setup(5);
    for (const key of ['Tab', 'Enter', ' ']) expect(s.buttons[0].key(key)).not.toHaveBeenCalled();
  });
  it("keeps existing tab keyboard navigation separate from the active phase", () => {
    const s = setup(5);
    s.buttons[2].click();
    for (const [key, target] of [['ArrowRight', 1], ['ArrowLeft', 3], ['Home', 0], ['End', 3]] as const) {
      expect(s.tabs[0].key(key)).toHaveBeenCalled();
      expect(s.tabs[target].getAttribute('aria-selected')).toBe('true');
      expect(s.tabs[target].focus).toHaveBeenCalled();
      expect(s.status.textContent).toBe('Phase 3 of 5');
    }
  });
  it("supports a Discover slot without any guided phases", () => {
    const s = setup(0);
    expect(s.tablist.hidden).toBe(false);
    s.tabs[2].click();
    expect(s.panels[2].hidden).toBe(false);
  });
  it("starts in Discover when introduction memory is disabled", () => {
    const getItem = vi.fn(() => "complete");
    vi.stubGlobal("localStorage", { getItem, setItem: vi.fn() });
    const s = setup(5);
    expect(s.panels[0].hidden).toBe(false);
    expect(getItem).not.toHaveBeenCalled();
  });
  it("preserves optional remembered introduction completion", () => {
    const getItem = vi.fn(() => "complete"), setItem = vi.fn();
    vi.stubGlobal("localStorage", { getItem, setItem });
    const s = setup(2, true);
    expect(s.panels[1].hidden).toBe(false);
    s.tabs[0].click(); s.buttons[1].click(); s.next.click();
    expect(setItem).toHaveBeenCalledWith('transformer-math-lab:introduction:test-lesson:v1', 'complete');
  });
  it("works when storage is unavailable", () => {
    vi.stubGlobal("localStorage", { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } });
    const s = setup(1, true);
    expect(s.panels[0].hidden).toBe(false);
    expect(() => s.next.click()).not.toThrow();
    expect(s.panels[1].hidden).toBe(false);
  });
});
