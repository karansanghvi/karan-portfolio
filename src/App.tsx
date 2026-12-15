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
import SectionPlaceholder from './components/sections/SectionPlaceholder'
import { sections } from './data/sections'

function App() {
  return (
    <EditorShell>
      {sections.map((section) =>
        section.id === 'hero' ? (
          <Hero key={section.id} />
        ) : section.id === 'about' ? (
          <About key={section.id} />
        ) : section.id === 'skills' ? (
          <Skills key={section.id} />
        ) : section.id === 'education' ? (
          <Education key={section.id} />
        ) : section.id === 'experience' ? (
          <Experience key={section.id} />
        ) : section.id === 'projects' ? (
          <Projects key={section.id} />
        ) : section.id === 'ask' ? (
          <AskKaran key={section.id} />
        ) : section.id === 'contact' ? (
          <Contact key={section.id} />
        ) : (
          <SectionPlaceholder key={section.id} section={section} />
        ),
      )}
      <Footer />
    </EditorShell>
  )
}

export default App
