import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DiscoverPrediction, { type DiscoverPredictionProps } from "./DiscoverPrediction";
import { initializeLessonNavigation } from "./lessonNavigation";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useState: vi.fn(actual.useState) };
});
afterEach(() => { vi.mocked(useId).mockReset(); vi.mocked(useState).mockReset(); });

const props: DiscoverPredictionProps = {
  predictionId: "translation-prediction",
  question: "Translate P and Q equally. Does Q − P change?",
  options: [
    { id: "same", text: "It stays the same.", feedback: "The same translation cancels in the difference. Test it with the explorer." },
    { id: "zero", text: "It becomes zero.", feedback: "Equal changes do not make distinct endpoints coincide." },
    { id: "turn", text: "It turns.", feedback: "Translation moves the arrow without rotating it." },
  ],
};

// Hook/DOM boundary harness, not a browser renderer. Calls the real component's
// handlers and rerenders its element tree using one retained useState slot.
function prediction(configuration = props) {
  let state: string | null = null;
  function render() {
    vi.mocked(useId).mockReturnValue("test-prediction");
    vi.mocked(useState).mockImplementationOnce((() => [state, (value: string | null) => { state = value; }]) as typeof useState);
    return DiscoverPrediction(configuration);
  }
  function inputs(node: ReactNode): { value: string; name: string; checked: boolean; onChange: () => void }[] {
    if (Array.isArray(node)) return node.flatMap(inputs);
    if (!isValidElement<{ children?: ReactNode }>(node)) return [];
    if (node.type === "input") return [node.props as unknown as ReturnType<typeof inputs>[number]];
    return inputs(node.props.children);
  }
  return {
    render,
    html: () => renderToStaticMarkup(render()),
    select: (id: string) => inputs(render()).find((input) => input.value === id)!.onChange(),
    selected: () => inputs(render()).filter((input) => input.checked).map((input) => input.value),
  };
}

function navigation() {
  function node() {
    const listeners: Record<string, () => void> = {};
    return { hidden: false, disabled: false, textContent: "", tabIndex: 0,
      addEventListener: (type: string, handler: () => void) => { listeners[type] = handler; },
      setAttribute: vi.fn(), removeAttribute: vi.fn(), focus: vi.fn(),
      click() { if (!this.disabled) listeners.click(); },
    };
  }
  const tabs = Array.from({ length: 3 }, node), panels = Array.from({ length: 3 }, node);
  const phases = Array.from({ length: 5 }, () => ({ ...node(), querySelectorAll: () => [], querySelector: (selector: string) => selector === "h2" ? { focus: vi.fn() } : null }));
  const buttons = Array.from({ length: 5 }, node), previous = node(), next = node();
  const selectors = {
    '[data-previous]': previous, '[data-continue]': next, '[data-phase-tracker]': node(),
    '[data-phase-status]': node(), '.lesson-tabs': node(), '.phase-controls': node(),
  };
  const root = { id: 'prediction-lesson', dataset: { rememberIntroduction: 'false' },
    querySelector: (selector: string) => selectors[selector as keyof typeof selectors],
    querySelectorAll: (selector: string) => ({ '[role="tab"]': tabs, '[role="tabpanel"]': panels, '[data-phase]': phases, '[data-select-phase]': buttons })[selector],
  };
  initializeLessonNavigation(root as unknown as HTMLElement);
  return { tabs, panels, phases, buttons, previous, next };
}

describe("DiscoverPrediction", () => {
  it("keeps immutable lesson configuration separate from selection and derived feedback", () => {
    const configuration = Object.freeze({ ...props,
      options: Object.freeze(props.options.map((option) => Object.freeze({ ...option }))),
      hint: "Compare the two translated endpoints.",
    });
    const before = JSON.stringify(configuration);
    const p = prediction(configuration);
    p.select('zero');
    expect(p.html()).toContain(configuration.options[1].feedback);
    p.select('same');
    expect(p.html()).toContain(configuration.options[0].feedback);
    expect(p.html()).toContain(configuration.hint);
    expect(JSON.stringify(configuration)).toBe(before);
    expect(Object.keys(configuration)).not.toContain('selectedId');
  });
  it("exposes stable prediction identity while keeping per-instance radio groups distinct", () => {
    const html = renderToStaticMarkup(<><DiscoverPrediction {...props} /><DiscoverPrediction {...props} /></>);
    expect((html.match(/data-prediction-id="translation-prediction"/g) ?? [])).toHaveLength(2);
    expect(new Set([...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1])).size).toBe(2);
    expect(() => renderToStaticMarkup(<DiscoverPrediction {...props} predictionId="" />)).toThrow(Error);
  });
  it("starts unanswered with an empty polite feedback region and no submit requirement", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} />);
    expect(html).not.toContain('checked=""');
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"></div>');
    expect(html).not.toContain(props.options[0].feedback);
    expect(html).not.toContain('<button');
    expect(html).not.toContain('required');
    expect(html).not.toContain('disabled');
  });
  it.each(props.options)("immediately shows the contextual feedback for $id", (option) => {
    const p = prediction(); p.select(option.id);
    expect(p.selected()).toEqual([option.id]);
    const html = p.html();
    expect(html).toContain(option.feedback);
    for (const other of props.options.filter((o) => o.id !== option.id)) expect(html).not.toContain(other.feedback);
    expect((html.match(/is-selected/g) ?? [])).toHaveLength(1);
  });
  it("acknowledges a prediction without revealing contextual answers in investigate mode", () => {
    const p = prediction({ ...props, feedbackMode: "investigate", hints: ["Watch the endpoints.", "Compare coordinate differences."] });
    for (const option of props.options) {
      p.select(option.id);
      expect(p.selected()).toEqual([option.id]);
      const html = p.html();
      expect(html).toContain("Prediction noted. Test it in Investigate");
      expect(html).toContain(">Show hint</button>");
      for (const answer of props.options) expect(html).not.toContain(answer.feedback);
    }
  });
  it("allows changing answers repeatedly without submission, attempt counters or disabled options", () => {
    const p = prediction();
    for (const id of ['zero', 'same', 'turn', 'same']) {
      p.select(id);
      expect(p.selected()).toEqual([id]);
      expect(p.html()).toContain(props.options.find((o) => o.id === id)!.feedback);
      expect(p.html()).not.toContain('disabled');
    }
  });
  it("uses native radios, a question legend and one group name without custom keyboard handlers", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} />);
    expect(html).toContain(`<legend>${props.question}</legend>`);
    expect((html.match(/type="radio"/g) ?? [])).toHaveLength(3);
    const names = [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(names).size).toBe(1);
    expect((html.match(/<label/g) ?? [])).toHaveLength(3);
    expect(html).not.toContain('tabindex="-1"');
    expect(html).not.toContain('aria-live="assertive"');
  });
  it("supports Phase 1 show/hide vocabulary without adding disclosure state", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} hint="Compare endpoints." hintLabels={{show: "Show hint", hide: "Hide hint"}} />);
    expect(html).toContain('class="prediction-hint-show">Show hint</span>');
    expect(html).toContain('class="prediction-hint-hide">Hide hint</span>');
    expect(html).not.toContain(' open');
  });
  it("offers an optional native hint disclosure, closed initially", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} hint="Compare (Q + t) − (P + t)." />);
    expect(html).toContain('<details class="discover-prediction-hint"><summary>Hint</summary>');
    expect(html).toContain('Compare (Q + t) − (P + t).');
    expect(html).not.toContain(' open');
    expect(renderToStaticMarkup(<DiscoverPrediction {...props} />)).not.toContain('<details');
  });
  it("does not combine state or radio groups across independent instances", () => {
    const html = renderToStaticMarkup(<><DiscoverPrediction {...props} /><DiscoverPrediction {...props} /></>);
    const names = [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(names).size).toBe(2);
    expect(html).not.toContain('checked=""');
    const first = prediction(), second = prediction();
    first.select('same');
    expect(second.selected()).toEqual([]);
    second.select('zero');
    expect(first.selected()).toEqual(['same']);
    expect(second.selected()).toEqual(['zero']);
  });
  it("preserves selected feedback across phase and tab hiding without navigation coupling", () => {
    const p = prediction(), nav = navigation();
    p.select('zero');
    nav.buttons[4].click(); expect(nav.phases[0].hidden).toBe(true);
    nav.tabs[2].click(); expect(nav.panels[0].hidden).toBe(true);
    nav.tabs[0].click(); nav.buttons[0].click();
    expect(p.selected()).toEqual(['zero']);
    expect(p.html()).toContain(props.options[1].feedback);
    p.select('same');
    nav.next.click(); nav.previous.click();
    expect(p.selected()).toEqual(['same']);
    expect(p.html()).toContain(props.options[0].feedback);
  });
  it("allows leaving Discover and reaching Math Theory while unanswered", () => {
    const p = prediction(), nav = navigation();
    expect(p.selected()).toEqual([]);
    for (let i = 0; i < 5; i++) nav.next.click();
    expect(nav.panels[1].hidden).toBe(false);
    expect(p.selected()).toEqual([]);
    expect(p.html()).not.toContain('checked=""');
  });
  it("escapes mathematical question/feedback text rather than treating it as HTML", () => {
    const p = prediction({ ...props, question: 'Is x < y?', options: props.options.map((o) => ({ ...o, feedback: 'Compare x < y; <script> is text.' })) });
    p.select('same');
    expect(p.html()).toContain('Is x &lt; y?');
    expect(p.html()).toContain('&lt;script&gt;');
    expect(p.html()).not.toContain('<script>');
  });
  it("rejects missing feedback, duplicate IDs and insufficient options", () => {
    for (const options of [[props.options[0]], [props.options[0], props.options[0]], [props.options[0], { ...props.options[1], feedback: '' }]]) {
      expect(() => renderToStaticMarkup(<DiscoverPrediction {...props} options={options} />)).toThrow(Error);
    }
  });
});
