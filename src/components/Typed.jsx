import { parseMarks, stripMarks } from '../utils/parseMarks.js';

/* Each character is its own span so the Typography agent can type it in.
   Accessible text is provided once in a visually-hidden span. */
function Words({ text }) {
  const out = [];
  parseMarks(text).forEach((part, pi) => {
    part.t.split(/(\s+)/).forEach((w, wi) => {
      if (!w) return;
      if (/^\s+$/.test(w)) {
        out.push(' ');
        return;
      }
      out.push(
        <span className={'w' + (part.hl ? ' hl' : '')} key={`${pi}-${wi}`}>
          {Array.from(w).map((c, i) => (
            <span className="ch" key={i}>
              {c}
            </span>
          ))}
        </span>,
      );
    });
  });
  return out;
}

/** Multi-line display headline. lines: string[] with *accent* marks. */
export function Headline({ lines, as: Tag = 'h2', className = '', ...rest }) {
  const arr = Array.isArray(lines) ? lines : [lines];
  return (
    <Tag className={`typed ${className}`} {...rest}>
      <span className="sr-only">{arr.map(stripMarks).join(' ')}</span>
      {arr.map((l, i) => (
        <span className="tl" aria-hidden="true" key={i}>
          <Words text={l} />
        </span>
      ))}
    </Tag>
  );
}

/** Inline typed text (labels, paragraphs). */
export function TypedText({ text, as: Tag = 'span', className = '', ...rest }) {
  return (
    <Tag className={`typed ${className}`} {...rest}>
      <span className="sr-only">{stripMarks(text)}</span>
      <span aria-hidden="true">
        <Words text={text} />
      </span>
    </Tag>
  );
}
