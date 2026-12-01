import { describe, expect, it, vi } from "vitest";
import { initializeLessonNavigation } from "./lessonNavigation";

// DOM boundary fixture: executes the production controller, not native focus,
// MutationObserver scheduling, React hydration or browser event dispatch.
interface TestNode {
  id: string; dataset: Record<string,string>; hidden: boolean; disabled: boolean; tabIndex: number; textContent: string; type: string;
  children: TestNode[]; focus: ReturnType<typeof vi.fn>;
  setAttribute: (key:string,value:string)=>unknown; removeAttribute:(key:string)=>unknown; getAttribute:(key:string)=>string|null;
  addEventListener:(key:string,handler:(event:{key?:string;preventDefault?:()=>void})=>void)=>void;
  replaceChildren:(...children:TestNode[])=>void; click:()=>void; key:(key:string)=>ReturnType<typeof vi.fn>;
}
function node(id = ''): TestNode {
  const attributes = new Map<string,string>();
  const events: Record<string, (event: {key?: string; preventDefault?: () => void}) => void> = {};
  return {id, dataset: {} as Record<string,string>, hidden: false, disabled: false, tabIndex: 0, textContent: '', type: '',
    children: [] as TestNode[], focus: vi.fn(),
    setAttribute: (key: string, value: string) => attributes.set(key,value),
    removeAttribute: (key: string) => attributes.delete(key), getAttribute: (key: string) => attributes.get(key) ?? null,
    addEventListener: (key: string, handler: typeof events[string]) => { events[key] = handler; },
    replaceChildren(...children: TestNode[]) { this.children = children; },
    click() { if(!this.disabled) events.click?.({}); },
    key(key: string) { const preventDefault = vi.fn(); events.keydown?.({key,preventDefault}); return preventDefault; },
  };
}
function sequence(counts: number[] = [4,0,0,0,0], workspacePhase = -1) {
  const tabs=Array.from({length:3},()=>node()), panels=Array.from({length:3},()=>node());
  const headings=counts.map(()=>node()), status=counts.map(()=>node()), options=counts.map(()=>node()), trackers=counts.map(()=>node());
  const progress=counts.map(()=>({max:1,value:1})), supplementary=node();
  const fragments = new Map<string, unknown>();
  const steps=counts.map((count, phase)=>Array.from({length:count},(_,index)=>{
    const heading=node(), step=node(`phase-${phase}-step-${index}`);
    if (phase === workspacePhase) step.setAttribute('tabindex','-1');
    return {...step, dataset:{stepTitle:`Learning step ${index+1}`}, heading, querySelector:()=>heading};
  }));
  const phases=counts.map((_,phase)=>({...node(), querySelectorAll:()=>steps[phase], querySelector:(selector:string)=>({
    h2: headings[phase], '[data-step-status]':status[phase], '[data-step-options]':phase === workspacePhase ? null : options[phase], '[data-step-tracker]':trackers[phase],
    '[data-activity-progress]':phase === workspacePhase ? progress[phase] : null,
  })[selector]}));
  if (workspacePhase >= 0) phases[workspacePhase].setAttribute('data-sequential-workspace','true');
  const buttons=counts.map(()=>node()), previous=node(), next=node(), phaseStatus=node();
  const singles={'[data-previous]':previous,'[data-continue]':next,'[data-phase-tracker]':node(),'[data-phase-status]':phaseStatus,'.lesson-tabs':node(),'.phase-controls':node(),'[data-supplementary-activities]':supplementary};
  const controller=initializeLessonNavigation({id:'sequence',dataset:{rememberIntroduction:'false'},ownerDocument:{createElement:()=>node(),getElementById:(id:string)=>fragments.get(id)},
    contains:(target:unknown)=>Array.from(fragments.values()).includes(target),
    querySelector:(selector:keyof typeof singles)=>singles[selector],
    querySelectorAll:(selector:string)=>({'[role="tab"]':tabs,'[role="tabpanel"]':panels,'[data-phase]':phases,'[data-select-phase]':buttons})[selector],
  } as unknown as HTMLElement);
  return {tabs,panels,phases,steps,headings,options,status,trackers,progress,supplementary,fragments,buttons,previous,next,phaseStatus,controller};
}

describe('Sequential steps through the existing lesson navigation',()=>{
  it.each([1,2,4,6])('supports %s steps without requiring four in every phase',(count)=>{
    const s=sequence([count,0]);
    expect(s.options[0].children).toHaveLength(count);
    expect(s.steps[0].filter(step=>!step.hidden)).toEqual([s.steps[0][0]]);
    expect(s.status[0].textContent).toBe(`Step 1 of ${count}`);
    expect(s.previous.disabled).toBe(true);
    for(let i=1;i<count;i++) {s.next.click();expect(s.steps[0][i].hidden).toBe(false);expect(s.phases[0].hidden).toBe(false);}
    expect(s.next.textContent).toBe('Continue to next phase');
    s.next.click();expect(s.phases[1].hidden).toBe(false);
  });
  it('keeps Previous inside the phase and crosses back from Phase 2 to Understand',()=>{
    const s=sequence();
    s.next.click();expect(s.previous.disabled).toBe(false);
    s.previous.click();expect(s.previous.disabled).toBe(true);
    for(let i=0;i<4;i++) s.next.click();
    expect(s.phases[1].hidden).toBe(false);
    s.previous.click();expect(s.phases[0].hidden).toBe(false);expect(s.steps[0][3].hidden).toBe(false);
  });
  it('allows direct selection, updates semantics and focuses the step heading',()=>{
    const s=sequence();
    s.options[0].children[2].click();
    expect(s.steps[0][2].heading.focus).toHaveBeenCalled();
    expect(s.steps[0][2].getAttribute('data-step-active')).toBe('true');
    expect(s.options[0].children[2].getAttribute('aria-current')).toBe('step');
    expect(s.options[0].children[2].getAttribute('aria-controls')).toBe(s.steps[0][2].id);
    expect(s.options[0].children[2].getAttribute('aria-label')).toBe('Step 3 of 4: Learning step 3');
    expect(s.options[0].children.filter(b=>b.getAttribute('aria-current')==='step')).toHaveLength(1);
    expect(s.status[0].textContent).toBe('Step 3 of 4');
  });
  it.each([['ArrowRight',1],['ArrowLeft',3],['Home',0],['End',3]] as const)('supports step keyboard %s',(key,index)=>{
    const s=sequence();expect(s.options[0].children[0].key(key)).toHaveBeenCalled();
    expect(s.steps[0][index].hidden).toBe(false);expect(s.options[0].children[index].focus).toHaveBeenCalled();
  });
  it('retains each phase step across direct phase and independent tab navigation',()=>{
    const s=sequence();s.options[0].children[2].click();s.buttons[4].click();s.buttons[0].click();
    expect(s.steps[0][2].hidden).toBe(false);
    for(const index of [1,2,0]) s.tabs[index].click();
    expect(s.steps[0][2].hidden).toBe(false);expect(s.panels[0].hidden).toBe(false);
  });
  it('retains existing step nodes and hides the investigation for drag cancellation',()=>{
    const s=sequence();const investigation=s.steps[0][2];const saved={prediction:'unsure',p:{x:-3,y:-2}};
    Object.assign(investigation,{saved});
    s.options[0].children[2].click();s.next.click();
    expect(investigation.hidden).toBe(true);expect(investigation.getAttribute('data-step-active')).toBeNull();
    s.previous.click();expect(s.steps[0][2]).toBe(investigation);expect((investigation as typeof investigation & {saved:typeof saved}).saved).toBe(saved);
  });
  it('reveals an explicit action target through the same phase and step state',()=>{
    const s=sequence();s.buttons[4].click();s.tabs[2].click();
    expect(s.controller.showStep('phase-0-step-2')).toBe(true);
    expect(s.panels[0].hidden).toBe(false);expect(s.phases[0].hidden).toBe(false);expect(s.steps[0][2].hidden).toBe(false);
    expect(s.steps[0][2].heading.focus).toHaveBeenCalled();
    expect(s.controller.showStep('unknown')).toBe(false);expect(s.steps[0][2].hidden).toBe(false);
  });
  it('does not gate progression and preserves the final Math Theory transition',()=>{
    const s=sequence([3,2]);
    for(let i=0;i<4;i++) s.next.click();
    expect(s.next.textContent).toBe('Continue to Visual Mathematical Reference');
    s.next.click();expect(s.panels[1].hidden).toBe(false);expect(s.tabs[1].focus).toHaveBeenCalled();
  });
});

describe('Phase 2 sequential workspace pilot',()=>{
  const pilot=()=>sequence([0,7,0,0,0],1);
  it('uses the single footer with an activity counter, progress and one visible activity',()=>{
    const s=pilot();
    expect(s.supplementary.hidden).toBe(false);
    s.buttons[1].click();
    expect(s.status[1].textContent).toBe('Activity 1 of 7');
    expect(s.progress[1]).toEqual({max:7,value:1});
    expect(s.trackers[1].hidden).toBe(false);
    expect(s.options[1].children).toHaveLength(0);
    expect(s.steps[1].filter(step=>!step.hidden)).toEqual([s.steps[1][0]]);
    expect(s.supplementary.hidden).toBe(true);
    s.next.click();
    expect(s.steps[1][0].hidden).toBe(true);
    expect(s.steps[1][1].hidden).toBe(false);
    expect(s.steps[1][1].focus).toHaveBeenCalled();
    expect(s.progress[1].value).toBe(2);
    s.previous.click();
    expect(s.steps[1][0].focus).toHaveBeenCalled();
  });
  it('retains the same activity nodes and current activity across steps, phases and tabs',()=>{
    const s=pilot();s.buttons[1].click();s.next.click();
    const activity=s.steps[1][1], state={position:0.65,vector:{x:-2,y:4},hint:true};
    Object.assign(activity,{state});
    s.next.click();expect(activity.hidden).toBe(true);
    s.previous.click();
    for (const index of [1,2,0]) s.tabs[index].click();
    s.buttons[3].click();s.buttons[1].click();
    expect(s.steps[1][1]).toBe(activity);
    expect((activity as typeof activity & {state:typeof state}).state).toBe(state);
    expect(activity.hidden).toBe(false);
    expect(s.status[1].textContent).toBe('Activity 2 of 7');
  });
  it('allows every unanswered activity to continue and crosses phase boundaries in both directions',()=>{
    const s=pilot();s.buttons[1].click();
    for(let i=0;i<6;i++) s.next.click();
    expect(s.status[1].textContent).toBe('Activity 7 of 7');
    expect(s.next.textContent).toBe('Continue to next phase');
    s.next.click();
    expect(s.phases[2].hidden).toBe(false);
    expect(s.supplementary.hidden).toBe(false);
    s.previous.click();
    expect(s.steps[1][6].hidden).toBe(false);
    expect(s.supplementary.hidden).toBe(true);
    for(let i=0;i<7;i++) s.previous.click();
    expect(s.phases[0].hidden).toBe(false);
  });
  it('reveals an existing heading fragment inside its activity without resetting other activities',()=>{
    const s=pilot();
    s.fragments.set('components-explain',{closest:(selector:string)=>({
      '[role="tabpanel"]':s.panels[0], '[data-phase]':s.phases[1], '[data-discover-step]':s.steps[1][6],
    })[selector]});
    s.tabs[2].click();
    expect(s.controller.selectFragment('#components-explain')).toBe(true);
    expect(s.panels[0].hidden).toBe(false);
    expect(s.phases[1].hidden).toBe(false);
    expect(s.steps[1].filter(step=>!step.hidden)).toEqual([s.steps[1][6]]);
    expect(s.progress[1].value).toBe(7);
    expect(s.controller.selectFragment('#sequence-tab-practice')).toBe(true);
    expect(s.supplementary.hidden).toBe(false);
    s.buttons[1].click();expect(s.steps[1][6].hidden).toBe(false);
  });
  it('preserves direct links to independent activities outside the pilot',()=>{
    const s=pilot();s.buttons[1].click();
    s.fragments.set('vectors-independent-activities',{closest:(selector:string)=>({
      '[role="tabpanel"]':s.panels[0], '[data-supplementary-activities]':s.supplementary,
    })[selector]});
    expect(s.controller.selectFragment('#vectors-independent-activities')).toBe(true);
    expect(s.supplementary.hidden).toBe(false);
    expect(s.panels[0].hidden).toBe(false);
  });
});
