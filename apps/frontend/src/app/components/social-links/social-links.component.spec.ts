import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'

import { SocialLinksComponent } from './social-links.component'
import { SOCIAL_LINKS } from './social-links'

describe('SOCIAL_LINKS', () => {
  it('lists the school Facebook and Instagram profiles', () => {
    expect(SOCIAL_LINKS.map(({ id, url }) => ({ id, url }))).toEqual([
      { id: 'facebook', url: 'https://www.facebook.com/verseghyferencgimnazium' },
      { id: 'instagram', url: 'https://www.instagram.com/verseghy_ferenc_gimnazium' },
    ])
  })

  it('gives every profile an https URL, an accessible name and an icon', () => {
    for (const link of SOCIAL_LINKS) {
      expect(new URL(link.url).protocol).withContext(link.id).toBe('https:')
      expect(link.label).withContext(link.id).toContain(link.name)
      expect(link.icon.prefix).withContext(link.id).toBe('fab')
    }
  })
})

describe('SocialLinksComponent', () => {
  let fixture: ComponentFixture<SocialLinksComponent>

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FontAwesomeModule],
      declarations: [SocialLinksComponent],
    }).compileComponents()
  }))

  function render(appearance?: 'brand' | 'plain'): HTMLElement {
    fixture = TestBed.createComponent(SocialLinksComponent)
    if (appearance) fixture.componentInstance.appearance = appearance
    fixture.detectChanges()
    return fixture.nativeElement
  }

  it('renders one link per profile, in order', () => {
    const links = render().querySelectorAll('a')
    expect(Array.from(links).map((a) => a.getAttribute('href'))).toEqual(SOCIAL_LINKS.map((link) => link.url))
  })

  it('opens each profile in a new tab without giving it access to this page', () => {
    for (const a of Array.from(render().querySelectorAll('a'))) {
      expect(a.getAttribute('target')).toBe('_blank')
      expect(a.getAttribute('rel').split(' ')).toEqual(jasmine.arrayContaining(['noopener', 'noreferrer']))
    }
  })

  it('names each icon-only link for screen readers and draws its icon', () => {
    const links = render().querySelectorAll('a')
    SOCIAL_LINKS.forEach((link, i) => {
      expect(links[i].getAttribute('aria-label')).toBe(link.label)
      expect(links[i].getAttribute('title')).toBe(link.name)
      expect(links[i].classList).toContain(link.id)
      expect(links[i].querySelector('fa-icon svg')).not.toBeNull()
    })
  })

  it('uses the brand appearance by default', () => {
    expect(render().classList).toContain('brand')
  })

  it('drops the brand colours in the plain appearance', () => {
    expect(render('plain').classList).not.toContain('brand')
  })
})
