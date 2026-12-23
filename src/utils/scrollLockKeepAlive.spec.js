import { mount } from '@vue/test-utils'
import BModal from '@components/modal/Modal'
import BSidebar from '@components/sidebar/Sidebar'
import BDropdown from '@components/dropdown/Dropdown'

const html = document.documentElement
const body = document.body

describe('page scroll lock of overlays inside <keep-alive>', () => {
    let wrapper

    // A page with an overlay, kept alive while another page is shown
    const mountPage = (overlay, props) => {
        const page = {
            data: () => ({ props }),
            render(h) {
                return h('div', [h(overlay, { ref: 'overlay', props: this.props })])
            }
        }
        const otherPage = { render: (h) => h('div') }
        wrapper = mount({
            data: () => ({ away: false }),
            render(h) {
                return h('div', [h('keep-alive', [h(this.away ? otherPage : page, { ref: 'page' })])])
            }
        }, { sync: false })
        return wrapper.vm.$refs.page
    }
    const go = async (away) => {
        wrapper.vm.away = away
        await wrapper.vm.$nextTick()
    }
    const setProps = async (page, props) => {
        page.props = { ...page.props, ...props }
        await wrapper.vm.$nextTick()
    }

    const isClipped = () => html.classList.contains('is-clipped')
    const isClippedTouch = () => html.classList.contains('is-clipped-touch')

    afterEach(() => {
        wrapper.destroy()
        expect(isClipped()).toBe(false)
        expect(isClippedTouch()).toBe(false)
        expect(body.classList.contains('is-noscroll')).toBe(false)
        html.scrollTop = 0
    })

    it('unlocks while the page of an open modal is hidden', async () => {
        mountPage(BModal, { active: true, scroll: 'clip' })
        expect(isClipped()).toBe(true)

        await go(true)
        expect(isClipped()).toBe(false)

        await go(false)
        expect(isClipped()).toBe(true)
    })

    it('unlocks a "keep" modal and saves the scroll position again on return', async () => {
        html.scrollTop = 120
        mountPage(BModal, { active: true, scroll: 'keep' })
        expect(body.style.top).toBe('-120px')

        await go(true)
        expect(body.classList.contains('is-noscroll')).toBe(false)
        expect(body.style.top).toBe('')

        html.scrollTop = 30
        await go(false)
        expect(body.style.top).toBe('-30px')
    })

    it('does not lock for a modal opened or closed while its page is hidden', async () => {
        const page = mountPage(BModal, { active: false, scroll: 'clip' })
        await go(true)

        await setProps(page, { active: true })
        expect(isClipped()).toBe(false)
        await go(false)
        expect(isClipped()).toBe(true)

        await go(true)
        await setProps(page, { active: false })
        await go(false)
        expect(isClipped()).toBe(false)
    })

    it('stays locked for a programmatic modal, which stays visible', async () => {
        const page = mountPage(BModal, { active: false })
        const modal = new (wrapper.vm.$options._base.extend(BModal))({
            parent: page,
            el: document.createElement('div'),
            propsData: { programmatic: true, scroll: 'clip' }
        })
        await wrapper.vm.$nextTick()
        await go(true)
        expect(body.contains(modal.$el)).toBe(true)
        expect(isClipped()).toBe(true)

        modal.isActive = false
        await wrapper.vm.$nextTick()
        expect(isClipped()).toBe(false)
        body.removeChild(modal.$el)
    })

    it('unlocks for a sidebar that is hidden with its page', async () => {
        mountPage(BSidebar, { open: true, overlay: true, position: 'absolute', scroll: 'clip' })
        await go(true)
        expect(isClipped()).toBe(false)

        await go(false)
        expect(isClipped()).toBe(true)
    })

    it('stays locked for a fixed sidebar, which stays visible', async () => {
        const page = mountPage(BSidebar, { open: true, overlay: true, scroll: 'clip' })
        await go(true)
        expect(body.contains(page.$refs.overlay.$el)).toBe(true)
        expect(isClipped()).toBe(true)
    })

    it('unlocks touch scrolling while the page of an open dropdown is hidden', async () => {
        const page = mountPage(BDropdown, { mobileModal: true })
        page.$refs.overlay.isActive = true
        await wrapper.vm.$nextTick()
        expect(isClippedTouch()).toBe(true)

        await go(true)
        expect(isClippedTouch()).toBe(false)

        await go(false)
        expect(isClippedTouch()).toBe(true)
    })

    it('stays locked for a dropdown appended to the body, which stays visible', async () => {
        const page = mountPage(BDropdown, { mobileModal: true, appendToBody: true })
        page.$refs.overlay.isActive = true
        await wrapper.vm.$nextTick()
        await go(true)
        expect(isClippedTouch()).toBe(true)
    })
})
