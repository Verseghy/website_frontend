import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { Router } from '@angular/router'
import { RouterTestingModule } from '@angular/router/testing'
import { LabelComponent } from './label.component'

@Component({ template: '<a href="/posts/612"><verseghy-label [label]="label"></verseghy-label></a>' })
class CardComponent {
  label = { id: 12, name: 'Ünnepségek', color: '#8e24aa' }
}

describe('LabelComponent', () => {
  it('opens the posts of the label, and not the post of the card that it is in', () => {
    TestBed.configureTestingModule({ imports: [RouterTestingModule], declarations: [CardComponent, LabelComponent] })
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl')
    const fixture = TestBed.createComponent(CardComponent)
    fixture.detectChanges()

    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    fixture.nativeElement.querySelector('span').dispatchEvent(click)

    expect(navigate.calls.mostRecent().args[0].toString()).toBe('/search/label/12')
    expect(click.defaultPrevented).toBeTrue()
  })
})
