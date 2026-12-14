import { profile } from '../../data/profile'
import RichText from '../common/RichText'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer">
      <RichText segments={profile.footer} />
    </footer>
  )
}

export default Footer
