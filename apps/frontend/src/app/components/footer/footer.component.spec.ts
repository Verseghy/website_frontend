import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing'
import { RouterTestingModule } from '@angular/router/testing'
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome'
import { faFacebookF, faInstagram } from '@fortawesome/free-brands-svg-icons'

import { FooterComponent } from './footer.component'

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FontAwesomeModule],
      declarations: [FooterComponent],
    }).compileComponents()
  }))

  beforeEach(() => {
    // Mirrors the registration in AppModule; without it fa-icon has nothing to draw.
    TestBed.inject(FaIconLibrary).addIcons(faFacebookF, faInstagram)
    fixture = TestBed.createComponent(FooterComponent)
    fixture.detectChanges()
  })

  function socialLinks(): HTMLAnchorElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('a.social-link'))
  }

  it('links the Facebook and Instagram profiles by name', () => {
    expect(socialLinks().map((a) => [a.textContent.trim(), a.getAttribute('href')])).toEqual([
      ['Facebook', 'https://www.facebook.com/verseghyferencgimnazium'],
      ['Instagram', 'https://www.instagram.com/verseghy_ferenc_gimnazium'],
    ])
  })

  it('puts the profiles under their own heading', () => {
    const heading: HTMLElement = fixture.nativeElement.querySelector('.social-title')
    expect(heading.textContent).toBe('Kövess minket')
    expect(heading.nextElementSibling).toBe(socialLinks()[0])
  })

  it('draws an icon for each profile and opens it in a new tab', () => {
    for (const a of socialLinks()) {
      expect(a.querySelector('fa-icon svg')).withContext(a.href).not.toBeNull()
      expect(a.getAttribute('target')).withContext(a.href).toBe('_blank')
      expect(a.getAttribute('rel')).withContext(a.href).toBe('noopener noreferrer')
    }
  })

  it('has no placeholder link left', () => {
    expect(fixture.nativeElement.querySelector('a[href="#"]')).toBeNull()
  })
})
