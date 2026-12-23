import { createLocalVue } from '@vue/test-utils'
import Snackbar, { SnackbarProgrammatic } from '@components/snackbar'
import Notification, { NotificationProgrammatic } from '@components/notification'

const { insertAdjacentElement } = HTMLElement.prototype

describe.each([
    ['snackbar', SnackbarProgrammatic],
    ['notification', NotificationProgrammatic]
])('queued %s', (name, Programmatic) => {
    const open = (params) => {
        const onClose = jest.fn()
        const notice = Programmatic.open({ message: 'notice', queue: true, ...params })
        notice.$on('close', onClose)
        return { notice, onClose }
    }

    beforeAll(() => {
        // JSDOM doesn't implement it; notices only use 'afterbegin'
        HTMLElement.prototype.insertAdjacentElement = function (position, el) {
            return this.insertBefore(el, this.firstChild)
        }
        const localVue = createLocalVue()
        localVue.use(Snackbar)
        localVue.use(Notification)
    })

    afterAll(() => {
        HTMLElement.prototype.insertAdjacentElement = insertAdjacentElement
    })

    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
        document.body.innerHTML = ''
    })

    it('closes and destroys the indefinite notice it replaces', () => {
        const first = open({ indefinite: true })
        const second = open({ indefinite: true })

        expect(document.body.contains(first.notice.$el)).toBe(false)
        expect(document.body.contains(second.notice.$el)).toBe(true)
        expect(first.onClose).toHaveBeenCalledTimes(1)

        jest.advanceTimersByTime(150)
        expect(first.notice._isDestroyed).toBe(true)
        expect(second.onClose).not.toHaveBeenCalled()
    })

    it('closes the hovered pause-on-hover notice it replaces', () => {
        const first = open({ pauseOnHover: true, duration: 1000 })
        first.notice.pause()
        open({ indefinite: true })

        jest.advanceTimersByTime(1000)
        expect(first.onClose).toHaveBeenCalledTimes(1)
        expect(first.notice._isDestroyed).toBe(true)
    })

    it('does not close a notice twice when it was already closing', () => {
        const first = open({ indefinite: true })
        first.notice.close()
        open({ indefinite: true })

        expect(document.body.contains(first.notice.$el)).toBe(false)
        jest.advanceTimersByTime(150)
        expect(first.onClose).toHaveBeenCalledTimes(1)
    })

    it('keeps only the newest notice when closing one opens another', () => {
        const first = open({ indefinite: true })
        let third
        first.notice.$on('close', () => { third = open({ indefinite: true }) })
        const second = open({ indefinite: true })

        expect(document.body.contains(second.notice.$el)).toBe(false)
        expect(second.notice.isActive).toBe(false)
        expect(document.querySelectorAll('.notices > *').length).toBe(1)
        expect(document.body.contains(third.notice.$el)).toBe(true)
    })
})
