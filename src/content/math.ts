// Small helpers for writing equations as MathML, which browsers draw without a library.

/** A variable, such as r. */
export const id = (name: string) => `<mi>${name}</mi>`;

/** A number. */
export const num = (value: string | number) => `<mn>${value}</mn>`;

/** An operator or bracket. Brackets keep their normal height. */
export const op = (symbol: string) => `<mo stretchy="false">${symbol}</mo>`;

/** A minus sign in front of a value, without the space of a subtraction. */
export const minus = `<mo form="prefix" lspace="0" rspace="0">−</mo>`;

/** A pair of square brackets that grows to fit what is inside. */
export const brackets = (...parts: string[]) =>
  row(`<mo stretchy="true" form="prefix">[</mo>`, ...parts, `<mo stretchy="true" form="postfix">]</mo>`);

/** Several parts treated as one. */
export const row = (...parts: string[]) => `<mrow>${parts.join("")}</mrow>`;

/** A part with a small label below it, such as r with a j. */
export const sub = (base: string, below: string) => `<msub>${base}${below}</msub>`;

/** A fraction. */
export const frac = (top: string, bottom: string) => `<mfrac>${top}${bottom}</mfrac>`;

/** An estimate, drawn with a hat. */
export const hat = (base: string) => `<mover accent="true">${base}<mo stretchy="false">^</mo></mover>`;

/** A sum with its limits. */
export const sum = (from: string, to: string) => `<munderover><mo>∑</mo>${from}${to}</munderover>`;

/** A 95% limit of the chi-squared distribution. */
export const chiSquared = (level: string, value: string) =>
  row(`<msubsup>${id("χ")}${num(level)}${num(2)}</msubsup>`, op("("), value, op(")"));

/** A finished equation. */
export const math = (...parts: string[]) => `<math display="block">${row(...parts)}</math>`;

/** One labeled equation in a list. */
export const step = (label: string, equation: string) => `<div><dt>${label}</dt><dd>${equation}</dd></div>`;
