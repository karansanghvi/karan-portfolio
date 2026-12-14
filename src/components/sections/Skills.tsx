import { sections } from '../../data/sections'
import { skills } from '../../data/skills'
import EditorWindow from '../common/EditorWindow'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './Skills.css'

const section = sections.find((s) => s.id === 'skills')!

/** Line 1 is "{", groups start at line 2, and "}" follows the last group. */
const FIRST_GROUP_LINE = 2

function LineNumber({ n }: { n: number }) {
  return (
    <span className="skills__ln" aria-hidden="true">
      {n}
    </span>
  )
}

function Skills() {
  const { fileName, dot, groups } = skills

  return (
    <SectionLayout id="skills" zone="right" className="skills">
      <SectionHeader section={section} />

      <Reveal className="skills__window">
        <EditorWindow fileName={fileName} dot={dot}>
          <div className="skills__body">
            <div className="skills__brace">
              <LineNumber n={1} />
              <span aria-hidden="true">{'{'}</span>
            </div>

            {groups.map((group, i) => (
              <div key={group.key} className="skills__row">
                <LineNumber n={FIRST_GROUP_LINE + i} />
                <div className="skills__values">
                  <span className="skills__key">
                    <span aria-hidden="true">"</span>
                    {group.key}
                    <span aria-hidden="true">": [</span>
                  </span>
                  {group.skills.map((skill) => (
                    <span key={skill} className="skills__chip">
                      <span aria-hidden="true">"</span>
                      {skill}
                      <span aria-hidden="true">"</span>
                    </span>
                  ))}
                  <span className="skills__close" aria-hidden="true">
                    ],
                  </span>
                </div>
              </div>
            ))}

            <div className="skills__brace">
              <LineNumber n={FIRST_GROUP_LINE + groups.length} />
              <span aria-hidden="true">{'}'}</span>
            </div>
          </div>
        </EditorWindow>
      </Reveal>
    </SectionLayout>
  )
}

export default Skills
