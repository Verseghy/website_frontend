import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { FormsModule } from '@angular/forms'
import { NoopAnimationsModule } from '@angular/platform-browser/animations'
import { RouterTestingModule } from '@angular/router/testing'
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'

import { HeaderComponent } from './header.component'
import { SocialLinksComponent } from '../social-links/social-links.component'
import { SOCIAL_LINKS } from '../social-links/social-links'

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, NoopAnimationsModule, FormsModule, FontAwesomeModule],
      declarations: [HeaderComponent, SocialLinksComponent],
    }).compileComponents()
  }))

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent)
    fixture.detectChanges()
  })

  function hrefs(container: Element): string[] {
    return Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href'))
  }

  // The stylesheet shows exactly one of the two copies per screen size; these tests pin where each copy sits.
  it('shows the social links in the top bar, outside the navigation drawer', () => {
    const mobile: HTMLElement = fixture.nativeElement.querySelector('header .left verseghy-social-links.social-mobile')
    expect(mobile).not.toBeNull()
    expect(mobile.closest('nav')).toBeNull()
    expect(mobile.classList).toContain('brand')
    expect(hrefs(mobile)).toEqual(SOCIAL_LINKS.map((link) => link.url))
  })

  it('shows the social links at the end of the desktop navigation', () => {
    const nav: HTMLElement = fixture.nativeElement.querySelector('header nav')
    const desktop = nav.querySelector('verseghy-social-links.social-desktop')
    expect(desktop).not.toBeNull()
    expect(nav.lastElementChild).toBe(desktop)
    expect(desktop.classList).toContain('brand')
    expect(hrefs(desktop)).toEqual(SOCIAL_LINKS.map((link) => link.url))
  })
})
