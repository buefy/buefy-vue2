import { shallowMount } from '@vue/test-utils'
import BCarouselList from '@components/carousel/CarouselList'

const data = [1, 2, 3, 4, 5, 6].map((n) => ({ title: `Slide ${n}`, image: `${n}.png` }))

describe('BCarouselList presses', () => {
    let list
    let now

    const mount = (propsData) => {
        list = shallowMount(BCarouselList, {
            propsData: { data, ...propsData },
            attachToDocument: true
        })
    }
    const slide = (index) => list.findAll('.carousel-slide').at(index).element
    const mouse = (type, el, clientX) =>
        el.dispatchEvent(new MouseEvent(type, { button: 0, clientX, bubbles: true }))
    // JSDOM can't construct a TouchEvent with touches
    const touch = (type, el, clientX, touches = []) =>
        el.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), {
            touches: touches.map((x) => ({ clientX: x })),
            changedTouches: [{ clientX }]
        }))

    beforeEach(() => {
        now = jest.spyOn(Date, 'now').mockReturnValue(10000)
    })

    afterEach(() => {
        list.destroy()
        now.mockRestore()
    })

    it.each([true, false])('switches on an indicator click with has-drag %s', (hasDrag) => {
        mount({ asIndicator: true, hasDrag })
        mouse('mousedown', slide(2), 200)
        mouse('mouseup', slide(2), 203)

        expect(list.emitted().switch).toEqual([[2]])
        expect(list.vm.activeItem).toBe(2)
    })

    it('ignores an indicator press that moved', () => {
        mount({ asIndicator: true, hasDrag: false })
        mouse('mousedown', slide(2), 200)
        mouse('mouseup', slide(2), 230)

        expect(list.emitted().switch).toBeFalsy()
    })

    it('ignores an indicator press longer than 2 seconds', () => {
        mount({ asIndicator: true })
        mouse('mousedown', slide(2), 200)
        now.mockReturnValue(12001)
        mouse('mouseup', slide(2), 200)

        expect(list.emitted().switch).toBeFalsy()
    })

    it('ignores a release without a press', () => {
        mount({ asIndicator: true })
        mouse('mouseup', slide(2), 5)

        expect(list.emitted().switch).toBeFalsy()
    })

    it('ends the drag when the touch is cancelled', () => {
        mount()
        touch('touchstart', slide(0), 200, [200])
        expect(list.vm.dragging).toBe(true)
        touch('touchcancel', slide(0), 200)

        expect(list.vm.dragging).toBe(false)
    })

    it('keeps dragging while another finger is still down', () => {
        mount()
        touch('touchstart', slide(0), 200, [200])
        touch('touchend', slide(0), 300, [200])
        expect(list.vm.dragging).toBe(true)
        touch('touchend', slide(0), 200)

        expect(list.vm.dragging).toBe(false)
    })
})
