import katex from 'katex';
import 'katex/dist/katex-swap.min.css';

// LaTeX rendered to HTML (plus MathML for screen readers) on the server at build time, so no KaTeX JavaScript reaches
// the browser. Server-only: client components get these as already-rendered props. A typo in the LaTeX fails the build.

// shorthands used across the post: \vO is the vector O, and so on. \ca \cb \cc colour the quadratic's a, b and c the
// same way everywhere.
const MACROS = {
  '\\vO': '\\mathbf{O}',
  '\\vd': '\\mathbf{d}',
  '\\vn': '\\mathbf{n}',
  '\\vh': '\\mathbf{h}',
  '\\vL': '\\mathbf{L}',
  '\\vP': '\\mathbf{P}',
  '\\vC': '\\mathbf{C}',
  '\\ca': '\\htmlClass{tx-a}{#1}',
  '\\cb': '\\htmlClass{tx-b}{#1}',
  '\\cc': '\\htmlClass{tx-c}{#1}'
};

function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: true,
    output: 'htmlAndMathml',
    macros: { ...MACROS }, // a copy: KaTeX writes into the object it is given
    trust: (ctx) => ctx.command === '\\htmlClass', // our own source; only the colouring command is allowed
    strict: (code: string) => (code === 'htmlExtension' ? 'ignore' : 'error')
  });
}

// inline maths
export function Tex({ children }: { children: string }) {
  return <span className="tx" dangerouslySetInnerHTML={{ __html: render(children, false) }} />;
}

// a displayed equation; `where` names the code it comes from
export function Eq({ children, where }: { children: string; where?: string }) {
  return (
    <div className="rt-math">
      {where && <span className="rt-where">{where}</span>}
      <div dangerouslySetInnerHTML={{ __html: render(children, true) }} />
    </div>
  );
}
