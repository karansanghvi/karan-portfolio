import { explorer, explorerRootLabel } from '../../data/explorer'
import { useScrollSection } from '../../hooks/useScrollSection'
import { scrollToTarget } from '../../utils/scrollToTarget'
import './Explorer.css'

/** The file tree: one button per section and project; the current section is highlighted. */
function Explorer() {
  const { sectionId } = useScrollSection()

  return (
    <>
      <div className="explorer__root">{explorerRootLabel}</div>
      <ul className="explorer__tree">
        {explorer.map((item) => {
          const current = item.target === sectionId
          return (
            <li key={item.target}>
              <button
                type="button"
                className={current ? 'panel-row explorer__row explorer__row--current' : 'panel-row explorer__row'}
                style={{ paddingLeft: item.depth * 16 + 8 }}
                aria-current={current ? 'location' : undefined}
                onClick={() => scrollToTarget(item.target)}
              >
                <span className="explorer__dot" style={{ background: item.dot }} aria-hidden="true" />
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default Explorer
