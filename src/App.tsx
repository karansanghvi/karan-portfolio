import EditorShell from './components/layout/EditorShell'
import Footer from './components/layout/Footer'
import About from './components/sections/About'
import Hero from './components/sections/Hero'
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
        ) : (
          <SectionPlaceholder key={section.id} section={section} />
        ),
      )}
      <Footer />
    </EditorShell>
  )
}

export default App
