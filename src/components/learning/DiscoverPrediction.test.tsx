import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement, useId, useState, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DiscoverPrediction, { type DiscoverPredictionProps } from "./DiscoverPrediction";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useId: vi.fn(actual.useId), useState: vi.fn(actual.useState) };
});
afterEach(() => { vi.mocked(useId).mockReset(); vi.mocked(useState).mockReset(); });

const props: DiscoverPredictionProps = {
  predictionId: "test-prediction",
  question: "Choose a test option.",
  options: [
    { id: "same", text: "Option A", feedback: "Feedback A" },
    { id: "zero", text: "Option B", feedback: "Feedback B" },
    { id: "turn", text: "Option C", feedback: "Feedback C" },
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

describe("DiscoverPrediction", () => {
  it("keeps immutable lesson configuration separate from selection and derived feedback", () => {
    const configuration = Object.freeze({ ...props,
      options: Object.freeze(props.options.map((option) => Object.freeze({ ...option }))),
      hint: "Read the test options.",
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
    expect((html.match(/data-prediction-id="test-prediction"/g) ?? [])).toHaveLength(2);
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
  it("acknowledges a prediction without revealing contextual answers in deferred mode", () => {
    const p = prediction({ ...props, feedbackMode: "deferred", hints: ["Read option A.", "Read option B."] });
    for (const option of props.options) {
      p.select(option.id);
      expect(p.selected()).toEqual([option.id]);
      const html = p.html();
      expect(html).toContain("Prediction noted. You can change your answer.");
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
  it("supports configured show/hide vocabulary without adding disclosure state", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} hint="Read the options." hintLabels={{show: "Show hint", hide: "Hide hint"}} />);
    expect(html).toContain('class="prediction-hint-show">Show hint</span>');
    expect(html).toContain('class="prediction-hint-hide">Hide hint</span>');
    expect(html).not.toContain(' open');
  });
  it("offers an optional native hint disclosure, closed initially", () => {
    const html = renderToStaticMarkup(<DiscoverPrediction {...props} hint="A test hint." />);
    expect(html).toContain('<details class="discover-prediction-hint"><summary>Hint</summary>');
    expect(html).toContain('A test hint.');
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
  it("retains selection through host rerenders without a navigation dependency", () => {
    const p = prediction(); p.select('zero'); p.render(); p.render();
    expect(p.selected()).toEqual(['zero']); expect(p.html()).toContain(props.options[1].feedback);
  });
  it("leaves unanswered predictions optional", () => {
    const p = prediction(); expect(p.selected()).toEqual([]);
    expect(p.html()).not.toContain('required'); expect(p.html()).not.toContain('disabled');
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
