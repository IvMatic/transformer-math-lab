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
  const completionKey = `transformer-math-lab:introduction:${root.id}:v1`;
  const rememberIntroduction = root.dataset.rememberIntroduction !== "false";
  const steps = phases.map((phase) => Array.from(phase.querySelectorAll<HTMLElement>('[data-discover-step]')));
  const activeSteps = steps.map(() => 0);
  let activePhase = 0;

  const stepButtons = phases.map((phase, phaseIndex) => {
    const container = phase.querySelector<HTMLElement>('[data-step-options]');
    if (!container || !steps[phaseIndex].length) return [];
    const buttons = steps[phaseIndex].map((step, index) => {
      const button = root.ownerDocument.createElement('button');
      button.type = 'button';
      button.dataset.selectStep = step.id;
      button.textContent = `${index + 1} ${step.dataset.stepTitle}`;
      button.setAttribute('aria-label', `Step ${index + 1} of ${steps[phaseIndex].length}: ${step.dataset.stepTitle}`);
      button.setAttribute('aria-controls', step.id);
      button.addEventListener('click', () => { activePhase = phaseIndex; activeSteps[phaseIndex] = index; showPhase('step'); });
      button.addEventListener('keydown', (event) => {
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
    const stepTracker = phase.querySelector<HTMLElement>('[data-step-tracker]');
    if (stepTracker) stepTracker.hidden = false;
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
    phases.forEach((phase, index) => {
      phase.hidden = index !== activePhase;
      steps[index].forEach((step, i) => {
        step.hidden = i !== activeSteps[index];
        if (!step.hidden) step.setAttribute('data-step-active', 'true'); else step.removeAttribute('data-step-active');
        if (i === activeSteps[index]) stepButtons[index][i]?.setAttribute('aria-current', 'step');
        else stepButtons[index][i]?.removeAttribute('aria-current');
      });
      const status = phase.querySelector<HTMLElement>('[data-step-status]');
      if (status && steps[index].length) status.textContent = `Step ${activeSteps[index] + 1} of ${steps[index].length}`;
    });
    phaseButtons.forEach((button, index) => {
      if (index === activePhase) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    if (phaseStatus) phaseStatus.textContent = `Phase ${activePhase + 1} of ${phases.length}`;
    const lastStep = activeSteps[activePhase] >= steps[activePhase].length - 1;
    previous.disabled = activePhase === 0 && activeSteps[activePhase] === 0;
    next.textContent = activePhase === phases.length - 1 && lastStep ? 'Continue to Math Theory'
      : steps[activePhase].length && lastStep ? 'Continue to next phase' : 'Continue';
    if (focus) {
      const target = focus === 'step' ? steps[activePhase][activeSteps[activePhase]] : undefined;
      (target?.querySelector<HTMLElement>('h3') ?? phases[activePhase].querySelector<HTMLElement>('h2'))?.focus();
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', (event) => {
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
    button.addEventListener('click', () => { activePhase = index; showPhase('phase'); });
    button.addEventListener('keydown', (event) => {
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
  previous?.addEventListener('click', () => {
    if (activeSteps[activePhase] > 0) activeSteps[activePhase]--;
    else if (activePhase > 0) { activePhase--; activeSteps[activePhase] = Math.max(0, steps[activePhase].length - 1); }
    showPhase('step');
  });
  next?.addEventListener('click', () => {
    if (activeSteps[activePhase] < steps[activePhase].length - 1) activeSteps[activePhase]++;
    else if (activePhase < phases.length - 1) { activePhase++; activeSteps[activePhase] = 0; }
    else {
      if (rememberIntroduction) { try { localStorage.setItem(completionKey, 'complete'); } catch { /* Optional storage. */ } }
      selectTab(1, true); return;
    }
    showPhase('step');
  });
  let introductionComplete = false;
  if (rememberIntroduction) { try { introductionComplete = localStorage.getItem(completionKey) === 'complete'; } catch { /* Optional storage. */ } }
  showPhase(); selectTab(introductionComplete ? 1 : 0);
  root.querySelector<HTMLElement>('.lesson-tabs')!.hidden = false;
  const phaseControls = root.querySelector<HTMLElement>('.phase-controls');
  if (phaseControls) phaseControls.hidden = false;
  if (tracker) tracker.hidden = false;
  return {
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
