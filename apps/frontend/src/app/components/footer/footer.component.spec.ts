import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { RouterTestingModule } from '@angular/router/testing'
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'

import { FooterComponent } from './footer.component'
import { SocialLinksComponent } from '../social-links/social-links.component'
import { SOCIAL_LINKS } from '../social-links/social-links'

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FontAwesomeModule],
      declarations: [FooterComponent, SocialLinksComponent],
    }).compileComponents()
  }))

  beforeEach(() => {
    fixture = TestBed.createComponent(FooterComponent)
    fixture.detectChanges()
  })

  it('links the social profiles in the bottom bar with plain icons', () => {
    const social: HTMLElement = fixture.nativeElement.querySelector('.bottom verseghy-social-links')
    expect(social).not.toBeNull()
    expect(social.classList).not.toContain('brand')
    expect(Array.from(social.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual(SOCIAL_LINKS.map((link) => link.url))
  })

  it('has no placeholder links left in the bottom bar', () => {
    const placeholders = fixture.nativeElement.querySelectorAll('.bottom a[href="#"]')
    expect(placeholders.length).toBe(0)
  })
})
