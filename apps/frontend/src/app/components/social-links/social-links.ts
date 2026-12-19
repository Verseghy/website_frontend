/**
 * The school's official social media profiles.
 *
 * This list is the single source for every place that links to them (the header on every page and the footer), so a
 * renamed or newly added profile is changed here once. Labels are Hungarian like the rest of the interface.
 */
import { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faFacebookF, faInstagram } from '@fortawesome/free-brands-svg-icons'

/** One social media profile of the school. */
export interface SocialLink {
  /** Stable key of the network; also the CSS class that selects its brand colour. */
  readonly id: 'facebook' | 'instagram'
  /** Name of the network, shown as the tooltip of the icon. */
  readonly name: string
  /** Absolute https URL of the school's profile. */
  readonly url: string
  /** Accessible name of the icon-only link; it says that the link opens in a new tab. */
  readonly label: string
  /** Font Awesome brand icon, passed to fa-icon directly so no icon library registration is needed. */
  readonly icon: IconDefinition
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    url: 'https://www.facebook.com/verseghyferencgimnazium',
    label: 'Facebook-oldalunk (új lapon nyílik meg)',
    icon: faFacebookF,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/verseghy_ferenc_gimnazium',
    label: 'Instagram-oldalunk (új lapon nyílik meg)',
    icon: faInstagram,
  },
]
