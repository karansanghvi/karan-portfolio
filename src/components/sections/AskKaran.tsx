import { sections } from '../../data/sections'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import AskTerminal from './AskTerminal'
import './AskKaran.css'

const section = sections.find((s) => s.id === 'ask')!

function AskKaran() {
  return (
    <SectionLayout id="ask" zone="right">
      <SectionHeader section={section} />
      {section.intro && (
        <Reveal>
          <p className="ask__intro">{section.intro}</p>
        </Reveal>
      )}
      <Reveal>
        <AskTerminal />
      </Reveal>
    </SectionLayout>
  )
}

export default AskKaran
