import { annotationTransform } from '../annotations'
import { styles, wrapText } from '../handwriting'
import StrokeText from './StrokeText'

// Each mark has a few hand-drawn variants. The saved variant keeps the
// preview and export identical across renders.
const marks = {
  correction: [
    ['M12 45 Q44 40 81 44 T155 42', 'M67 51 Q90 36 104 18'],
    ['M10 43 Q48 47 84 42 T157 44', 'M65 52 Q83 34 108 19'],
    ['M14 46 Q51 40 89 44 T154 41', 'M70 51 Q87 36 105 17'],
  ],
  replacement: [
    ['M70 61 Q77 51 84 44 Q90 53 99 60'],
    ['M69 60 Q78 52 85 43 Q92 54 101 59'],
    ['M71 61 Q79 49 85 45 Q91 53 98 61'],
  ],
  margin: [
    ['M15 9 Q5 22 12 35 Q17 48 9 63'],
    ['M14 8 Q6 22 12 34 Q18 50 10 64'],
    ['M16 10 Q6 24 13 37 Q17 51 9 62'],
  ],
  insert: [
    ['M49 52 Q68 36 82 19 Q99 39 119 50'],
    ['M48 51 Q70 34 83 20 Q103 42 120 51'],
    ['M50 53 Q66 36 84 18 Q100 38 118 50'],
  ],
  transpose: [
    ['M35 43 Q46 17 67 25 Q88 36 99 45 Q116 56 132 31', 'M37 36 Q38 42 35 45', 'M125 31 L133 29 Q135 34 133 39'],
    ['M34 44 Q47 18 67 26 T101 46 Q119 55 132 30', 'M125 31 L134 29 L133 39'],
    ['M35 44 Q45 19 66 25 T99 44 Q119 57 133 31', 'M125 33 Q131 30 135 30 L133 40'],
  ],
  circle: [
    ['M150 36 Q148 15 106 12 Q55 6 23 25 Q5 42 37 54 Q73 66 119 56 Q156 49 150 30'],
    ['M151 35 Q145 13 103 13 Q55 8 24 26 Q8 44 40 55 Q78 65 121 55 Q155 47 150 32'],
    ['M149 34 Q142 14 102 12 Q55 8 23 27 Q9 43 40 55 Q81 65 120 55 Q156 46 149 31'],
  ],
}

const finishingStrokes = {
  correction: 'M125 43 q12 -2 22 -1',
  replacement: 'M85 45 q4 8 9 12',
  margin: 'M12 34 q4 8 3 13',
  insert: 'M83 20 q5 8 11 14',
  transpose: 'M121 42 q6 -4 10 -11',
  circle: 'M42 55 q12 5 27 5',
}

export default function AnnotationGraphic({ item }) {
  const variant = item.variant % 3
  const paths = marks[item.type][variant]
  const hasNote = item.type === 'replacement' || item.type === 'margin'
  let noteScale = 0.95
  let lines = hasNote ? wrapText(item.text, styles[0], noteScale, 140) : []
  while (lines.length > 2 && noteScale > 0.15) {
    noteScale *= 0.9
    lines = wrapText(item.text, styles[0], noteScale, 140)
  }
  return (
    <g transform={annotationTransform(item)} opacity={item.opacity / 100}>
      <g fill="none" stroke={item.color} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((path, index) => (
          <path key={index} d={path} strokeWidth={(index ? 1.35 : 1.9) + variant * 0.08}
            opacity={index ? 0.72 : 0.94 - variant * 0.035} />
        ))}
        <path d={finishingStrokes[item.type]} strokeWidth="0.85" opacity="0.42" />
      </g>
      {lines.slice(0, 2).map((line, index) => (
        <StrokeText key={index} text={line} style={styles[0]} color={item.color} scale={noteScale}
          x={item.type === 'margin' ? 23 : 14} y={3 + index * 22} />
      ))}
    </g>
  )
}
