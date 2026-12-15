import { describe, expect, it, vi } from "vitest";
import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { componentConstructionScene, componentsConceptScene } from "../../../lib/math/componentConstruction";
import { DESTINATIONS, evaluateGroupB, SIGNED_VECTORS } from "../../../lib/activities/vectorComponents";
import { mathToSvg } from "../../../lib/math/coordinates";
import { ComponentGuides, ComponentPredictionFigure, ComponentsConceptFigure, DestinationFigure, SignedVectorsFigure, VectorNotation, destinationLabelPlacements, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import { cartesianPlaneLabelObstacles } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE } from "./displacementPlane";
import VectorArrow from "../../visualization/VectorArrow";

function nodes(tree: ReactNode, type: unknown): any[] {
  if(Array.isArray(tree))return tree.flatMap(n=>nodes(n,type));
  if(!isValidElement<{children?:ReactNode}>(tree))return [];
  return [...(tree.type===type?[tree.props]:[]),...nodes(tree.props.children,type)];
}
const origin={x:0,y:0},coordinates=DISPLACEMENT_PLANE.coordinates;

describe('Mathematical presentation and semantic colors',()=>{
  it('labels the main horizontal +3 and vertical −2 only when their guides are complete',()=>{
    const scene=componentConstructionScene(origin,{x:3,y:-2},1);
    const html=renderToStaticMarkup(<ComponentGuides scene={scene} coordinates={coordinates} colored annotated />);
    expect(html).toContain('group-b-horizontal-guide');expect(html).toContain('group-b-vertical-guide');
    expect(html).toContain('>+3</text>');expect(html).toContain('>−2</text>');
    expect(html).not.toContain('marker-end=');
    const beginning=renderToStaticMarkup(<ComponentGuides scene={componentConstructionScene(origin,{x:3,y:-2},0)} coordinates={coordinates} colored annotated />);
    expect(beginning).not.toContain('<text');expect(beginning).not.toContain('<line');
  });
  it('connects colors to both ordered-pair and column notation using only allowlisted numeric classes',()=>{
    const html=renderToStaticMarkup(<VectorNotation vector={{x:3,y:-2}} colored />);
    expect(html).toContain('katex-mathml');expect(html).not.toContain('katex-error');
    expect(html.match(/class="[^\"]*\bgroup-b-horizontal-value\b[^\"]*"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(html.match(/class="[^\"]*\bgroup-b-vertical-value\b[^\"]*"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(html).not.toMatch(/color:#[0-9a-f]/i);expect(html).not.toContain('<a ');
    expect(()=>renderToStaticMarkup(<VectorNotation vector={{x:'\\href{https://example.com}{bad}' as any,y:0}} colored />)).toThrow(RangeError);
  });
  it.each([0.6,0.75,1])('keeps equivalent blue/slate arrows identical at translation phase %s',u=>{
    const scene=componentsConceptScene(u),tree=ComponentsConceptFigure({scene});
    const arrows=nodes(tree,VectorArrow);expect(arrows).toHaveLength(2);
    expect(arrows[0].vector).toEqual({x:3,y:-2});expect(arrows[1].vector).toEqual(arrows[0].vector);
    expect(arrows[0].color).toBeUndefined();expect(arrows[1].color).toBe('slate');
    const line=renderToStaticMarkup(<ComponentsConceptFigure scene={scene} />);
    expect(line).toContain('group-b-translated');
  });
  it('keeps the orange reference separate from the actual blue component submission',()=>{
    const submission=evaluateGroupB({kind:'components',values:[-6,6],active:1});
    if(submission.kind==='signed')throw Error('Unexpected submission');
    const tree=ComponentPredictionFigure({submission,position:1});
    const arrows=nodes(tree,VectorArrow);
    expect(arrows[0]).toMatchObject({start:{x:1,y:1},vector:{x:4,y:3},color:'horizontal'});
    expect(arrows[1]).toMatchObject({start:{x:1,y:1},vector:{x:-6,y:6}});
    expect(arrows[1].color).toBeUndefined();
    expect(nodes(tree,ComponentGuides)[0].colored).toBe(true);
  });
  it('shows a real zero vector as a point, without guides or a directional arrowhead',()=>{
    const html=renderToStaticMarkup(<ComponentsConceptFigure scene={componentsConceptScene(0.95)} />);
    expect(html).toContain('vector-arrow-point');expect(html).not.toContain('vector-arrow-head');expect(html).not.toContain('group-b-horizontal-guide');
  });
  it('keeps the four candidate colors, numbered controls, endpoints and relative lengths independent of selection',()=>{
    const base=SignedVectorsFigure({selected:[],locked:false,onSelect:vi.fn(),position:0,submitted:false});
    const chosen=SignedVectorsFigure({selected:['left-four','left-two'],locked:false,onSelect:vi.fn(),position:0,submitted:false});
    for(const tree of [base,chosen]){
      const groups=nodes(tree,'g').filter(g=>g.className?.includes('group-b-candidate-arrow'));
      expect(groups.map(g=>SIGNED_CANDIDATE_CLASSES.find(c=>g.className.includes(c)))).toEqual([...SIGNED_CANDIDATE_CLASSES]);
      const arrows=nodes(tree,VectorArrow);expect(arrows.map(a=>a.vector)).toEqual(SIGNED_VECTORS.map(o=>o.vector));
      expect(arrows.every(a=>a.color==='inherit')).toBe(true);
      expect(arrows.map(a=>Math.hypot(a.vector.x,a.vector.y))).toEqual([4,4,4,2]);
      const controls=nodes(tree,'g').filter(g=>g.role==='button');
      controls.forEach((g,i)=>expect(g.className).toContain(SIGNED_CANDIDATE_CLASSES[i]));
      // Transparent endpoint circles must not steal clicks from another
      // collinear shaft. Each named direct control targets its separated label.
      controls.forEach(g=>{expect(nodes(g.children,'circle')).toHaveLength(0);expect(nodes(g.children,'rect')).toHaveLength(1);});
    }
  });
  it('maps visible arrow and numbered-label activation to the same individual vector',()=>{
    const select=vi.fn(),tree=SignedVectorsFigure({selected:[],locked:false,onSelect:select,position:0,submitted:false});
    const arrows=nodes(tree,'g').filter(g=>g.className?.includes('group-b-candidate-arrow'));
    const labels=nodes(tree,'g').filter(g=>g.role==='button');
    arrows[0].onClick();labels[3].onKeyDown({key:'Enter',preventDefault:vi.fn()});
    expect(select.mock.calls.map(args=>args[0])).toEqual(['left-four','left-two']);
  });
  it('keeps reference orange, submitted displacement blue, and success indication strictly after evaluation',()=>{
    const submission=evaluateGroupB({kind:'destination',selected:'correct'});
    if(submission.kind==='signed')throw Error('Unexpected signed submission');
    const props={selected:'correct' as const,locked:true,onSelect:vi.fn(),submission,position:1};
    const before=DestinationFigure(props),after=DestinationFigure({...props,evaluated:true});
    expect(nodes(before,VectorArrow).map(a=>a.color)).toEqual(['horizontal',undefined]);
    expect(nodes(before,'g').some(g=>g.className?.includes('is-verified'))).toBe(false);
    expect(nodes(after,'g').filter(g=>g.className?.includes('is-verified'))).toHaveLength(1);
    const wrong=evaluateGroupB({kind:'destination',selected:'too-far'});
    if(wrong.kind==='signed')throw Error('Unexpected signed submission');
    expect(nodes(DestinationFigure({...props,selected:'too-far',submission:wrong,evaluated:true}),'g').some(g=>g.className?.includes('is-verified'))).toBe(false);
  });
});

describe('Destination labels reserve axes, points and whole arrows',()=>{
  it.each([null,...DESTINATIONS.map(d=>d.id)])('finds collision-free positions for submission %s',id=>{
    const raw=id?evaluateGroupB({kind:'destination',selected:id}):null;
    if(raw?.kind==='signed')throw Error('Unexpected submission');
    const labels=destinationLabelPlacements(raw);
    expect(labels).toHaveLength(5);
    expect(labels.map(l=>l.fallback)).toEqual([false,false,false,false,false]);
    const axes=cartesianPlaneLabelObstacles(coordinates,DISPLACEMENT_PLANE);
    const points=[...axes.points,...[{x:-3,y:3},...DESTINATIONS.map(d=>d.point)].map(point=>({center:mathToSvg(point,coordinates),radius:16}))];
    for(const label of labels){
      expect(label.box.left).toBeGreaterThanOrEqual(8);expect(label.box.right).toBeLessThanOrEqual(448);
      expect(label.box.top).toBeGreaterThanOrEqual(8);expect(label.box.bottom).toBeLessThanOrEqual(448);
      for(const point of points){
        const x=Math.max(label.box.left,Math.min(label.box.right,point.center.u)),y=Math.max(label.box.top,Math.min(label.box.bottom,point.center.v));
        expect(Math.hypot(point.center.u-x,point.center.v-y)).toBeGreaterThan(point.radius+3);
      }
    }
    expect(destinationLabelPlacements(raw)).toEqual(labels);
  });
});
