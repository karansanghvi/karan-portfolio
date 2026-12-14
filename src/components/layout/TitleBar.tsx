import { profile } from '../../data/profile'
import './TitleBar.css'

function TitleBar() {
  return (
    <div className="title-bar">
      <span className="title-bar__dot title-bar__dot--close" aria-hidden="true" />
      <span className="title-bar__dot title-bar__dot--min" aria-hidden="true" />
      <span className="title-bar__dot title-bar__dot--max" aria-hidden="true" />
      <span className="title-bar__label">{profile.titleBar}</span>
    </div>
  )
}

export default TitleBar
