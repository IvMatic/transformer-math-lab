import katex from "katex";
import { EquivalentMathFigure, PositionMathFigure } from "./VectorMathFigures";
import "./VectorMathWorkspace.css";

/** Authored, trusted mathematics only; never accepts learner-authored TeX. */
function Equation({ tex }: { tex: string }) {
  return <div className="math-equation" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, output: "htmlAndMathml", throwOnError: true }) }} />;
}
function Symbol({ tex }: { tex: string }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { output: "htmlAndMathml", throwOnError: true }) }} />;
}

/** One authored textbook, not an activity sequence. Essential reasoning is
 * server-rendered; the two shared Explore figures supply optional investigation. */
export default function VectorMathWorkspace() {
  return <article className="vector-math-textbook" aria-label="What Is a Vector? Mathematical reference">
    <header className="math-book-introduction"><h3>What Is a Vector?</h3></header>

    <section aria-labelledby="vector-math-positions">
      <h3 id="vector-math-positions">A vector describes a displacement.</h3>
      <p>A point describes a position. A <strong>displacement vector</strong> describes the change between positions.</p>
      <PositionMathFigure />
      <p>Components give <span className="math-horizontal-text">horizontal</span> then <span className="math-vertical-text">vertical</span> change. Positive means right/up; negative means left/down; zero means no change.</p>
      <p>From initial A to final B, use <strong>finish minus start</strong>:</p>
      <Equation tex={String.raw`\overrightarrow{AB}=(x_B-x_A,\;y_B-y_A).`} />
      <p>Our axes are perpendicular, with equal units. The arrow shows endpoint direction and distance; guides show coordinate differences, not a travelled path.</p>
      <details className="math-depth"><summary>Why finish minus start?</summary>
        <p>Final coordinate = initial coordinate + change:</p>
        <Equation tex={String.raw`\begin{aligned}x_B=x_A+\Delta x&\quad\Longrightarrow\quad\Delta x=x_B-x_A,\\y_B=y_A+\Delta y&\quad\Longrightarrow\quad\Delta y=y_B-y_A.\end{aligned}`} />
      </details>
      <p><strong>Reversal.</strong> Swap A and B: both signs reverse. A nonzero vector keeps its length and reverses direction:</p>
      <div className="math-reverse-text"><Equation tex={String.raw`\overrightarrow{BA}=(x_A-x_B,\;y_A-y_B)=-\overrightarrow{AB}.`} /></div>
      <p>When A and B coincide, the displacement is the <strong>zero vector</strong>:</p>
      <Equation tex={String.raw`\mathbf{0}=(0,0).`} />
      <p>It has zero length and no unique direction. It can be represented at any position, not just the origin. One zero component alone does not make a vector zero.</p>
    </section>

    <section aria-labelledby="vector-math-equality">
      <h3 id="vector-math-equality">Two numbers. One vector.</h3>
      <p>Three different starting positions. Identical displacement components.</p>
      <EquivalentMathFigure />
      <p>Pair and column use the same component order. Equal components represent the <strong>same free vector</strong>, independently of starting position.</p>
      <p>Vector equality means the same dimension and matching components, in the same coordinate system:</p>
      <Equation tex={String.raw`\begin{pmatrix}a\\b\end{pmatrix}=\begin{pmatrix}c\\d\end{pmatrix}\quad\Longleftrightarrow\quad a=c\;\text{and}\;b=d.`} />
      <details className="math-depth"><summary>Why does the starting position not matter?</summary>
        <p>Translate both endpoints by real amounts s horizontally and t vertically:</p>
        <Equation tex={String.raw`\begin{aligned}(x_B+s)-(x_A+s)&=x_B-x_A,\\(y_B+t)-(y_A+t)&=y_B-y_A.\end{aligned}`} />
        <p>The shifts cancel; the displacement is unchanged.</p>
      </details>
    </section>

    <section aria-labelledby="vector-math-general">
      <h3 id="vector-math-general">Beyond the plane</h3>
      <p>A coordinate vector is an ordered collection of scalars called <strong>components</strong>.</p>
      <p>In real coordinate spaces, these components are real numbers:</p>
      <Equation tex={String.raw`\mathbf{v}=\begin{pmatrix}v_1\\\vdots\\v_n\end{pmatrix}\in\mathbb{R}^n`} />
      <p>The number of components determines the dimension (<Symbol tex="n" />).</p>
      <p>Vectors can also have complex components, forming the space <Symbol tex={String.raw`\mathbb{C}^n`} />. In this course, we primarily work with real vectors.</p>
      <p>Displacement is one interpretation of a vector. In Transformers, vectors also represent tokens and other model states.</p>
    </section>
  </article>;
}
