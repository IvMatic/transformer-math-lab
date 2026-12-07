import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ActivityFeedback from "./ActivityFeedback";

describe("ActivityFeedback", () => {
  it("keeps an empty polite status region mounted before an answer or after reset", () => {
    expect(renderToStaticMarkup(<ActivityFeedback feedback={null} />)).toBe(
      '<div class="activity-feedback" data-status="none" role="status" aria-live="polite" aria-atomic="true"></div>',
    );
  });
  it.each(["correct", "incorrect"] as const)("communicates %s with text as well as color state", status => {
    const html = renderToStaticMarkup(<ActivityFeedback feedback={{ status, message: "Context from the activity." }} />);
    expect(html).toContain(`data-status="${status}"`);
    expect(html).toContain(`<strong>${status === "correct" ? "Correct." : "Incorrect."}</strong> Context from the activity.`);
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain("tabindex");
  });
  it("renders supplied messages as text without activity-specific content", () => {
    const html = renderToStaticMarkup(<ActivityFeedback feedback={{ status: "incorrect", message: "<script>untrusted</script>" }} />);
    expect(html).toContain("&lt;script&gt;untrusted&lt;/script&gt;");
    expect(html).not.toContain("orange point");
  });
});
