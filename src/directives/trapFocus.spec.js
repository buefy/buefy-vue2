import trapFocus from './trapFocus'

const makeTrap = () => {
    const el = document.createElement('div')
    el.innerHTML = '<button>first</button><button>last</button>'
    document.body.appendChild(el)
    return el
}

// Tab on the last focusable element is prevented (focus wraps) only while the trap is active
const tabFromLastIsTrapped = (el) => {
    const last = el.querySelectorAll('button')[1]
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    last.dispatchEvent(event)
    return event.defaultPrevented
}

describe('v-trap-focus', () => {
    it('unbinding one element removes its own handler, not another element\'s', () => {
        const a = makeTrap()
        const b = makeTrap()
        trapFocus.bind(a, { value: true })
        trapFocus.bind(b, { value: true })
        expect(tabFromLastIsTrapped(a)).toBe(true)
        expect(tabFromLastIsTrapped(b)).toBe(true)

        trapFocus.unbind(a)

        expect(tabFromLastIsTrapped(a)).toBe(false)
        expect(tabFromLastIsTrapped(b)).toBe(true)

        trapFocus.unbind(b)
        expect(tabFromLastIsTrapped(b)).toBe(false)
        a.remove()
        b.remove()
    })
})
