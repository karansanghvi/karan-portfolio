// TEMPORARY Phase 0 check page. Replaced by the editor shell in Phase 1.
import './App.check.css'

import { askKaran } from './data/askKaran'
import { backgroundCode } from './data/backgroundCode'
import { career } from './data/career'
import { education } from './data/education'
import { experience } from './data/experience'
import { explorer } from './data/explorer'
import { extensions } from './data/extensions'
import { liveCommits } from './data/liveGithub'
import { activityBar } from './data/panels'
import { profile } from './data/profile'
import { projects } from './data/projects'
import { searchIndex } from './data/searchIndex'
import { sections } from './data/sections'
import { skills } from './data/skills'

const tokens = [
  'bg', 'surface', 'surface-2', 'border', 'terminal-bg', 'border-strong', 'hover-bg', 'active-bg',
  'text', 'body', 'intro', 'muted', 'comment', 'line-number',
  'teal', 'amber', 'purple', 'blue', 'green', 'pink', 'red',
  'statusbar-bg', 'statusbar-text',
]

const counts: [string, number, string][] = [
  ['profile.ts', profile.hero.roles.length, 'hero roles'],
  ['profile.ts', profile.hero.currently.length, '"currently" items'],
  ['profile.ts', profile.about.paragraphs.length, 'about paragraphs'],
  ['profile.ts', profile.contact.links.length, 'contact links'],
  ['sections.ts', sections.length, 'sections'],
  ['skills.ts', skills.groups.length, 'skill groups'],
  ['skills.ts', skills.groups.reduce((n, g) => n + g.skills.length, 0), 'skills'],
  ['education.ts', education.entries.length, 'entries'],
  ['experience.ts', experience.jobs.length, 'roles'],
  ['projects.ts', projects.length, 'projects'],
  ['askKaran.ts', askKaran.presets.length, 'preset questions'],
  ['askKaran.ts', Object.keys(askKaran.answers).length, 'answers (+1 fallback)'],
  ['askKaran.ts', askKaran.rules.length, 'keyword rules'],
  ['career.ts', career.length, 'career commits'],
  ['extensions.ts', extensions.length, 'extensions'],
  ['liveGithub.ts', liveCommits.length, 'preview commits'],
  ['explorer.ts', explorer.length, 'tree items'],
  ['searchIndex.ts', searchIndex.length, 'search entries'],
  ['panels.ts', activityBar.length, 'activity bar buttons'],
  ['backgroundCode.ts', backgroundCode.length, 'code lines'],
]

function App() {
  return (
    <main className="check">
      <h1 className="check__name">{profile.name.full}</h1>
      <p className="check__body">{profile.hero.intro}</p>

      <h2 className="check__heading">Color tokens</h2>
      <ul className="check__swatches">
        {tokens.map((t) => (
          <li key={t} className="check__swatch">
            <span className="check__chip" style={{ background: `var(--color-${t})` }} />
            <code>--color-{t}</code>
          </li>
        ))}
      </ul>

      <h2 className="check__heading">Data files</h2>
      <table className="check__table">
        <tbody>
          {counts.map(([file, n, what]) => (
            <tr key={file + what}>
              <td>{file}</td>
              <td className="check__count">{n}</td>
              <td>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}

export default App
