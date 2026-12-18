import { useEffect, useId, useMemo, useRef, useState } from "react";
import katex from "katex";
import { ExploreChoiceTile } from "../../learning/ExploreInputs";
import {
  SYNTHETIC_TOKENS, EMBEDDING_DIMENSIONS, syntheticToken, syntheticEmbedding,
  componentSign, componentOpacity, formatComponent, inspectComponent, embeddingHeatmapLayout,
  type EmbeddingDimension, type SyntheticTokenId,
} from "../../../lib/math/syntheticEmbeddings";
import "./VectorTransformerWorkspace.css";
import "./VectorMathWorkspace.css";

function ScientificEquation({ source }: { source: string }) {
  const html = katex.renderToString(source, { displayMode: true, output: "htmlAndMathml", throwOnError: true, strict: "ignore",
    trust: context => context.command === "\\htmlClass" && "class" in context && context.class === "transformer-vector",
  });
  return <div className="math-equation" dangerouslySetInnerHTML={{ __html: html }} />;
}
function valueTex(value: number, selected = false) {
  const text = formatComponent(value).replace("−", "-");
  return selected ? String.raw`\underline{${text}}` : text;
}

export function EmbeddingLookup({ tokenId, componentIndex }: { tokenId: SyntheticTokenId; componentIndex: number }) {
  const token = syntheticToken(tokenId), values = syntheticEmbedding(tokenId, 6);
  return <>
    <div className="transformer-table-scroll" tabIndex={0} role="region" aria-label="Synthetic embedding table; scroll horizontally if needed">
      <table className="transformer-lookup">
        <caption className="sr-only">Three shown vocabulary entries, six components each. IDs are lookup keys, not row positions.</caption>
        <thead><tr><th scope="col">ID</th><th scope="col">Token</th>{values.map((_, i) => <th key={i} scope="col">e<sub>{i + 1}</sub></th>)}</tr></thead>
        <tbody>{SYNTHETIC_TOKENS.map(entry => <tr key={entry.id} data-selected={entry.id === tokenId}>
          <td>{entry.id}</td><th scope="row">{entry.token}<span className="sr-only">{entry.id === tokenId ? ", selected" : ""}</span></th>
          {entry.values.map((value, i) => <td key={i} className={entry.id === tokenId && i === componentIndex ? "transformer-inspected" : undefined}>{formatComponent(value)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <ScientificEquation source={String.raw`\text{${token.token}}\;\longrightarrow\;\mathrm{ID}\;${token.id}\;\longrightarrow\;\htmlClass{transformer-vector}{\mathbf{e}_{${token.id}}=\begin{pmatrix}${values.map((v, i) => valueTex(v, i === componentIndex)).join("\\\\")}\end{pmatrix}}`} />
  </>;
}

export function SignedEmbeddingBars({ tokenId, index, onInspect }: { tokenId: SyntheticTokenId; index: number; onInspect: (index: number) => void }) {
  const token = syntheticToken(tokenId), values = syntheticEmbedding(tokenId, 6);
  return <svg className="transformer-bars" viewBox="0 0 360 224" role="img" aria-label={`Six components of ${token.token}: ${values.map(formatComponent).join(", ")}. Use the component buttons below to inspect a value.`}>
    <line className="transformer-bar-axis" x1={6} x2={354} y1={100} y2={100} />
    {values.map((value, i) => {
      const x = 14 + i * 58, height = Math.abs(value) * 70;
      return <g key={i} className={`transformer-${componentSign(value)} transformer-bar`} onClick={() => onInspect(i)}>
        <title>{`Component ${i + 1}: ${formatComponent(value)}, ${componentSign(value)}`}</title>
        <rect className="transformer-bar-hit" x={x - 5} y={12} width={44} height={180} />
        <rect className={value === 0 ? "transformer-bar-zero" : "transformer-bar-value"} x={x} y={value > 0 ? 100 - height : value === 0 ? 98 : 100} width={34} height={value === 0 ? 4 : height} />
        {index === i && <rect className="transformer-bar-selection" x={x - 3} y={value > 0 ? 97 - height : 95} width={40} height={Math.max(height + 6, 10)} />}
        <text x={x + 17} y={value >= 0 ? 90 - height : 118 + height} textAnchor="middle">{formatComponent(value)}</text>
        <text className="transformer-coordinate-label" x={x + 17} y={215} textAnchor="middle">e<tspan baselineShift="sub" fontSize={10}>{i + 1}</tspan></text>
      </g>;
    })}
  </svg>;
}

export function EmbeddingHeatmap({ tokenId, dimension, index, onInspect }: { tokenId: SyntheticTokenId; dimension: EmbeddingDimension; index: number; onInspect: (index: number) => void }) {
  const token = syntheticToken(tokenId);
  const values = useMemo(() => syntheticEmbedding(tokenId, dimension), [tokenId, dimension]);
  const { columns, rows: rowCount } = embeddingHeatmapLayout(dimension);
  const width = 360 / columns, height = dimension === 6 ? 28 : dimension === 32 ? 16 : 8;
  return <div className="transformer-heatmap">
    <svg viewBox={`0 0 360 ${rowCount * height}`} role="img" aria-label={`${token.token}: ${dimension} components arranged left to right, then top to bottom. Exact values are available through the component controls.`}>
      {values.map((value, i) => <rect key={i} data-component-index={i} className={`transformer-cell transformer-${componentSign(value)}`} x={(i % columns) * width + 0.5} y={Math.floor(i / columns) * height + 0.5} width={width - 1} height={height - 1}
        fillOpacity={componentOpacity(value)} onClick={() => onInspect(i)}><title>{`${token.token}, component ${i + 1}: ${formatComponent(value)}`}</title></rect>)}
      <rect className="transformer-cell-selection" x={(index % columns) * width + 1} y={Math.floor(index / columns) * height + 1} width={width - 2} height={height - 2} />
    </svg>
  </div>;
}

function MagnitudeLegend() {
  return <div className="transformer-legend" aria-label="Magnitude legend: violet positive, slate negative, outlined zero. Darker means larger absolute value.">
    <p>Darker means further from zero.</p>
    <div>{[-1, -0.5, -0.1, 0, 0.1, 0.5, 1].map(value => <span key={value}>
      <span className={`transformer-swatch transformer-${componentSign(value)}`} style={{ backgroundColor: value === 0 ? undefined : "currentColor", opacity: value === 0 ? 1 : componentOpacity(value) }} />
      <span>{formatComponent(value)}</span>
    </span>)}</div>
    <p>Violet: positive · Slate: negative · Outlined: zero</p>
  </div>;
}

export function IndexedComponentControl({ dimension, index, onInspect }: { dimension: EmbeddingDimension; index: number; onInspect: (index: number) => void }) {
  const [draft, setDraft] = useState(String(index + 1));
  const id = `embedding-index-${useId().replace(/:/g, "")}`;
  useEffect(() => { setDraft(String(index + 1)); }, [index, dimension]);
  const n = draft.trim() === "" ? NaN : Number(draft);
  const valid = Number.isInteger(n) && n >= 1 && n <= dimension;
  return <div className="transformer-index-control">
    <label htmlFor={id}>Inspect component (1–{dimension})</label>
    <div className="math-figure-actions">
      <button type="button" disabled={index === 0} onClick={() => onInspect(index - 1)} aria-label="Previous heatmap component">Previous</button>
      <input id={id} type="number" min={1} max={dimension} step={1} value={draft} aria-invalid={!valid || undefined} aria-describedby={`${id}-hint`}
        onChange={event => {
          const text = event.currentTarget.value; setDraft(text);
          const next = text.trim() === "" ? NaN : Number(text);
          if (Number.isInteger(next) && next >= 1 && next <= dimension) onInspect(next - 1);
        }} onBlur={() => { if (!valid) setDraft(String(index + 1)); }} />
      <button type="button" disabled={index === dimension - 1} onClick={() => onInspect(index + 1)} aria-label="Next heatmap component">Next</button>
    </div>
    <p id={`${id}-hint`}>{valid ? "Enter an index or use Previous and Next." : `Enter a whole number from 1 to ${dimension}. The last valid component remains selected.`}</p>
  </div>;
}

/** Scientific reference only. The dialog keeps this mounted across Close/Back;
 * one token selection controls every view. No timers, inference or progress state. */
export default function VectorTransformerWorkspace() {
  const [selection, setSelection] = useState({ tokenId: 12 as SyntheticTokenId, dimension: 6 as EmbeddingDimension, component: 0, higherComponent: 0 });
  const root = useRef<HTMLElement | null>(null);
  const { tokenId, dimension, component, higherComponent } = selection;
  const token = syntheticToken(tokenId), values = syntheticEmbedding(tokenId, 6);
  const heatIndex = dimension === 6 ? component : higherComponent;
  const inspected = inspectComponent(values, component);
  const heatInspected = inspectComponent(syntheticEmbedding(tokenId, dimension), heatIndex);
  function active() {
    const node = root.current, dialog = node?.closest("dialog");
    return !!node?.isConnected && !node.ownerDocument.hidden && !node.closest("[hidden], [inert]") && (!dialog || dialog.open);
  }
  function selectToken(id: SyntheticTokenId) { if (active()) { syntheticToken(id); setSelection(s => ({ ...s, tokenId: id })); } }
  function selectComponent(index: number) {
    if (!active()) return;
    inspectComponent(values, index); setSelection(s => ({ ...s, component: index }));
  }
  function selectHeatmap(index: number) {
    if (!active()) return;
    inspectComponent(syntheticEmbedding(tokenId, dimension), index);
    setSelection(s => ({ ...s, ...(dimension === 6 ? { component: index } : { higherComponent: index }) }));
  }
  return <article ref={root} className="vector-math-textbook vector-transformer-textbook" aria-label="What Is a Vector? Transformer reference">
    <header className="math-book-introduction"><h3>What Is a Vector?</h3></header>
    <section aria-labelledby="transformer-lookup-title">
      <h3 id="transformer-lookup-title">Vectors can represent information.</h3>
      <p>In Explore, vectors described displacement. In a Transformer, a <strong>token embedding</strong> represents a token using ordered real components.</p>
      <p className="math-live-result">Synthetic teaching data throughout. These values are not measurements from a trained model.</p>
      <div className="math-interactive-figure"><figure>
        <div className="transformer-token-picker" role="group" aria-label="Shared token selection">{SYNTHETIC_TOKENS.map(entry => <ExploreChoiceTile key={entry.id} selected={entry.id === tokenId} onClick={() => selectToken(entry.id)}>{entry.token}</ExploreChoiceTile>)}</div>
        <EmbeddingLookup tokenId={tokenId} componentIndex={component} />
        <figcaption>Choose a token. Its ID selects the vector you will follow through this page.</figcaption>
      </figure></div>
      <details className="math-depth"><summary>The Science</summary><p>A tokenizer maps text to token IDs. An ID is a lookup key; it does not determine the component values. Standard embedding tables are learned during training. Later contextual representations also depend on surrounding tokens.</p></details>
    </section>
    <section aria-labelledby="transformer-components-title">
      <h3 id="transformer-components-title">Reading the components.</h3>
      <p>The same six numbers, in the same order. Each bar shows one signed component.</p>
      <div className="math-interactive-figure"><figure>
        <SignedEmbeddingBars tokenId={tokenId} index={component} onInspect={selectComponent} />
        <div className="transformer-component-picker" role="group" aria-label="Six-dimensional component selection">{values.map((_, i) => <ExploreChoiceTile key={i} selected={component === i} aria-label={`Inspect embedding component ${i + 1}`} onClick={() => selectComponent(i)}>e<sub>{i + 1}</sub></ExploreChoiceTile>)}</div>
        <output className="transformer-inspection" aria-live="polite">{token.token}: <span className="transformer-vector">e{component + 1} = {inspected.text}</span> ({inspected.sign})</output>
        <figcaption>Select a bar or component button. The matching entry is underlined in the vector above.</figcaption>
      </figure></div>
      <p>Positive, negative and zero are numerical values. A component's sign or index alone does not establish its meaning in a model.</p>
    </section>
    <section aria-labelledby="transformer-dimensions-title">
      <h3 id="transformer-dimensions-title">More components. The same idea.</h3>
      <p>A heatmap shows one component per cell, read left to right, then top to bottom.</p>
      <div className="math-interactive-figure"><figure>
        <div className="transformer-dimensions" role="group" aria-label="Illustrative vector dimension">{EMBEDDING_DIMENSIONS.map(d => <ExploreChoiceTile key={d} selected={dimension === d} onClick={() => {
          if (active()) setSelection(s => ({ ...s, dimension: d, higherComponent: s.higherComponent < d ? s.higherComponent : 0 }));
        }}>{d}</ExploreChoiceTile>)}</div>
        <EmbeddingHeatmap tokenId={tokenId} dimension={dimension} index={heatIndex} onInspect={selectHeatmap} />
        <ScientificEquation source={String.raw`\htmlClass{transformer-vector}{\mathbf{e}_{${token.id}}}\in\mathbb{R}^{${dimension}}`} />
        <MagnitudeLegend />
        {dimension !== 6 && <IndexedComponentControl dimension={dimension} index={heatIndex} onInspect={selectHeatmap} />}
        <output className="transformer-inspection" aria-live="polite">{token.token} · {dimension} components · <span className="transformer-vector">e{heatIndex + 1} = {heatInspected.text}</span> ({heatInspected.sign})</output>
        <figcaption>{dimension === 6 ? "The same six-component vector. Use the component buttons above to inspect each cell." : "A different synthetic vector, not an expansion of the six-component embedding. Use the index field to inspect any cell."}</figcaption>
      </figure></div>
      <p>The vector still has ordered real components. Higher-dimensional vectors retain geometric meaning; this grid is a numerical display, not a geometric projection.</p>
      <details className="math-depth"><summary>The Maths</summary><p>The dimension is the number of components. In the same real coordinate space, equal vectors have matching components in the same order. At six dimensions, notation, bars and cells display the same vector.</p></details>
    </section>
    <details className="math-depth"><summary>About the Data</summary>
      <p>Cat, dog and tree have fixed six-component teaching vectors. Each larger example is generated independently and deterministically in tenths from −1 to +1. Model dimensions depend on the architecture; changing dimensions here selects another example.</p>
      <p>Scientific background: <a href="https://arxiv.org/html/1706.03762v7#S3.SS4">Attention Is All You Need, §3.4</a>. Our examples are independent of that paper's data.</p>
    </details>
  </article>;
}
