import type { RichText as RichTextData } from '../../data/types'

interface RichTextProps {
  segments: RichTextData
}

/** Renders text segments with their optional color and weight; decorative ones are aria-hidden. */
function RichText({ segments }: RichTextProps) {
  return (
    <>
      {segments.map((seg, i) =>
        seg.color || seg.bold || seg.decorative ? (
          <span
            key={i}
            style={{ color: seg.color, fontWeight: seg.bold ? 600 : undefined }}
            aria-hidden={seg.decorative || undefined}
          >
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  )
}

export default RichText
