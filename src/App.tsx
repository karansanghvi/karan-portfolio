import { domAnimation, LazyMotion } from 'framer-motion'
import type { ComponentType } from 'react'
import EditorShell from './components/layout/EditorShell'
import Footer from './components/layout/Footer'
import About from './components/sections/About'
import AskKaran from './components/sections/AskKaran'
import Contact from './components/sections/Contact'
import Education from './components/sections/Education'
import Experience from './components/sections/Experience'
import Hero from './components/sections/Hero'
import Projects from './components/sections/Projects'
import Skills from './components/sections/Skills'
import { sections } from './data/sections'
import type { SectionId } from './data/types'

/** One component per section id; the order comes from data/sections. */
const sectionComponents: Record<SectionId, ComponentType> = {
  hero: Hero,
  about: About,
  skills: Skills,
  education: Education,
  experience: Experience,
  projects: Projects,
  ask: AskKaran,
  contact: Contact,
}

function App() {
  return (
    // Only the animation features we use (animate, initial, whileInView), and
    // `strict` makes any full `motion.*` component an error: use `m.*`.
    <LazyMotion features={domAnimation} strict>
      <EditorShell>
        {sections.map(({ id }) => {
          const SectionComponent = sectionComponents[id]
          return <SectionComponent key={id} />
        })}
        <Footer />
      </EditorShell>
    </LazyMotion>
  )
}

export default App
