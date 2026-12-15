import { extensionLabels, extensions } from '../../data/extensions'
import type { Extension } from '../../data/types'
import { contrastRatio } from './contrast'
import { extensionLogos } from './extensionLogos'
import './Extensions.css'

/** Panel surface the logo sits on; brand colours below MIN_CONTRAST swap to the entry colour. */
const SURFACE = '#0F141B'
const MIN_CONTRAST = 3

/** Logo (in brand colour when it reads on the dark surface) or the entry's monogram. */
function Tile({ ext }: { ext: Extension }) {
  const icon = ext.logo ? extensionLogos[ext.logo] : undefined
  const brand = icon ? `#${icon.hex}` : undefined
  const color = brand && contrastRatio(brand, SURFACE) >= MIN_CONTRAST ? brand : ext.color
  return (
    <span className="ext__tile" style={{ background: `${color}1F`, borderColor: color, color }} aria-hidden="true">
      {icon ? (
        <svg className="ext__logo" viewBox="0 0 24 24" fill="currentColor">
          <path d={icon.path} />
        </svg>
      ) : (
        ext.short
      )}
    </span>
  )
}

/** The tech stack as installed extensions. */
function Extensions() {
  return (
    <>
      <div className="panel-meta">
        {extensionLabels.installedHeading} · {extensions.length}
      </div>
      <ul className="ext__list">
        {extensions.map((ext) => (
          <li key={ext.name} className="ext__row">
            <Tile ext={ext} />
            <div className="ext__body">
              <div className="ext__name">
                {ext.name}
                <span className="ext__badge">{extensionLabels.installedBadge}</span>
              </div>
              <p className="ext__desc">{ext.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Extensions
