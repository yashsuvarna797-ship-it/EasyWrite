import { letters } from '../handwriting'

export default function StrokeText({
  text, style, x = 0, y = 0, scale = 1, color, weight = style.weight, thickness = 100,
}) {
  const { elements } = letters(text, style, x, y, scale)

  // The handwriting is made of paths, so stroke width changes ink thickness
  // without changing the size, spacing, or shape transforms of the letters.
  const strokeWidth = weight * thickness / 100
  return (
    <g fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {elements.map((element, index) => element.path ? (
        <path key={index} d={element.path} transform={element.transform} opacity={element.opacity} />
      ) : (
        // Use a system font for characters that do not have a drawn glyph.
        <text
          key={index}
          x={element.x}
          y={element.y}
          fontSize={17 * element.scale}
          fill={color}
          stroke="none"
          fontFamily="serif"
        >
          {element.fallback}
        </text>
      ))}
    </g>
  )
}
