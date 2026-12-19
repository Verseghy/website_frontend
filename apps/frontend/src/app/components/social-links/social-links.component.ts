import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core'
import { SOCIAL_LINKS, SocialLink } from './social-links'

/** How the social links are drawn. */
export type SocialLinksAppearance = 'brand' | 'plain'

/**
 * Icon links to the school's social media profiles (see SOCIAL_LINKS).
 *
 * The header shows them on every page as brand-coloured round buttons so that visitors notice them; the footer shows
 * them as plain icons in its own grey text colour. Each link opens the profile in a new tab.
 */
@Component({
  selector: 'verseghy-social-links',
  templateUrl: './social-links.component.html',
  styleUrls: ['./social-links.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialLinksComponent {
  /**
   * `brand` (default): white icon on the network's brand colour, for places that should catch the eye.
   * `plain`: icon in the surrounding text colour and size, for places with their own colour scheme.
   */
  @Input() appearance: SocialLinksAppearance = 'brand'

  readonly links: readonly SocialLink[] = SOCIAL_LINKS

  /** Lets the stylesheet switch between the two appearances with `:host(.brand)`. */
  @HostBinding('class.brand')
  get isBrand(): boolean {
    return this.appearance === 'brand'
  }

  trackById(_index: number, link: SocialLink): string {
    return link.id
  }
}
