import { defaultPageSize } from '../pageSizes'
import StrokeText from './StrokeText'
import CustomPaperImage from './CustomPaperImage'
import { getLineX } from '../textPosition'
import { rotationTransform } from '../pageAlignment'
import AnnotationGraphic from './AnnotationGraphic'

function BuiltInPaper({ ruled, lineSpacing, top, pageSize }) {
  // The lines are anchored to the first writing baseline.
  const firstRule = Math.max(0, top - lineSpacing)
  const ruleCount = Math.ceil((pageSize.height - firstRule) / lineSpacing)

  return (
    <>
      <defs>
        <linearGradient id="paperShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset=".65" stopColor="#fbf7ea" />
          <stop offset="1" stopColor="#f2ead7" />
        </linearGradient>
        <filter id="paperGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch" />
        </filter>
      </defs>
      <rect width={pageSize.width} height={pageSize.height} fill="url(#paperShade)" />
      <rect width={pageSize.width} height={pageSize.height} filter="url(#paperGrain)" opacity=".045" />
      {ruled && (
        <g stroke="#9bb6d1" strokeWidth="1.15" opacity=".68">
          {Array.from({ length: ruleCount }, (_, index) => (
            <path key={index} d={`M0 ${firstRule + index * lineSpacing} H${pageSize.width}`} />
          ))}
        </g>
      )}
      <path d={`M54 0 V${pageSize.height}`} stroke="#d69089" strokeWidth="1.5" opacity=".7" />
      {[0.075, 0.285, 0.5, 0.715, 0.925].map(fraction => fraction * pageSize.height).map(y => (
        <g key={y}>
          <circle cx="23" cy={y + 1.5} r="8.5" fill="#bdb5a6" opacity=".65" />
          <circle cx="23" cy={y} r="7.1" fill="#e1d9c7" />
          <path d={`M17 ${y + 2} Q22 ${y + 8} 29 ${y + 2}`} fill="none" stroke="#fffcf2" strokeWidth="1.5" />
        </g>
      ))}
    </>
  )
}

export default function PaperSheet({
  sheetRef, draft, sheet, style, ink, sheetNumber, sheetCount, annotations = [], pageSize = defaultPageSize,
}) {
  const { position } = draft
  const { titleLayout, firstBaseline, textScale } = sheet
  const { geometry, alignment } = sheet
  const { lineSpacing, titleOffset, right, area } = geometry
  const footerScale = Math.min(0.9, area.width / 130, area.height / 130)
  const isCustom = draft.paper === 'custom' && draft.customPaper

  return (
    <svg
      ref={sheetRef}
      className="sheet"
      xmlns="http://www.w3.org/2000/svg"
      width={pageSize.width}
      height={pageSize.height}
      viewBox={`0 0 ${pageSize.width} ${pageSize.height}`}
      overflow="hidden"
      role="img"
      aria-label={`Assignment sheet ${sheetNumber} of ${sheetCount}`}
    >
      {isCustom ? (
        <CustomPaperImage image={draft.customPaper} crop={draft.paperCrop} pageSize={pageSize} />
      ) : (
        <BuiltInPaper
          ruled={draft.paper === 'ruled'}
          lineSpacing={lineSpacing}
          top={position.top}
          pageSize={pageSize}
        />
      )}

      {/* Only the ink rotates. This group is also used by the PNG export. */}
      <g transform={rotationTransform(geometry.rotation)}>
      {titleLayout.lines.map((line, index) => (
        <StrokeText
          key={index}
          text={line}
          style={style}
          x={getLineX(line, style, titleLayout.scale, position.left, right, alignment)}
          y={firstBaseline - (titleLayout.lines.length - 1) * lineSpacing - titleOffset + index * lineSpacing}
          scale={titleLayout.scale}
          color={ink}
          weight={style.weight * (draft.titleBold ? 1.35 : 1)}
          thickness={draft.inkThickness}
        />
      ))}
      {!isCustom && titleLayout.lines.length > 0 && (
        <path
          d={`M${position.left} ${firstBaseline - titleOffset * 49 / 97} q${Math.min(165, (right - position.left) / 2)} -3 ${Math.min(312, right - position.left)} 0`}
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity=".65"
          fill="none"
        />
      )}
      {sheet.lines.map((line, index) => (
        <StrokeText
          key={index}
          text={line}
          style={style}
          x={getLineX(line, style, textScale, position.left, right, alignment)}
          y={firstBaseline + index * lineSpacing - 16 * textScale}
          scale={textScale}
          color={ink}
          thickness={draft.inkThickness}
        />
      ))}
      <StrokeText
        text={`${sheetNumber} / ${sheetCount}`}
        style={style}
        x={area.x + area.width - 100 * footerScale}
        y={area.y + area.height - 42 * footerScale}
        scale={footerScale}
        color={ink}
        thickness={draft.inkThickness}
      />
      </g>
      {/* Annotations use page coordinates and never inherit the ink rotation. */}
      <g aria-label="Annotations">
        {annotations.map(item => <AnnotationGraphic key={item.id} item={item} />)}
      </g>
    </svg>
  )
}
