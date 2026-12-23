import { shallowMount } from '@vue/test-utils'
import BModal from '@components/modal/Modal'
import BSidebar from '@components/sidebar/Sidebar'
import BDropdown from '@components/dropdown/Dropdown'

const html = document.documentElement
const body = document.body

describe('page scroll lock with several overlays', () => {
    let wrappers = []

    const mount = (component, propsData) => {
        const wrapper = shallowMount(component, { propsData })
        wrappers.push(wrapper)
        return wrapper
    }
    const destroy = (wrapper) => {
        wrappers = wrappers.filter((w) => w !== wrapper)
        wrapper.destroy()
    }

    afterEach(() => {
        wrappers.forEach((wrapper) => wrapper.destroy())
        wrappers = []
        html.className = ''
        html.scrollTop = 0
        body.className = ''
        body.style.top = ''
    })

    it('stays locked until the last of two modals closes', () => {
        const bottom = mount(BModal, { active: true, scroll: 'clip' })
        const top = mount(BModal, { active: true, scroll: 'clip' })

        top.setProps({ active: false })
        expect(html.classList.contains('is-clipped')).toBe(true)

        bottom.setProps({ active: false })
        expect(html.classList.contains('is-clipped')).toBe(false)
    })

    it('stays locked when a modal that was never opened is destroyed', () => {
        mount(BModal, { active: true, scroll: 'clip' })
        destroy(mount(BModal, { active: false, scroll: 'clip' }))

        expect(html.classList.contains('is-clipped')).toBe(true)
    })

    it('restores the original scroll position after two "keep" modals', () => {
        html.scrollTop = 120
        const bottom = mount(BModal, { active: true, scroll: 'keep' })
        // a browser reports 0 once the body is position: fixed
        html.scrollTop = 0
        const top = mount(BModal, { active: true, scroll: 'keep' })
        expect(body.style.top).toBe('-120px')

        destroy(top)
        expect(body.classList.contains('is-noscroll')).toBe(true)
        expect(body.style.top).toBe('-120px')

        destroy(bottom)
        expect(body.classList.contains('is-noscroll')).toBe(false)
        expect(body.style.top).toBe('')
        expect(html.scrollTop).toBe(120)
    })

    it('stays locked when a modal closes over an open sidebar', () => {
        const sidebar = mount(BSidebar, { open: true, overlay: true, scroll: 'clip' })
        const modal = mount(BModal, { active: true, scroll: 'clip' })

        destroy(modal)
        expect(html.classList.contains('is-clipped')).toBe(true)

        destroy(sidebar)
        expect(html.classList.contains('is-clipped')).toBe(false)
    })

    it('stays locked when a closed sidebar is created and destroyed', () => {
        mount(BModal, { active: true, scroll: 'clip' })

        const sidebar = mount(BSidebar, { open: false, overlay: true, scroll: 'clip' })
        expect(html.classList.contains('is-clipped')).toBe(true)

        destroy(sidebar)
        expect(html.classList.contains('is-clipped')).toBe(true)
    })

    it('releases the lock it took even if the scroll prop changed since', () => {
        const modal = mount(BModal, { active: true, scroll: 'clip' })
        modal.setProps({ scroll: 'keep' })
        modal.setProps({ active: false })

        expect(html.classList.contains('is-clipped')).toBe(false)
        expect(body.classList.contains('is-noscroll')).toBe(false)
    })

    it('unlocks touch scrolling when an open mobile dropdown is destroyed', () => {
        const first = mount(BDropdown, { mobileModal: true })
        const second = mount(BDropdown, { mobileModal: true })
        first.setData({ isActive: true })
        second.setData({ isActive: true })

        destroy(first)
        expect(html.classList.contains('is-clipped-touch')).toBe(true)

        destroy(second)
        expect(html.classList.contains('is-clipped-touch')).toBe(false)
    })
})
