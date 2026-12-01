export const LESSON_SECTIONS = [
  { id: "interactive-experience", title: "Interactive Experience", legacy: ["discover", "practice"] },
  { id: "visual-mathematical-reference", title: "Visual Mathematical Reference", legacy: ["math-theory"] },
  { id: "visual-transformer-reference", title: "Visual Transformer Reference", legacy: ["transformer"] },
] as const;

/** Hide panels rather than unmount islands. Phases and their optional learning
 * steps have distinct state; all progression uses the existing footer controls.
 */
export function initializeLessonNavigation(root: HTMLElement) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
  const phases = Array.from(root.querySelectorAll<HTMLElement>("[data-phase]"));
  const previous = root.querySelector<HTMLButtonElement>("[data-previous]");
  const next = root.querySelector<HTMLButtonElement>("[data-continue]");
  const tracker = root.querySelector<HTMLElement>("[data-phase-tracker]");
  const phaseButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-select-phase]"));
  const phaseStatus = root.querySelector<HTMLElement>("[data-phase-status]");
  // Old introduction-completion storage is intentionally neither read nor deleted.
  const removers: (() => void)[] = [];
  function listen(target: EventTarget, type: "keydown", handler: (event: KeyboardEvent) => void): void;
  function listen(target: EventTarget, type: string, handler: () => void): void;
  function listen(target: EventTarget, type: string, handler: ((event: KeyboardEvent) => void) | (() => void)) {
    target.addEventListener(type, handler as EventListener);
    removers.push(() => target.removeEventListener(type, handler as EventListener));
  }
  const steps = phases.map((phase) => Array.from(phase.querySelectorAll<HTMLElement>('[data-discover-step]')));
  const supplementary = root.querySelector<HTMLElement>("[data-supplementary-activities]");
  const activeSteps = steps.map(() => 0);
  let activePhase = 0;

  const stepButtons = phases.map((phase, phaseIndex) => {
    const container = phase.querySelector<HTMLElement>('[data-step-options]');
    const stepTracker = phase.querySelector<HTMLElement>('[data-step-tracker]');
    if (stepTracker && steps[phaseIndex].length) stepTracker.hidden = false;
    if (!container || !steps[phaseIndex].length) return [];
    const buttons = steps[phaseIndex].map((step, index) => {
      const button = root.ownerDocument.createElement('button');
      button.type = 'button';
      button.dataset.selectStep = step.id;
      button.textContent = `${index + 1} ${step.dataset.stepTitle}`;
      button.setAttribute('aria-label', `Step ${index + 1} of ${steps[phaseIndex].length}: ${step.dataset.stepTitle}`);
      button.setAttribute('aria-controls', step.id);
      listen(button, 'click', () => { activePhase = phaseIndex; activeSteps[phaseIndex] = index; showPhase('step'); });
      listen(button, 'keydown', (event) => {
        let target: number;
        switch (event.key) {
          case 'ArrowRight': target = (index + 1) % steps[phaseIndex].length; break;
          case 'ArrowLeft': target = (index - 1 + steps[phaseIndex].length) % steps[phaseIndex].length; break;
          case 'Home': target = 0; break;
          case 'End': target = steps[phaseIndex].length - 1; break;
          default: return;
        }
        event.preventDefault(); activePhase = phaseIndex; activeSteps[phaseIndex] = target; showPhase(); buttons[target].focus();
      });
      return button;
    });
    container.replaceChildren(...buttons);
    return buttons;
  });

  function selectTab(index: number, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }
  function showPhase(focus: false | 'phase' | 'step' = false) {
    if (!phases.length || !previous || !next) return;
    if (supplementary) supplementary.hidden = phases[activePhase]?.getAttribute?.("data-sequential-workspace") === "true";
    phases.forEach((phase, index) => {
      phase.hidden = index !== activePhase;
      steps[index].forEach((step, i) => {
        step.hidden = i !== activeSteps[index];
        if (!step.hidden) step.setAttribute('data-step-active', 'true'); else step.removeAttribute('data-step-active');
        if (i === activeSteps[index]) stepButtons[index][i]?.setAttribute('aria-current', 'step');
        else stepButtons[index][i]?.removeAttribute('aria-current');
      });
      const status = phase.querySelector<HTMLElement>('[data-step-status]');
      const workspace = phase.getAttribute?.("data-sequential-workspace") === "true";
      if (status && steps[index].length) status.textContent = `${workspace ? "Activity" : "Step"} ${activeSteps[index] + 1} of ${steps[index].length}`;
      const progress = phase.querySelector<HTMLProgressElement>('[data-activity-progress]');
      if (progress) { progress.max = steps[index].length; progress.value = activeSteps[index] + 1; }
    });
    phaseButtons.forEach((button, index) => {
      if (index === activePhase) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    if (phaseStatus) phaseStatus.textContent = `Phase ${activePhase + 1} of ${phases.length}`;
    const lastStep = activeSteps[activePhase] >= steps[activePhase].length - 1;
    previous.disabled = activePhase === 0 && activeSteps[activePhase] === 0;
    next.textContent = activePhase === phases.length - 1 && lastStep ? 'Continue to Visual Mathematical Reference'
      : steps[activePhase].length && lastStep ? 'Continue to next phase' : 'Continue';
    if (focus) {
      const target = focus === 'step' ? steps[activePhase][activeSteps[activePhase]] : undefined;
      (target?.getAttribute('tabindex') === '-1' ? target : target?.querySelector<HTMLElement>('h3') ?? phases[activePhase].querySelector<HTMLElement>('h2'))?.focus();
    }
  }
  tabs.forEach((tab, index) => {
    listen(tab, 'click', () => selectTab(index));
    listen(tab, 'keydown', (event) => {
      let target: number;
      switch (event.key) {
        case 'ArrowRight': target = (index + 1) % tabs.length; break;
        case 'ArrowLeft': target = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': target = 0; break;
        case 'End': target = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault(); selectTab(target, true);
    });
  });
  phaseButtons.forEach((button, index) => {
    listen(button, 'click', () => { activePhase = index; showPhase('phase'); });
    listen(button, 'keydown', (event) => {
      let target: number;
      switch (event.key) {
        case 'ArrowRight': target = (index + 1) % phases.length; break;
        case 'ArrowLeft': target = (index - 1 + phases.length) % phases.length; break;
        case 'Home': target = 0; break;
        case 'End': target = phases.length - 1; break;
        default: return;
      }
      event.preventDefault(); activePhase = target; showPhase(); phaseButtons[target].focus();
    });
  });
  if (previous) listen(previous, 'click', () => {
    if (activeSteps[activePhase] > 0) activeSteps[activePhase]--;
    else if (activePhase > 0) { activePhase--; activeSteps[activePhase] = Math.max(0, steps[activePhase].length - 1); }
    showPhase('step');
  });
  if (next) listen(next, 'click', () => {
    if (activeSteps[activePhase] < steps[activePhase].length - 1) activeSteps[activePhase]++;
    else if (activePhase < phases.length - 1) { activePhase++; activeSteps[activePhase] = 0; }
    else {
      selectTab(1, true); return;
    }
    showPhase('step');
  });
  function selectFragment(hash: string): boolean {
    let id: string;
    try { id = decodeURIComponent(hash.replace(/^#/, "")); } catch { return false; }
    const index = LESSON_SECTIONS.findIndex((section) => [section.id, ...section.legacy].some(
      (name) => id === `${root.id}-tab-${name}` || id === `${root.id}-panel-${name}`));
    // Old Practice links and direct exercise links must still reveal the retained
    // independent activities when the sequential pilot has temporarily hidden them.
    function revealSupplementary() {
      if (!supplementary?.hidden) return;
      const phase = phases.findIndex((item) => item.getAttribute?.('data-sequential-workspace') !== 'true');
      if (phase >= 0) { activePhase = phase; showPhase(); }
    }
    if (index >= 0) {
      if (id === `${root.id}-tab-practice` || id === `${root.id}-panel-practice`) revealSupplementary();
      selectTab(index); return true;
    }
    const target = root.ownerDocument?.getElementById?.(id);
    if (!target || !root.contains(target)) return false;
    const panel = target.closest<HTMLElement>('[role="tabpanel"]');
    const panelIndex = panel ? panels.indexOf(panel) : -1;
    if (panelIndex < 0) return false;
    const phase = target.closest<HTMLElement>('[data-phase]');
    if (phase) {
      activePhase = phases.indexOf(phase);
      const step = target.closest<HTMLElement>('[data-discover-step]');
      const index = step ? steps[activePhase].indexOf(step) : -1;
      if (index >= 0) activeSteps[activePhase] = index;
      showPhase();
    } else if (target.closest('[data-supplementary-activities]')) revealSupplementary();
    selectTab(panelIndex);
    return true;
  }
  showPhase(); selectTab(0);
  const view = root.ownerDocument?.defaultView;
  if (view) {
    const onHash = () => selectFragment(view.location.hash);
    listen(view, "hashchange", onHash);
    onHash();
  }
  root.querySelector<HTMLElement>('.lesson-tabs')!.hidden = false;
  const phaseControls = root.querySelector<HTMLElement>('.phase-controls');
  if (phaseControls) phaseControls.hidden = false;
  if (tracker) tracker.hidden = false;
  return {
    selectFragment,
    dispose() { removers.forEach((remove) => remove()); },
    /** Narrow host method for an explicit action to reveal its existing workspace.
     * Does not accept mathematical state or execute an action. No event bus.
     */
    showStep(stepId: string): boolean {
      const phase = steps.findIndex((group) => group.some((step) => step.id === stepId));
      if (phase < 0) return false;
      activePhase = phase; activeSteps[phase] = steps[phase].findIndex((step) => step.id === stepId);
      selectTab(0); showPhase('step'); return true;
    },
  };
}
