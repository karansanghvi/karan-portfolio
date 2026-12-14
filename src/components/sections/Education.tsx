import { education } from '../../data/education'
import { sections } from '../../data/sections'
import type { YamlField } from '../../data/types'
import EditorWindow from '../common/EditorWindow'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './Education.css'

const section = sections.find((s) => s.id === 'education')!

/** One `key: value` line. The value wraps with a hanging indent under itself. */
function FieldLine({ field, first }: { field: YamlField; first: boolean }) {
  return (
    <div className="education__line">
      <span className="education__prefix" aria-hidden="true">
        {first ? '- ' : ''}
      </span>
      <span className="education__key">
        {field.key}
        <span className="education__colon">: </span>
      </span>
      <span className={`education__value education__value--${field.kind}`}>{field.value}</span>
    </div>
  )
}

function Education() {
  const { fileName, dot, entries } = education

  return (
    <SectionLayout id="education" zone="left">
      <SectionHeader section={section} />

      <Reveal className="education__window">
        <EditorWindow fileName={fileName} dot={dot}>
          <ul className="education__body">
            {entries.map((entry) => (
              <li key={entry.comment} className="education__entry">
                <div className="education__comment">
                  <span aria-hidden="true"># </span>
                  {entry.comment}
                </div>
                {entry.fields.map((field, i) => (
                  <FieldLine key={field.key} field={field} first={i === 0} />
                ))}
              </li>
            ))}
          </ul>
        </EditorWindow>
      </Reveal>
    </SectionLayout>
  )
}

export default Education
