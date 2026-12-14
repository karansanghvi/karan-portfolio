import EditorShell from './components/layout/EditorShell'
import Footer from './components/layout/Footer'
import SectionPlaceholder from './components/sections/SectionPlaceholder'
import { sections } from './data/sections'

function App() {
  return (
    <EditorShell>
      {sections.map((section) => (
        <SectionPlaceholder key={section.id} section={section} />
      ))}
      <Footer />
    </EditorShell>
  )
}

export default App
