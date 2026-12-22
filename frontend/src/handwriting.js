import { measureCursive } from './cursiveFont.js'

// Each glyph contains its advance width and an SVG path.
// The paths use a 20-unit writing grid with a baseline near y = 16.
const glyphs = {
  a: [11, 'M9 9 Q6 6 3 10 Q0 15 3 16 Q6 17 9 10 L8 16 Q9 17 11 15'],
  b: [11, 'M3 2 Q4 7 2 16 M3 12 Q7 6 9 9 Q12 13 7 16 Q4 18 2 15'],
  c: [10, 'M9 9 Q6 6 3 10 Q0 14 3 16 Q5 18 9 14'],
  d: [12, 'M9 9 Q6 7 3 10 Q0 15 3 16 Q6 18 9 11 M11 2 Q10 8 8 16 Q9 17 11 15'],
  e: [10, 'M2 12 Q9 13 9 9 Q8 6 5 9 Q1 12 2 15 Q4 19 10 14'],
  f: [8, 'M8 3 Q6 0 4 5 Q3 10 2 19 M0 9 L8 8'],
  g: [11, 'M9 9 Q6 7 3 10 Q0 15 3 16 Q6 17 9 10 L7 19 Q5 24 1 20'],
  h: [11, 'M4 2 Q3 9 1 16 M2 14 Q6 7 9 9 Q11 10 8 16 Q9 17 11 15'],
  i: [5, 'M3 9 L2 15 Q2 17 5 15 M4 5 L4.4 5.4'],
  j: [6, 'M4 9 L2 19 Q1 22 -2 20 M5 5 L5.4 5.4'],
  k: [11, 'M4 2 L1 16 M10 8 Q7 11 3 12 M4 12 Q6 17 10 16'],
  l: [5, 'M4 2 Q3 10 2 15 Q2 17 5 15'],
  m: [17, 'M2 9 L1 16 Q5 7 8 9 Q10 10 7 16 Q12 7 15 9 Q17 10 14 16 L17 15'],
  n: [11, 'M3 9 L1 16 Q6 7 9 9 Q11 11 8 16 Q9 17 11 15'],
  o: [11, 'M8 8 Q4 7 2 12 Q0 17 5 17 Q9 16 10 11 Q10 8 7 8'],
  p: [11, 'M4 9 L1 22 M3 13 Q7 7 9 9 Q12 12 8 15 Q5 18 3 15'],
  q: [11, 'M9 9 Q6 7 3 10 Q0 15 3 16 Q6 18 9 10 L7 22'],
  r: [8, 'M3 9 L1 16 Q5 8 8 9'],
  s: [9, 'M9 9 Q6 6 3 9 Q1 11 6 13 Q10 16 5 17 Q2 17 1 15'],
  t: [8, 'M5 4 L3 14 Q2 18 7 15 M1 9 L8 8'],
  u: [11, 'M3 9 Q0 17 4 17 Q7 17 9 9 L8 15 Q8 17 11 15'],
  v: [10, 'M2 9 Q2 13 4 17 Q8 13 10 8'],
  w: [16, 'M2 9 Q1 14 3 17 Q6 15 8 10 Q8 15 10 17 Q14 14 16 8'],
  x: [10, 'M2 9 Q6 13 9 17 M10 8 L1 17'],
  y: [10, 'M2 9 Q1 16 4 16 Q7 16 9 9 Q8 17 5 21 Q3 23 1 20'],
  z: [10, 'M2 9 L10 8 Q7 12 1 16 L9 16'],
  A: [14, 'M1 17 Q5 7 9 2 Q11 7 13 17 M4 12 L12 11'],
  B: [13, 'M3 17 L5 2 Q14 0 12 6 Q11 9 5 9 Q15 8 12 14 Q10 18 3 17'],
  C: [14, 'M14 4 Q10 0 6 4 Q1 8 2 14 Q5 20 12 15'],
  D: [14, 'M3 17 L5 2 Q15 2 14 9 Q13 17 3 17'],
  E: [12, 'M13 2 L5 3 L2 17 L12 16 M4 10 L11 9'],
  F: [12, 'M2 17 L5 3 L13 2 M4 10 L11 9'],
  G: [15, 'M14 4 Q9 0 5 5 Q0 11 3 15 Q8 20 13 13 L14 10 L9 11'],
  H: [14, 'M5 2 L2 17 M15 2 L12 17 M4 10 L13 9'],
  I: [8, 'M3 3 L10 2 M7 3 L4 17 M1 17 L8 16'],
  J: [12, 'M12 2 L10 12 Q8 21 2 15'],
  K: [14, 'M5 2 L2 17 M15 2 L4 10 Q9 12 13 17'],
  L: [12, 'M5 2 L2 17 L12 16'],
  M: [18, 'M1 17 L5 2 L9 12 L16 2 L16 17'],
  N: [15, 'M2 17 L5 2 Q9 9 12 17 L15 2'],
  O: [15, 'M10 2 Q5 1 2 9 Q0 17 6 18 Q12 18 15 8 Q16 2 10 2'],
  P: [13, 'M2 17 L5 3 Q14 0 13 6 Q12 11 4 10'],
  Q: [16, 'M10 2 Q5 1 2 9 Q0 17 6 18 Q12 18 15 8 Q16 2 10 2 M9 13 L15 19'],
  R: [14, 'M2 17 L5 3 Q14 0 13 6 Q12 10 4 10 M6 10 L13 17'],
  S: [13, 'M14 4 Q10 0 6 3 Q1 7 8 10 Q15 14 9 17 Q4 19 1 15'],
  T: [13, 'M1 3 L15 2 M9 3 L6 17'],
  U: [15, 'M5 2 L2 12 Q1 19 7 17 Q12 16 15 2'],
  V: [14, 'M2 2 Q2 10 5 17 Q11 9 15 2'],
  W: [20, 'M3 2 L3 17 Q8 12 11 4 L12 17 Q17 10 20 2'],
  X: [14, 'M3 2 L12 17 M15 2 L1 17'],
  Y: [14, 'M2 2 L7 10 L15 2 M7 10 L5 17'],
  Z: [13, 'M3 3 L15 2 L1 17 L13 16'],
  '0': [11, 'M8 3 Q4 2 2 10 Q0 17 5 17 Q9 16 11 8 Q12 3 8 3'],
  '1': [8, 'M2 7 L7 3 L4 17'],
  '2': [11, 'M2 6 Q5 1 9 4 Q13 7 2 16 L11 16'],
  '3': [11, 'M3 4 Q12 0 10 6 Q9 9 5 10 Q13 10 9 15 Q6 19 1 16'],
  '4': [12, 'M9 3 L1 12 L12 12 M10 5 L8 17'],
  '5': [11, 'M12 3 L5 3 L3 10 Q11 7 10 13 Q9 19 1 16'],
  '6': [11, 'M11 3 Q4 2 2 11 Q0 18 6 17 Q11 16 10 12 Q9 8 3 11'],
  '7': [11, 'M2 4 L12 3 Q7 10 5 17'],
  '8': [11, 'M7 10 Q1 8 4 4 Q8 0 11 4 Q14 8 5 11 Q0 14 3 17 Q8 19 10 14 Q11 12 7 10'],
  '9': [11, 'M9 10 Q3 13 2 8 Q2 3 8 3 Q13 4 9 12 L5 17'],
  '.': [4, 'M2 16 L2.5 16.5'], ',':[4,'M3 16 L1 19'],
  ':': [5, 'M3 9 L3.5 9.5 M2 16 L2.5 16.5'], ';':[5,'M3 9 L3.5 9.5 M3 16 L1 19'],
  '!': [5, 'M5 3 L3 12 M2 16 L2.5 16.5'], '?':[10,'M2 6 Q5 1 9 4 Q12 7 7 10 Q5 11 5 13 M4 16 L4.5 16.5'],
  '-': [8, 'M1 11 L7 10'], "'":[4,'M3 3 L2 7'], '"':[7,'M3 3 L2 7 M6 3 L5 7'],
  '(': [7, 'M7 2 Q1 8 2 18'], ')':[7,'M3 2 Q7 9 1 19'],
  '/': [9, 'M9 2 L1 18'], '&':[14,'M13 10 Q8 19 3 16 Q0 13 6 8 Q12 3 8 2 Q4 1 4 6 Q5 11 13 17'],
};
export const styles = [
  { id: 'natural', name: 'Natural', slant: -5, weight: 1.35, spacing: 1.05 },
  { id: 'neat', name: 'Neat print', slant: 1, weight: 1.25, spacing: 1.12 },
  { id: 'flowing', name: 'Flowing', slant: -12, weight: 1.4, spacing: 0.97 },
  { id: 'cursive', name: 'Cursive', weight: 1.35, spacing: 1 },
]

export function letters(text, style, x, y, scale = 1) {
  let cursor = x
  const elements = []

  Array.from(text).forEach((char, index) => {
    const glyph = glyphs[char] || glyphs[char.toLowerCase()]
    const width = char === ' ' ? 6 : (glyph?.[0] || 11) + 1.4

    if (glyph) {
      // Small, repeatable variations keep the ink stable while the user edits.
      const variation = style.id === 'neat' ? 0.42 : 1
      const wobble = Math.sin(index * 2.31 + text.length) * 0.85 * variation
      const angle = Math.sin(index * 1.71 + text.length) * 2.8 * variation
      const height = 1 + Math.sin(index * 2.7 + text.length) * 0.025 * variation
      const transform = [
        `translate(${cursor} ${y + wobble * scale})`,
        `scale(${scale} ${scale * height})`,
        `skewX(${style.slant})`,
        `rotate(${angle} 5 12)`,
      ].join(' ')

      elements.push({
        path: glyph[1],
        transform,
        opacity: 0.87 + Math.sin(index * 1.3 + text.length) * 0.08,
      })
    } else if (char !== ' ') {
      elements.push({ fallback: char, x: cursor, y: y + 16 * scale, scale })
    }

    cursor += width * style.spacing * scale
  })

  return { elements, width: cursor - x }
}

export function measure(text, style, scale) {
  if (style.id === 'cursive') {
    const width = measureCursive(text, scale)
    if (width !== null) return width
  }
  return Array.from(text).reduce((width, char) => {
    const glyph = glyphs[char] || glyphs[char.toLowerCase()]
    const advance = char === ' ' ? 6 : (glyph?.[0] || 11) + 1.4
    return width + advance * style.spacing * scale
  }, 0)
}

export function wrapText(text, style, scale, maxWidth) {
  const lines = []

  for (const paragraph of text.replace(/\r/g, '').split('\n')) {
    if (!paragraph.trim()) {
      lines.push('')
      continue
    }

    let line = ''
    for (const word of paragraph.trim().split(/\s+/)) {
      const nextLine = line ? line + ' ' + word : word
      if (line && measure(nextLine, style, scale) > maxWidth) {
        lines.push(line)
        line = ''
      }

      // Split unusually long words so they cannot extend beyond the paper.
      if (measure(word, style, scale) > maxWidth) {
        for (const char of word) {
          if (line && measure(line + char, style, scale) > maxWidth) {
            lines.push(line)
            line = ''
          }
          line += char
        }
      } else {
        line = line ? line + ' ' + word : word
      }
    }

    if (line) lines.push(line)
  }

  return lines
}
