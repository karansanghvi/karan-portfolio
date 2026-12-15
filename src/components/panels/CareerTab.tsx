import { career, careerLabels } from '../../data/career'
import { scrollToTarget } from '../../utils/scrollToTarget'

/** Career history as commits; each scrolls to the section or project it is about. */
function CareerTab() {
  return (
    <>
      <div className="panel-meta">
        {careerLabels.summaryPrefix}
        {career.length}
        {careerLabels.summarySuffix}
      </div>
      <ul className="git__list">
        {career.map((c) => (
          <li key={c.hash}>
            <button type="button" className="panel-row git__commit git__career" onClick={() => scrollToTarget(c.target)}>
              <span className="git__node" style={{ borderColor: c.color }} aria-hidden="true" />
              <span className="git__text">
                <span className="git__message">{c.message}</span>
                <span className="git__hash">{c.hash}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export default CareerTab
