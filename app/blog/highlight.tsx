import type { ReactNode } from 'react';

// A small Python highlighter for blog code blocks. It runs on the server at build time, so no JavaScript reaches
// the browser; the colours are the .hl rules in app/styles/blog/post.css. It knows comments, strings (with f-string
// fields), numbers, keywords, built-ins, function and class names: enough to make code easy to scan, not a parser.

const KEYWORDS = new Set(
  'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
    ' '
  )
);
const CONSTANTS = new Set(['True', 'False', 'None']);
const BUILTINS = new Set(
  'print range len super int float str list dict tuple set isinstance enumerate zip abs min max sum type round sorted'.split(
    ' '
  )
);

// one alternative per token kind, tried at each position in turn
const TOKEN =
  /(#[^\n]*)|([rRbBfF]{0,2}(?:'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"))|([A-Za-z_]\w*)|(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?(?![\w])|\.\d+)|(\s+|.)/gy;

type Kind = 'c' | 's' | 'k' | 'n' | 'b' | 'f' | 't' | 'v' | 'p';

export function highlightPython(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let plain = '';
  const push = (kind: Kind, text: string) => {
    if (plain) out.push(plain);
    plain = '';
    out.push(
      <span key={out.length} className={`hl-${kind}`}>
        {text}
      </span>
    );
  };

  let prevWord = ''; // the last keyword or name, to spot the name after `def` and `class`
  let prevChar = ''; // the last non-space character, to spot attributes after a dot
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN.exec(code))) {
    const [tok, comment, string, word, number] = m;
    if (comment) push('c', comment);
    else if (string) {
      const prefix = string.match(/^[rRbBfF]*/)![0];
      if (/f/i.test(prefix)) {
        // f-string: the {fields} are code, the rest is string
        let last = 0;
        for (const f of string.matchAll(/\{[^{}]*\}/g)) {
          if (f.index > last) push('s', string.slice(last, f.index));
          push('p', f[0]);
          last = f.index + f[0].length;
        }
        if (last < string.length) push('s', string.slice(last));
      } else push('s', string);
    } else if (word) {
      const after = code.slice(TOKEN.lastIndex).match(/^\s*(.)/)?.[1];
      if (prevWord === 'def') push('f', word);
      else if (prevWord === 'class') push('t', word);
      else if (KEYWORDS.has(word)) push('k', word);
      else if (CONSTANTS.has(word)) push('n', word);
      else if (word === 'self') push('v', word);
      else if (prevChar !== '.' && BUILTINS.has(word)) push('b', word);
      else if (/^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(word))
        push('t', word); // classes: Linear, MSELoss, Adam (not D_in or W)
      else if (after === '(') push('f', word);
      else plain += word;
      prevWord = word;
    } else if (number) push('n', number);
    else plain += tok;
    if (tok.trim()) prevChar = tok[tok.length - 1];
  }
  if (plain) out.push(plain);
  return out;
}

// The same idea for C++ and CUDA C++: comments, strings, #include lines, numbers (1.3f, 1 << 28), keywords, types
// (the built-in ones, anything ending in _t, and Capitalized names), function names before ( or <<<, and CUDA's own
// words (__global__, threadIdx, __syncthreads) in their own colour.

const CPP_KEYWORDS = new Set(
  'auto break case class const constexpr continue default delete do else enum extern for if inline namespace new operator private public return sizeof static static_cast reinterpret_cast struct switch template typename using while'.split(
    ' '
  )
);
const CPP_CONSTANTS = new Set(['true', 'false', 'nullptr']);
const CPP_TYPES = new Set('void bool char int float double long short unsigned signed size_t'.split(' '));
const CUDA_WORDS = new Set(
  '__global__ __device__ __host__ __shared__ __syncthreads threadIdx blockIdx blockDim gridDim'.split(' ')
);

const CPP_TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\.|[^"\\n])*"|'(?:\.|[^'\\n])*')|(#\s*[a-z]+)|([A-Za-z_]\w*)|(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?[fFuUlL]*(?![\w])|\.\d+[fF]?)|(\s+|.)/gy;

export function highlightCpp(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let plain = '';
  const push = (kind: Kind, text: string) => {
    if (plain) out.push(plain);
    plain = '';
    out.push(
      <span key={out.length} className={`hl-${kind}`}>
        {text}
      </span>
    );
  };

  CPP_TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CPP_TOKEN.exec(code))) {
    const [tok, comment, string, directive, word, number] = m;
    if (comment) push('c', comment);
    else if (string) push('s', string);
    else if (directive) {
      push('k', directive);
      // the <header> of an #include reads as a string
      const header = code.slice(CPP_TOKEN.lastIndex).match(/^(\s*)(<[^>\n]*>)/);
      if (header) {
        plain += header[1];
        push('s', header[2]);
        CPP_TOKEN.lastIndex += header[0].length;
      }
    } else if (word) {
      const after = code.slice(CPP_TOKEN.lastIndex).match(/^\s*(<<<|.)/)?.[1];
      if (CUDA_WORDS.has(word)) push('b', word);
      else if (CPP_KEYWORDS.has(word)) push('k', word);
      else if (CPP_CONSTANTS.has(word)) push('n', word);
      else if (CPP_TYPES.has(word) || /_t$/.test(word)) push('t', word);
      else if (after === '(' || after === '<<<') push('f', word);
      else if (/^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(word)) push('t', word);
      else plain += word;
    } else if (number) push('n', number);
    else plain += tok;
  }
  if (plain) out.push(plain);
  return out;
}
