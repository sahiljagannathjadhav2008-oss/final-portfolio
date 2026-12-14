/** "LET'S *BUILD*" -> [{t:"LET'S ", hl:false},{t:"BUILD", hl:true}] */
export function parseMarks(str) {
  const out = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push({ t: str.slice(last, m.index), hl: false });
    out.push({ t: m[1], hl: true });
    last = re.lastIndex;
  }
  if (last < str.length) out.push({ t: str.slice(last), hl: false });
  return out;
}
export const stripMarks = (s) => s.replace(/\*/g, '');
