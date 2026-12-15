import { describe, expect, it, vi } from "vitest";
import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { componentConstructionScene, componentsConceptScene, equivalentDisplacementScene } from "../../../lib/math/componentConstruction";
import { DESTINATIONS, evaluateGroupB, SIGNED_VECTORS } from "../../../lib/activities/vectorComponents";
import { mathToSvg } from "../../../lib/math/coordinates";
import { ComponentGuides, EquivalentDisplacementFigure, ComponentPredictionFigure, ComponentsConceptFigure, DestinationFigure, SignedVectorsFigure, VectorNotation, destinationLabelPlacements, SIGNED_CANDIDATE_CLASSES } from "./GroupBFigures";
import { cartesianPlaneLabelObstacles } from "./displacementLabelPlacement";
import { DISPLACEMENT_PLANE } from "./displacementPlane";
import VectorArrow from "../../visualization/VectorArrow";
import PointMarker from "../../visualization/PointMarker";
import { placePointLabels } from "../../../lib/visualization/labelPlacement";
import { HORIZONTAL_DISPLACEMENT, VERTICAL_DISPLACEMENT, BOTH_COMPONENTS_DISPLACEMENT, REVERSE_DISPLACEMENT, MULTIPLE_POINTS_DISPLACEMENT, DISPLACEMENT_VALUES, interpolateDisplacementPreview } from "../../../lib/activities/displacementActivity";
import { ConfiguredDisplacementFigure, DISPLACEMENT_ACTIVITY_PLANE } from "./GroupBFigures";

function nodes(tree: ReactNode, type: unknown): any[] {
  if(Array.isArray(tree))return tree.flatMap(n=>nodes(n,type));
  if(!isValidElement<{children?:ReactNode}>(tree))return [];
  return [...(tree.type===type?[tree.props]:[]),...nodes(tree.props.children,type)];
}
const origin={x:0,y:0},coordinates=DISPLACEMENT_PLANE.coordinates;

describe('v2.2 configured displacement geometry',()=>{
  for(const config of [HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT]) it.each(DISPLACEMENT_VALUES)(`${config.id}: preview and actual motion for %s`,n=>{
    const horizontal=config===HORIZONTAL_DISPLACEMENT;
    const values:readonly [number,number]=horizontal?[n,0]:[0,n];
    const start=horizontal?{x:-1,y:3}:{x:2,y:4};
    const end=horizontal?{x:n-1,y:3}:{x:2,y:n+4};
    const draft=ConfiguredDisplacementFigure({configuration:config,values,submission:null,position:1});
    expect(nodes(draft,PointMarker).find(p=>p.outlined).position).toEqual(start);
    expect(nodes(draft,VectorArrow)[0]).toMatchObject({start,vector:horizontal?{x:n,y:0}:{x:0,y:n}});
    expect(draft.props['aria-label']).toContain('Preview only');expect(draft.props['aria-label']).not.toMatch(/correct|incorrect/);
    const submission=evaluateGroupB({kind:'components',values,active:horizontal?0:1},config);
    if(submission.kind==='signed')throw Error('Unexpected submission');
    for(const u of [0,0.5,1]){
      const tree=ConfiguredDisplacementFigure({configuration:config,values:[0,0],submission,position:u});
      // Input props deliberately differ: the immutable submitted vector controls motion.
      const current=nodes(tree,PointMarker).find(p=>p.outlined).position;
      expect(current).toEqual(horizontal?{x:-1+n*u,y:3}:{x:2,y:4+n*u});
      expect(nodes(tree,VectorArrow)[0].vector).toEqual(submission.vector);
      const target=nodes(tree,PointMarker).find(p=>p.color==='horizontal');
      expect(target.position).toEqual(horizontal?{x:2,y:3}:{x:2,y:2});
      expect(nodes(tree,PointMarker).some(p=>p.color==='result')).toBe(false);
    }
    const plane=DISPLACEMENT_ACTIVITY_PLANE,p=mathToSvg(end,plane.coordinates);
    expect(p.u).toBeGreaterThanOrEqual(24);expect(p.u).toBeLessThanOrEqual(432);
    expect(p.v).toBeGreaterThanOrEqual(24);expect(p.v).toBeLessThanOrEqual(432);
    for(const marker of nodes(draft,PointMarker).filter(p=>p.label)){
      expect(marker.labelPosition.u).toBeGreaterThanOrEqual(8);expect(marker.labelPosition.u).toBeLessThanOrEqual(448);
      expect(marker.labelPosition.v).toBeGreaterThanOrEqual(8);expect(marker.labelPosition.v).toBeLessThanOrEqual(448);
    }
    const html=renderToStaticMarkup(draft);expect(html).not.toContain('katex-error');
    expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
  });
  it('keeps incomplete geometry absent and both points visible, including fixed-zero semantics',()=>{
    for(const [configuration,values] of [[HORIZONTAL_DISPLACEMENT,[null,0]],[VERTICAL_DISPLACEMENT,[0,null]]] as const){
      const tree=ConfiguredDisplacementFigure({configuration,values,submission:null,position:0});
      expect(nodes(tree,VectorArrow)).toHaveLength(0);expect(nodes(tree,PointMarker).filter(p=>p.outlined)).toHaveLength(1);
      expect(tree.props['aria-label']).toContain('Choose the missing component');
    }
  });
  it('preserves one uniform scale, upward positive y, and the full (2,7) result',()=>{
    const {coordinates,domain}=DISPLACEMENT_ACTIVITY_PLANE;
    expect(domain).toEqual({xMin:-8,xMax:8,yMin:-8,yMax:8});
    const o=mathToSvg({x:0,y:0},coordinates),x=mathToSvg({x:1,y:0},coordinates),y=mathToSvg({x:0,y:1},coordinates);
    expect(x.u-o.u).toBe(o.v-y.v);expect(y.v).toBeLessThan(o.v);
    const submission=evaluateGroupB({kind:'components',values:[0,3],active:1},VERTICAL_DISPLACEMENT);
    if(submission.kind==='signed')throw Error('Unexpected submission');
    const tree=ConfiguredDisplacementFigure({configuration:VERTICAL_DISPLACEMENT,values:[0,3],submission,position:1});
    expect(nodes(tree,PointMarker).find(p=>p.outlined).position).toEqual({x:2,y:7});
    const zero=renderToStaticMarkup(<ConfiguredDisplacementFigure configuration={VERTICAL_DISPLACEMENT} values={[0,0]} submission={null} position={1} />);
    expect(zero).toContain('vector-arrow-point');expect(zero).not.toContain('vector-arrow-line');
  });
  it('paints correct preview arrowheads over hollow targets instead of obscuring them',()=>{
    for(const [configuration,values] of [[HORIZONTAL_DISPLACEMENT,[3,0]],[VERTICAL_DISPLACEMENT,[0,-2]]] as const){
      const html=renderToStaticMarkup(<ConfiguredDisplacementFigure configuration={configuration} values={values} submission={null} position={0} />);
      expect(html.indexOf('class="discover-destination"')).toBeLessThan(html.indexOf('class="vector-arrow-line"'));
    }
  });
  it.each([HORIZONTAL_DISPLACEMENT,VERTICAL_DISPLACEMENT])('animates only the $id preview geometry while keeping selected values and positions authoritative',configuration=>{
    const horizontal=configuration===HORIZONTAL_DISPLACEMENT;
    const values:readonly [number,number]=horizontal?[-3,0]:[0,-3];
    const from=horizontal?{x:3,y:0}:{x:0,y:3},to=horizontal?{x:-3,y:0}:{x:0,y:-3};
    for(const amount of [3,0,-3]){
      const vector=horizontal?{x:amount,y:0}:{x:0,y:amount};
      const tree=ConfiguredDisplacementFigure({configuration,values,submission:null,position:1,preview:{from,to,vector}});
      expect(nodes(tree,VectorArrow)[0].vector).toEqual(vector);
      expect(nodes(tree,PointMarker).find(p=>p.outlined).position).toEqual(configuration.pairs[0].start);
      expect(nodes(tree,PointMarker).find(p=>p.color==='horizontal').position).toEqual(configuration.pairs[0].target);
      expect(tree.props['aria-label']).toContain(horizontal?'(-3, 0)':'(0, -3)');
      expect(tree.props['aria-label']).not.toMatch(/correct|incorrect/);
      if(amount===0){const html=renderToStaticMarkup(tree);expect(html).toContain('vector-arrow-point');expect(html).not.toContain('vector-arrow-line');}
    }
    const raw=evaluateGroupB({kind:'components',values,active:horizontal?0:1},configuration);
    if(raw.kind==='signed')throw Error('Expected displacement');
    const submitted=ConfiguredDisplacementFigure({configuration,values,submission:raw,position:1,preview:{from,to,vector:from}});
    expect(nodes(submitted,VectorArrow)[0].vector).toEqual(to); // Never the interrupted preview.
    expect(nodes(submitted,PointMarker).find(p=>p.outlined).position).toEqual(raw.end);
  });
});

describe('Steps 5–7 exhaustive shared rendering',()=>{
  const choices=DISPLACEMENT_VALUES.flatMap(x=>DISPLACEMENT_VALUES.map(y=>[x,y] as const));
  for(const configuration of [BOTH_COMPONENTS_DISPLACEMENT,REVERSE_DISPLACEMENT,MULTIPLE_POINTS_DISPLACEMENT]) {
    it.each(choices)(`${configuration.id}: preview and simultaneous submitted (%s, %s)`,(x,y)=>{
      const values:readonly [number,number]=[x,y];
      const draft=ConfiguredDisplacementFigure({configuration,values,submission:null,position:1});
      const starts=configuration.pairs.map(p=>p.start),targets=configuration.pairs.map(p=>p.target);
      const points=(tree:ReactNode)=>nodes(tree,PointMarker).filter(p=>p.outlined);
      const arrows=nodes(draft,VectorArrow);
      expect(points(draft).map(p=>p.position)).toEqual(starts);
      expect(arrows).toHaveLength(starts.length);expect(arrows.every(a=>a.color===undefined)).toBe(true);
      expect(arrows.map(a=>a.vector)).toEqual(starts.map(()=>({x,y})));
      expect(new Set(arrows.map(a=>a.vector)).size).toBe(1); // One vector, not three independent drafts.
      expect(draft.props['aria-label']).toContain('Preview only');expect(draft.props['aria-label']).not.toMatch(/correct|incorrect/);
      const submission=evaluateGroupB({kind:'components',values,active:1},configuration);
      if(submission.kind==='signed')throw Error('Expected displacement');
      for(const u of [0,0.25,0.5,0.75,1]){
        const tree=ConfiguredDisplacementFigure({configuration,values:[0,0],submission,position:u});
        expect(points(tree).map(p=>p.position)).toEqual(starts.map(p=>({x:p.x+x*u,y:p.y+y*u})));
        expect(nodes(tree,PointMarker).filter(p=>p.color==='horizontal').map(p=>p.position)).toEqual(targets);
        expect(nodes(tree,VectorArrow).map(a=>a.vector)).toEqual(starts.map(()=>submission.vector));
        for(const p of points(tree)) {
          const svg=mathToSvg(p.position,DISPLACEMENT_ACTIVITY_PLANE.coordinates);
          expect(svg.u).toBeGreaterThan(24);expect(svg.u).toBeLessThan(432);expect(svg.v).toBeGreaterThan(24);expect(svg.v).toBeLessThan(432);
        }
        // Full-arrow obstacles keep the label layout independent of frame time.
        expect(nodes(tree,PointMarker).filter(p=>p.label).map(p=>p.labelPosition)).toEqual(nodes(draft,PointMarker).filter(p=>p.label).map(p=>p.labelPosition));
      }
      // Conservative text boxes must avoid point markers and axis numbers.
      const labelled=nodes(draft,PointMarker).filter(p=>p.label);
      const obstacles=[...cartesianPlaneLabelObstacles(DISPLACEMENT_ACTIVITY_PLANE.coordinates,DISPLACEMENT_ACTIVITY_PLANE).points,
        ...nodes(draft,PointMarker).map(p=>({center:mathToSvg(p.position,DISPLACEMENT_ACTIVITY_PLANE.coordinates),radius:p.radius??3}))];
      const boxes=labelled.map(p=>({left:p.labelPosition.u-(p.label.length===1?10:16),right:p.labelPosition.u+(p.label.length===1?10:16),top:p.labelPosition.v-21,bottom:p.labelPosition.v+5}));
      for(const [index,box] of boxes.entries()){
        expect(box.left).toBeGreaterThanOrEqual(8);expect(box.right).toBeLessThanOrEqual(448);
        expect(box.top).toBeGreaterThanOrEqual(8);expect(box.bottom).toBeLessThanOrEqual(448);
        for(const point of obstacles){
          const dx=point.center.u-Math.max(box.left,Math.min(box.right,point.center.u));
          const dy=point.center.v-Math.max(box.top,Math.min(box.bottom,point.center.v));
          expect(Math.hypot(dx,dy),`${labelled[index].label}: ${JSON.stringify({box,point})}`).toBeGreaterThan(point.radius+3);
        }
        for(const other of boxes.slice(index+1)) expect(box.right+3<other.left || box.left-3>other.right || box.bottom+3<other.top || box.top-3>other.bottom).toBe(true);
      }
    });
    it(`${configuration.id}: incomplete input hides every preview; zero displacement has no directional arrows`,()=>{
      const tree=ConfiguredDisplacementFigure({configuration,values:[3,null],submission:null,position:0});
      expect(nodes(tree,VectorArrow)).toHaveLength(0);expect(tree.props['aria-label']).toContain('Complete both components');
      const html=renderToStaticMarkup(<ConfiguredDisplacementFigure configuration={configuration} values={[0,0]} submission={null} position={1} />);
      expect(html).not.toContain('vector-arrow-line');expect(html.match(/class="vector-arrow-point"/g)).toHaveLength(configuration.pairs.length);
    });
  }
  it('keeps the third target orange at the origin and all targets below the shared blue arrows',()=>{
    const configuration=MULTIPLE_POINTS_DISPLACEMENT;
    const tree=ConfiguredDisplacementFigure({configuration,values:[-2,3],submission:null,position:0});
    const markers=nodes(tree,PointMarker);
    expect(markers.filter(p=>p.label==='O')).toHaveLength(0);
    expect(markers.find(p=>p.label==='B3')).toMatchObject({position:{x:0,y:0},color:'horizontal',radius:14});
    expect(tree.props['aria-label']).toContain('B3 (0, 0), the origin O');
    const html=renderToStaticMarkup(tree);
    expect(html.lastIndexOf('class="discover-destination"')).toBeLessThan(html.indexOf('class="vector-arrow-line"'));
  });
  for(const configuration of [BOTH_COMPONENTS_DISPLACEMENT,REVERSE_DISPLACEMENT,MULTIPLE_POINTS_DISPLACEMENT]) {
    it.each(choices)(`${configuration.id}: all preview arrows animate the same submitted selection (%s, %s)`,(x,y)=>{
      const from={x:0,y:0},to={x,y};
      for(const u of [0,0.25,0.5,0.75,1]){
        const vector=interpolateDisplacementPreview(from,to,u);
        const tree=ConfiguredDisplacementFigure({configuration,values:[x,y],submission:null,position:0,preview:{from,to,vector}});
        const arrows=nodes(tree,VectorArrow),points=nodes(tree,PointMarker);
        expect(arrows).toHaveLength(configuration.pairs.length);
        expect(arrows.every(a=>a.vector===vector&&a.color===undefined)).toBe(true);
        expect(points.filter(p=>p.outlined).map(p=>p.position)).toEqual(configuration.pairs.map(p=>p.start));
        expect(points.filter(p=>p.color==='horizontal').map(p=>p.position)).toEqual(configuration.pairs.map(p=>p.target));
        for(const [i,arrow] of arrows.entries()){
          expect(arrow.start).toEqual(configuration.pairs[i].start);
          const end={x:arrow.start.x+arrow.vector.x,y:arrow.start.y+arrow.vector.y};
          expect(end.x).toBeGreaterThan(-8);expect(end.x).toBeLessThan(8);expect(end.y).toBeGreaterThan(-8);expect(end.y).toBeLessThan(8);
        }
        expect(tree.props['aria-label']).toContain(`Preview only displacement (${x}, ${y})`);
        expect(tree.props['aria-label']).not.toMatch(/correct|incorrect/);
      }
    });
  }
  it.each([
    [{x:3,y:2},{x:-3,y:2}],
    [{x:-3,y:2},{x:-3,y:-2}],
    [{x:-2,y:3},{x:3,y:3}],
    [{x:3,y:-3},{x:-3,y:3}],
    [{x:0.75,y:-0.5},{x:-2,y:3}],
  ])('keeps multi-point labels clear during two-component retargeting: %j → %j',(from,to)=>{
    const configuration=MULTIPLE_POINTS_DISPLACEMENT,coordinates=DISPLACEMENT_ACTIVITY_PLANE.coordinates;
    for(const u of [0,0.25,0.5,0.75,1]){
      const vector=interpolateDisplacementPreview(from,to,u);
      const tree=ConfiguredDisplacementFigure({configuration,values:[to.x,to.y],submission:null,position:0,preview:{from,to,vector}});
      const arrows=nodes(tree,VectorArrow).map(a=>({start:mathToSvg(a.start,coordinates),end:mathToSvg({x:a.start.x+vector.x,y:a.start.y+vector.y},coordinates),strokeWidth:2.5,headLength:12.5,headWidth:12.5}));
      for(const marker of nodes(tree,PointMarker).filter(p=>p.label)){
        const width=marker.label.length===1?20:32;
        const box={left:marker.labelPosition.u-width/2,right:marker.labelPosition.u+width/2,top:marker.labelPosition.v-21,bottom:marker.labelPosition.v+5};
        // Pin a request to the rendered text box. The existing independently
        // tested collision detector checks that box against this frame's arrows.
        const [check]=placePointLabels([{id:marker.label,center:mathToSvg(marker.position,coordinates),radius:marker.radius,width,ascent:21,descent:5}],{bounds:box,arrows});
        expect(check.fallback,`${marker.label}, progress ${u}`).toBe(false);
      }
    }
  });
});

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
  it.each([0.53,0.55,1])('keeps equivalent blue/slate arrows identical at translation phase %s',u=>{
    const scene=componentsConceptScene(u),tree=ComponentsConceptFigure({scene});
    const arrows=nodes(tree,VectorArrow);expect(arrows).toHaveLength(3);
    expect(arrows[0].vector).toEqual({x:-2,y:3});expect(arrows[1].vector).toEqual(arrows[0].vector);expect(arrows[2].vector).toEqual(arrows[0].vector);
    expect(arrows[0].color).toBeUndefined();expect(arrows[1].color).toBe('slate');
    const line=renderToStaticMarkup(<ComponentsConceptFigure scene={scene} />);
    expect(line).toContain('group-b-translated');
  });
  it('compares the exact reverse with magenta dashes and keeps forward identity blue',()=>{
    const scene=componentsConceptScene(0.65),tree=ComponentsConceptFigure({scene});
    const arrows=nodes(tree,VectorArrow);
    expect(arrows).toHaveLength(2);expect(arrows[0].vector).toEqual({x:-2,y:3});expect(arrows[1]).toMatchObject({start:{x:-5,y:4},vector:{x:2,y:-3},color:'magenta'});
    const html=renderToStaticMarkup(<ComponentsConceptFigure scene={scene} />);
    expect(html).toContain('concept-reverse');expect(html).toContain('opposite direction, equal length');expect(html).toContain('concept-reverse-notation');expect(html).toContain('\\overrightarrow{BA}=(2,-3)');
  });
  it('renders fractional endpoints, signed guides and finite adaptive point labels in every phase',()=>{
    for(const u of [0,0.12,0.25,0.35,0.53,0.65,0.71,0.76,0.82,0.93,1]){
      const scene=componentsConceptScene(u),tree=ComponentsConceptFigure({scene});
      const html=renderToStaticMarkup(<ComponentsConceptFigure scene={scene} />);
      expect(html).not.toContain('katex-error');expect(html).not.toContain('NaN');expect(html.match(/class="free-vector-concept-figure/g)).toHaveLength(1);
      for(const p of nodes(tree,PointMarker).filter(p=>p.labelPosition)){
        expect(p.labelPosition.u).toBeGreaterThan(10);expect(p.labelPosition.u).toBeLessThan(446);
        expect(p.labelPosition.v).toBeGreaterThan(18);expect(p.labelPosition.v).toBeLessThan(446);
      }
      if(scene.phase==='fractional'){
        expect(nodes(tree,VectorArrow)[0]).toMatchObject({start:{x:0,y:0},vector:{x:1.5,y:-0.5}});
        expect(html).toContain('1.5');expect(html).toContain('-0.5');expect(html).toContain('>+1.5</text>');expect(html).toContain('>−0.5</text>');
      }
    }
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
    const html=renderToStaticMarkup(<ComponentsConceptFigure scene={componentsConceptScene(0.82)} />);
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

describe('Concise equivalent-displacement figure',()=>{
  it.each([0,0.25,0.5,0.75,1])('renders equal blue arrows and simultaneous point positions at %s',u=>{
    const tree=EquivalentDisplacementFigure({scene:equivalentDisplacementScene(u)}),html=renderToStaticMarkup(tree);
    const arrows=nodes(tree,VectorArrow),moving=nodes(tree,PointMarker).filter(p=>p.outlined);
    expect(arrows).toHaveLength(u===0?0:3);expect(arrows.every(a=>a.color===undefined || a.color==='vector')).toBe(true);
    for(const a of arrows){expect(a.vector.x).toBeCloseTo(-2*u,14);expect(a.vector.y).toBeCloseTo(3*u,14);}
    expect(moving.map(p=>p.position)).toEqual([{x:-3-2*u,y:1+3*u},{x:0-2*u,y:2+3*u},{x:2-2*u,y:-3+3*u}]);
    expect(nodes(tree,PointMarker).filter(p=>p.color==='horizontal').map(p=>p.position)).toEqual([{x:-5,y:4},{x:-2,y:5},{x:0,y:0}]);
    expect(html.match(/<svg/g)).toHaveLength(1);expect(html).toContain('B3 is the origin');
    expect(html).not.toContain('group-b-guides');expect(html).not.toContain('group-b-translated');expect(html).not.toContain('concept-reverse');
    const final=EquivalentDisplacementFigure({scene:equivalentDisplacementScene(1)});
    expect(nodes(tree,PointMarker).filter(p=>p.label).map(p=>p.labelPosition)).toEqual(nodes(final,PointMarker).filter(p=>p.label).map(p=>p.labelPosition));
  });
});
