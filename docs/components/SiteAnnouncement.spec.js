const DAY = 24 * 60 * 60 * 1000
const KEY = 'buefy:announcement:developer-survey-2027:dismissed'
const URL = 'https://forms.cloud.microsoft/r/39Rr3JSnse'
const START = Date.parse('2026-12-24T00:00:00Z')
const END = Date.parse('2027-02-01T00:00:00Z')
const DURING = Date.parse('2027-01-10T12:00:00Z')

describe('SiteAnnouncement', () => {
    let now
    let wrappers

    // Loads everything again, like a page load. Only localStorage is kept.
    const load = async (changes = {}) => {
        jest.resetModules()
        jest.doMock('../data/announcement.json', () => ({
            ...require.requireActual('../data/announcement.json'),
            ...changes
        }))
        const { mount } = require('@vue/test-utils')
        const options = {
            stubs: { 'b-icon': true, 'b-field': true, 'router-link': true }
        }
        const bar = mount(require('./SiteAnnouncement').default, options)
        const footer = mount(require('./TheFooter').default, options)
        wrappers.push(bar, footer)
        await bar.vm.$nextTick()
        return { bar, footer }
    }

    const isShown = (bar) => bar.find('.site-announcement').exists()
    const dismiss = (bar) => bar.find('.site-announcement-dismiss').trigger('click')
    const getFooterLabels = (footer) => footer.findAll('li').wrappers.map((li) => li.text())
    const hasFooterLink = (footer) => getFooterLabels(footer).includes('2027 Developer Survey')

    const advance = (time) => {
        now += time
        jest.advanceTimersByTime(time)
    }

    beforeEach(() => {
        now = DURING
        wrappers = []
        localStorage.clear()
        jest.useFakeTimers()
        jest.spyOn(Date, 'now').mockImplementation(() => now)
    })

    afterEach(() => {
        wrappers.forEach((wrapper) => wrapper.destroy())
        jest.restoreAllMocks()
        jest.useRealTimers()
        delete window.__PRERENDER_INJECTED
        document.documentElement.className = ''
        document.body.innerHTML = ''
    })

    it('shows the announcement on a first visit', async () => {
        const { bar } = await load()

        const text = bar.text().replace(/\s+/g, ' ')
        expect(text).toContain('Help shape Buefy in 2027. Take our 5-minute developer survey.')
        expect(text).toContain('Take the survey (opens in a new tab)')
        expect(bar.find('section').attributes('aria-label')).toBe('Announcement')
        expect(bar.find('button').attributes('aria-label'))
            .toBe('Dismiss developer survey announcement')
        expect(localStorage).toHaveLength(0)
    })

    it('opens the survey in a new tab without dismissing the announcement', async () => {
        const { bar } = await load()
        const link = bar.find('a')

        expect(link.attributes('href')).toBe(URL)
        expect(link.attributes('target')).toBe('_blank')
        expect(link.attributes('rel')).toBe('noopener noreferrer')

        link.element.addEventListener('click', (event) => event.preventDefault())
        link.trigger('click')
        expect(isShown(bar)).toBe(true)
        expect(localStorage).toHaveLength(0)
    })

    it('remembers the dismissal', async () => {
        const { bar } = await load()
        dismiss(bar)

        expect(isShown(bar)).toBe(false)
        expect(localStorage).toHaveLength(1)
        expect(localStorage.getItem(KEY)).toBe('true')
        expect(isShown((await load()).bar)).toBe(false)
    })

    it('shows an announcement with another ID after a dismissal', async () => {
        dismiss((await load()).bar)

        expect(isShown((await load({ id: 'something-else' })).bar)).toBe(true)
    })

    it('keeps the footer link below GitHub Discussions after a dismissal', async () => {
        const { bar, footer } = await load()
        dismiss(bar)

        const labels = getFooterLabels(footer)
        expect(labels[labels.indexOf('GitHub Discussions') + 1]).toBe('2027 Developer Survey')
        const link = footer.find(`a[href="${URL}"]`)
        expect(link.attributes('target')).toBe('_blank')
        expect(link.attributes('rel')).toBe('noopener noreferrer')
    })

    it('moves focus to the navigation when dismissed', async () => {
        document.body.innerHTML = '<nav class="docs-navbar"><a href="/">Home</a></nav>'
        const { bar } = await load()
        expect(document.activeElement).toBe(document.body)

        dismiss(bar)
        expect(document.activeElement).toBe(document.querySelector('.docs-navbar a'))
    })

    it.each([
        ['before the start', START - 1, false],
        ['at the start', START, true],
        ['in the last millisecond', END - 1, true],
        ['at the end', END, false]
    ])('handles a page load %s', async (_, time, expected) => {
        now = time
        const { bar, footer } = await load()

        expect(isShown(bar)).toBe(expected)
        expect(hasFooterLink(footer)).toBe(expected)
    })

    it('hides everything when disabled', async () => {
        const { bar, footer } = await load({ enabled: false })

        expect(isShown(bar)).toBe(false)
        expect(hasFooterLink(footer)).toBe(false)
    })

    it('appears and disappears on a page that stays open', async () => {
        now = START - (2 * DAY) - 1000
        const { bar, footer } = await load()
        advance(DAY)
        advance(DAY)
        expect(isShown(bar)).toBe(false)
        advance(1000)
        expect(isShown(bar)).toBe(true)
        expect(hasFooterLink(footer)).toBe(true)

        const days = (END - START) / DAY
        for (let day = 1; day < days; day++) advance(DAY)
        expect(isShown(bar)).toBe(true)
        advance(DAY)
        expect(isShown(bar)).toBe(false)
        expect(hasFooterLink(footer)).toBe(false)
    })

    it('checks the time when the tab becomes visible again', async () => {
        const { bar } = await load()
        now = END
        expect(isShown(bar)).toBe(true)

        document.dispatchEvent(new Event('visibilitychange'))
        expect(isShown(bar)).toBe(false)
    })

    it('works without storage until the page is reloaded', async () => {
        const blocked = () => { throw new Error('blocked') }
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)

        const { bar } = await load()
        expect(isShown(bar)).toBe(true)
        dismiss(bar)
        expect(isShown(bar)).toBe(false)

        // Another page of the site
        const { mount } = require('@vue/test-utils')
        const other = mount(require('./SiteAnnouncement').default, { stubs: ['b-icon'] })
        wrappers.push(other)
        await other.vm.$nextTick()
        expect(isShown(other)).toBe(false)
    })

    it('stops its timer and listener when destroyed', async () => {
        const { bar } = await load()
        const update = bar.vm.updateAnnouncement
        const remove = jest.spyOn(document, 'removeEventListener')
        clearTimeout.mockClear()

        bar.destroy()
        expect(clearTimeout).toHaveBeenCalledWith(bar.vm.announcementTimer)
        expect(remove).toHaveBeenCalledWith('visibilitychange', update)
    })

    it('is in the saved HTML before the start, but not after the end', async () => {
        window.__PRERENDER_INJECTED = { foo: 'bar' }
        now = START - DAY
        expect(isShown((await load()).bar)).toBe(true)
        now = END
        expect(isShown((await load()).bar)).toBe(false)
    })

    it.each([
        ['dismissed', DURING, 'true', false],
        ['over', END, '', false],
        ['running', DURING, '', true]
    ])('takes over the saved HTML when the announcement is %s', async (_, time, stored, shown) => {
        now = time
        const root = document.createElement('div')
        document.body.appendChild(root)
        root.innerHTML = '<div data-server-rendered="true">' +
            '<section class="site-announcement"></section></div>'
        localStorage.setItem(KEY, stored)
        document.documentElement.className = 'is-announcement-hidden'

        jest.resetModules()
        // Only the production build of Vue keeps saved HTML that does not match
        jest.doMock('vue', () => require.requireActual('vue/dist/vue.runtime.common.prod.js'))
        const Vue = require('vue')
        Vue.component('BIcon', { render: (h) => h('i') })
        const SiteAnnouncement = require('./SiteAnnouncement').default
        const vm = new Vue({ render: (h) => h('div', [h(SiteAnnouncement)]) })
        vm.$mount(root.firstElementChild)
        await vm.$nextTick()

        expect(document.querySelectorAll('.site-announcement')).toHaveLength(shown ? 1 : 0)
        expect(document.documentElement.className).toBe('')
        vm.$destroy()
        jest.dontMock('vue')
    })
})
