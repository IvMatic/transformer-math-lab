import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Read the actual shared tokens. The conversion below is test-only: no new
// runtime color engine, theme system or dependency is added to the application.
const css = readFileSync(new URL("./global.css", import.meta.url), "utf8");
const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)![1];
const tokens = new Map([...root.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
type Lch = readonly [number, number, number];
function lch(name: string): Lch {
  const value = tokens.get(name);
  if (!value) throw new Error(`Missing color ${name}`);
  const alias = value.match(/^var\((--[\w-]+)\)$/);
  if (alias) return lch(alias[1]);
  const match = value.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/);
  if (!match) throw new Error(`Expected OKLCH ${name}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}
/** OKLCH → linear sRGB; clamp out-of-gamut channels for this explicitly
 * documented analytical estimate, not a claim about a browser's gamut mapping. */
function luminance([L,C,h]: Lch): number {
  const a=C*Math.cos(h*Math.PI/180), b=C*Math.sin(h*Math.PI/180);
  const l=(L+0.3963377774*a+0.2158037573*b)**3;
  const m=(L-0.1055613458*a-0.0638541728*b)**3;
  const s=(L-0.0894841775*a-1.291485548*b)**3;
  const rgb=[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s];
  return rgb.reduce((sum,c,i)=>sum+[0.2126,0.7152,0.0722][i]*Math.max(0,Math.min(1,c)),0);
}
function contrast(a: Lch,b: Lch) {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
const approved = [
  ["--math-vector",[0.55,0.21,262]], ["--math-horizontal",[0.55,0.19,55]],
  ["--math-teal",[0.52,0.10,190]], ["--math-violet",[0.52,0.19,300]],
  ["--math-magenta",[0.55,0.21,340]], ["--math-slate",[0.50,0.03,257]],
] as const;

describe("Mathematical Visualization Palette v1.0",()=>{
  it("reuses existing learner/target definitions without duplicating their color literals",()=>{
    expect(tokens.get('--math-vector')).toBe('var(--color-learner)');
    expect(tokens.get('--math-horizontal')).toBe('var(--color-target)');
    expect(css.match(/oklch\(0\.55 0\.21 262\)/g)).toHaveLength(1);
    expect(css.match(/oklch\(0\.55 0\.19 55\)/g)).toHaveLength(1);
  });
  it.each(approved)("preserves the approved %s values and checks normal text/graphical contrast",(name,expected)=>{
    const color=lch(name);expect(color).toEqual(expected);
    expect(contrast(color,lch('--color-background'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color,lch('--color-surface'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color,lch('--color-border'))).toBeGreaterThanOrEqual(3);
  });
  it("calibrates the test-only luminance calculation against neutral black/white",()=>{
    expect(contrast([0,0,0],[1,0,0])).toBeCloseTo(21,5);
  });
});
