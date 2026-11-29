import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ProgressiveHints from './ProgressiveHints';
vi.mock('react',async(importOriginal)=>{const actual=await importOriginal<typeof import('react')>();return {...actual,useState:vi.fn(actual.useState)};});
afterEach(()=>vi.mocked(useState).mockReset());
describe('On-demand progressive hints',()=>{
  it('begins with no hint text revealed',()=>{
    const html=renderToStaticMarkup(<ProgressiveHints hints={['Look at the endpoints.','Compare their coordinate differences.']} />);
    expect(html).toContain('>Show hint</button>');expect(html).not.toContain('Look at the endpoints.');expect(html).not.toContain('Compare their coordinate differences.');
    expect(html).toContain('aria-expanded="false"');
  });
  it('shows one hint at a time, advances on request, and can hide them without penalties',()=>{
    let index=-1;
    function tree(){vi.mocked(useState).mockReturnValueOnce([index,(update:(before:number)=>number)=>{index=update(index)}] as never);return ProgressiveHints({hints:['First guidance.','More specific guidance.']});}
    let view=tree();view.props.children[0].props.onClick();
    let html=renderToStaticMarkup(tree());expect(html).toContain('First guidance.');expect(html).not.toContain('More specific guidance.');expect(html).toContain('Show next hint');
    view=tree();view.props.children[0].props.onClick();html=renderToStaticMarkup(tree());
    expect(html).not.toContain('First guidance.');expect(html).toContain('More specific guidance.');expect(html).toContain('Hide hint');
    view=tree();view.props.children[0].props.onClick();expect(index).toBe(-1);
  });
  it('rejects missing authored guidance',()=>{
    expect(()=>renderToStaticMarkup(<ProgressiveHints hints={[]} />)).toThrow(Error);
    expect(()=>renderToStaticMarkup(<ProgressiveHints hints={['']} />)).toThrow(Error);
  });
});
