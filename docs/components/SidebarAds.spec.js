const KEY = 'ad-consent'
const GRANTED = JSON.stringify({ version: 1, value: 'granted' })
const DENIED = JSON.stringify({ version: 1, value: 'denied' })

describe('SidebarAds', () => {
    let wrappers

    // Loads everything again, like a page load. Only storage and cookies are kept.
    const load = async () => {
        jest.resetModules()
        const { mount } = require('@vue/test-utils')
        const SidebarAds = require('./SidebarAds').default
        const page = mount({
            components: { SidebarAds },
            template: '<div><SidebarAds/><button class="next">Back to top</button></div>'
        }, { attachToDocument: true, stubs: { 'router-link': true } })
        const choices = mount(require('./AdChoices').default)
        wrappers.push(page, choices)
        await page.vm.$nextTick()
        await page.vm.$nextTick()
        return { page, choices }
    }

    const getScripts = () => document.querySelectorAll('script[src*="carbonads"]')
    const isAsked = (page) => page.find('.sidebar-ads-question').exists()
    const click = async (wrapper, label) => {
        const button = wrapper.findAll('button').wrappers.find((item) => item.text() === label)
        button.element.focus()
        button.trigger('click')
        await wrapper.vm.$nextTick()
        await wrapper.vm.$nextTick()
    }
    const setGpc = (value) => {
        Object.defineProperty(navigator, 'globalPrivacyControl', { value, configurable: true })
    }

    beforeEach(() => {
        wrappers = []
        localStorage.clear()
    })

    afterEach(() => {
        wrappers.forEach((wrapper) => wrapper.destroy())
        jest.restoreAllMocks()
        delete navigator.globalPrivacyControl
        delete window.__PRERENDER_INJECTED
        document.body.innerHTML = ''
    })

    it('asks first and loads nothing', async () => {
        const { page, choices } = await load()

        expect(isAsked(page)).toBe(true)
        expect(getScripts()).toHaveLength(0)
        expect(choices.text()).toContain('You have not chosen yet')
    })

    it('loads one ad when ads are allowed, and remembers it', async () => {
        const { page } = await load()
        await click(page, 'Allow ads')

        expect(isAsked(page)).toBe(false)
        expect(getScripts()).toHaveLength(1)
        expect(getScripts()[0].id).toBe('_carbonads_js')
        expect(localStorage.getItem(KEY)).toBe(GRANTED)
        expect(document.activeElement).toBe(page.find('.sidebar-ads').element)
    })

    it('loads the ad on the next visit without asking', async () => {
        localStorage.setItem(KEY, GRANTED)
        const { page } = await load()

        expect(isAsked(page)).toBe(false)
        expect(getScripts()).toHaveLength(1)
    })

    it('hides everything when ads are refused, and remembers it', async () => {
        const { page } = await load()
        await click(page, 'No ads')

        expect(page.find('.sidebar-ads').exists()).toBe(false)
        expect(localStorage.getItem(KEY)).toBe(DENIED)
        expect(document.activeElement).toBe(page.find('.next').element)

        const next = await load()
        expect(next.page.find('.sidebar-ads').exists()).toBe(false)
        expect(getScripts()).toHaveLength(0)
    })

    it('removes the ad and its cookies when ads are turned off later', async () => {
        localStorage.setItem(KEY, GRANTED)
        document.cookie = '_bsap_daycap=1; path=/'
        document.cookie = '_bsap_lifecap=1; path=/'
        const { page, choices } = await load()
        expect(choices.text()).toContain('You have allowed ads')
        expect(document.cookie).toContain('_bsap_')

        await click(choices, 'No ads')

        expect(choices.text()).toContain('You have turned ads off')
        expect(page.find('.sidebar-ads').exists()).toBe(false)
        expect(getScripts()).toHaveLength(0)
        expect(document.cookie).not.toContain('_bsap_')
    })

    it('never asks or loads ads with Global Privacy Control', async () => {
        setGpc(true)
        localStorage.setItem(KEY, GRANTED)
        const { page, choices } = await load()

        expect(page.find('.sidebar-ads').exists()).toBe(false)
        expect(getScripts()).toHaveLength(0)
        expect(choices.text()).toContain('Global Privacy Control')
        expect(choices.findAll('button')).toHaveLength(0)
    })

    it.each([
        'granted',
        'null',
        '{"version":0,"value":"granted"}',
        '{"version":1,"value":"yes"}'
    ])('asks again when the saved choice is %s', async (saved) => {
        localStorage.setItem(KEY, saved)
        const { page } = await load()

        expect(isAsked(page)).toBe(true)
        expect(getScripts()).toHaveLength(0)
    })

    it('works when storage is blocked', async () => {
        const block = () => { throw new Error('blocked') }
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(block)
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(block)
        const { page, choices } = await load()
        expect(isAsked(page)).toBe(true)

        await click(page, 'No ads')

        expect(page.find('.sidebar-ads').exists()).toBe(false)
        expect(choices.text()).toContain('You have turned ads off')
    })

    it('is not part of the saved HTML', async () => {
        window.__PRERENDER_INJECTED = {}
        const { page, choices } = await load()

        expect(page.find('.sidebar-ads').exists()).toBe(false)
        expect(choices.text()).toContain('You have not chosen yet')
    })
})
