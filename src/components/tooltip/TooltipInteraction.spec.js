import { mount } from '@vue/test-utils'
import BTooltip from '@components/tooltip/Tooltip'

describe('BTooltip interaction', () => {
    const { AbortController, ResizeObserver } = window
    let wrapper, observer

    const mountTooltip = (propsData, options) => {
        wrapper = mount(BTooltip, {
            propsData: { label: 'Help', ...propsData },
            slots: { default: '<button>Button</button>' },
            attachToDocument: true,
            ...options
        })
    }
    const getTrigger = () => wrapper.find('.tooltip-trigger')
    const isOpen = () => wrapper.vm.isActive
    const clickOn = (element) =>
        element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    // A click opens it in a timer after the next tick
    const openByClick = async () => {
        getTrigger().trigger('click')
        await wrapper.vm.$nextTick()
        jest.runOnlyPendingTimers()
    }

    beforeEach(() => {
        jest.useFakeTimers()
        observer = { observe: jest.fn(), disconnect: jest.fn() }
        global.ResizeObserver = window.ResizeObserver = jest.fn(() => observer)
        window.AbortController = jest.fn(() => ({ signal: {}, abort: jest.fn() }))
    })

    afterEach(() => {
        wrapper.destroy()
        jest.useRealTimers()
        window.AbortController = AbortController
        global.ResizeObserver = window.ResizeObserver = ResizeObserver
    })

    it('opens while the mouse is over it', () => {
        mountTooltip()
        getTrigger().trigger('mouseenter')
        expect(isOpen()).toBe(true)

        getTrigger().trigger('mouseleave')
        expect(isOpen()).toBe(false)
        expect(Object.keys(wrapper.emitted())).toEqual(['open', 'close'])
    })

    it.each([
        ['mouseenter', 'hover'],
        ['focus', 'focus'],
        ['contextmenu', 'contextmenu']
    ])('opens with %s only with the trigger "%s"', (event, trigger) => {
        mountTooltip({ triggers: [] })
        getTrigger().trigger(event)
        expect(isOpen()).toBe(false)

        wrapper.setProps({ triggers: [trigger] })
        getTrigger().trigger(event)
        expect(isOpen()).toBe(true)
    })

    it('opens with a click only with the trigger "click"', async () => {
        mountTooltip()
        await openByClick()
        expect(isOpen()).toBe(false)

        wrapper.setProps({ triggers: ['click'] })
        await openByClick()
        expect(isOpen()).toBe(true)
    })

    it('shows its own menu instead of the one of the browser', () => {
        mountTooltip({ triggers: ['contextmenu'] })
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
        getTrigger().element.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(true)
    })

    it('waits for the delays', () => {
        mountTooltip({ delay: 300, closeDelay: 200 })
        getTrigger().trigger('mouseenter')
        jest.advanceTimersByTime(299)
        expect(isOpen()).toBe(false)
        jest.advanceTimersByTime(1)
        expect(isOpen()).toBe(true)

        getTrigger().trigger('mouseleave')
        jest.advanceTimersByTime(199)
        expect(isOpen()).toBe(true)
        jest.advanceTimersByTime(1)
        expect(isOpen()).toBe(false)
    })

    it('does not open after it was destroyed', () => {
        mountTooltip({ delay: 300 })
        getTrigger().trigger('mouseenter')
        wrapper.destroy()
        jest.advanceTimersByTime(300)

        expect(isOpen()).toBe(false)
    })

    it('can be shown always or never', () => {
        const isShown = () => wrapper.find('.tooltip-content').element.style.display !== 'none'
        mountTooltip({ always: true })
        expect(isShown()).toBe(true)

        wrapper.setProps({ active: false })
        expect(isShown()).toBe(false)
    })

    describe('auto-close', () => {
        const mountOpen = async (autoClose) => {
            mountTooltip({ triggers: ['click'], autoClose }, {
                slots: { default: '<button>Button</button>', content: '<b class="inner">Help</b>' }
            })
            wrapper.setProps({ label: undefined })
            await openByClick()
            expect(isOpen()).toBe(true)
        }

        it('stays open with false', async () => {
            await mountOpen(false)
            getTrigger().trigger('mouseleave')
            clickOn(document.body)

            expect(isOpen()).toBe(true)
        })

        it.each([
            // [option, closes with a click outside, with a click inside, with Escape]
            ['outside', false, true, true],
            ['inside', true, false, true],
            ['escape', true, true, false]
        ])('with "%s", closes only that way', async (option, outside, inside, escape) => {
            const actions = [
                [() => clickOn(document.body), outside],
                [() => clickOn(wrapper.find('.inner').element), inside],
                [() => document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' })), escape]
            ]
            for (const [act, isStillOpen] of actions) {
                await mountOpen([option])
                getTrigger().trigger('mouseleave')
                expect(isOpen()).toBe(true)

                act()
                expect(isOpen()).toBe(isStillOpen)
                wrapper.destroy()
            }
        })

        it('counts a click on the content itself as inside', async () => {
            await mountOpen(['inside'])
            clickOn(wrapper.vm.$refs.content)

            expect(isOpen()).toBe(false)
        })
    })

    describe('append-to-body', () => {
        const getRoot = () => wrapper.vm.$data._bodyEl
        const mountAppended = (propsData) => {
            mountTooltip({ appendToBody: true, ...propsData })
            const trigger = getTrigger().element
            trigger.getBoundingClientRect = () => ({ top: 50, left: 30 })
            Object.defineProperty(trigger, 'clientWidth', { value: 80 })
            Object.defineProperty(trigger, 'clientHeight', { value: 20 })
        }

        it('moves the content to the body and above the page while open', () => {
            mountAppended({ type: 'is-danger', multilined: true })
            const root = getRoot()
            expect(root.parentNode).toBe(document.body)
            expect(root.contains(wrapper.vm.$refs.content)).toBe(true)
            expect([...root.children[0].classList].sort())
                .toEqual(['b-tooltip', 'is-danger', 'is-medium', 'is-multiline', 'is-top'])

            getTrigger().trigger('mouseenter')
            expect([root.style.top, root.style.left, root.style.zIndex]).toEqual(['50px', '30px', '99'])

            getTrigger().trigger('mouseleave')
            expect(root.style.zIndex).toBe('-1')

            wrapper.destroy()
            expect(document.body.contains(root)).toBe(false)
        })

        it.each([
            // [position, width, height, top, left]
            ['is-top', '80px', '0px', '0px', '0px'],
            ['is-bottom', '80px', '0px', '20px', '0px'],
            ['is-left', '0px', '20px', '0px', '0px'],
            ['is-right', '0px', '20px', '0px', '80px']
        ])('is placed next to the trigger with %s', (position, ...expected) => {
            mountAppended({ position })
            getTrigger().trigger('mouseenter')

            const { width, height, top, left } = getRoot().children[0].style
            expect([width, height, top, left]).toEqual(expected)
        })

        it('follows changes of the window and parent size', () => {
            mountAppended()
            expect(observer.observe).toHaveBeenCalledWith(wrapper.element.parentNode)

            window.dispatchEvent(new Event('resize'))
            expect(getRoot().style.top).toBe('50px')

            const remove = jest.spyOn(window, 'removeEventListener')
            const { resizeListener } = wrapper.vm
            wrapper.destroy()
            expect(observer.disconnect).toHaveBeenCalled()
            expect(remove).toHaveBeenCalledWith('resize', resizeListener)
            remove.mockRestore()
        })

        it('is placed again after the animation of a modal', () => {
            const Modal = {
                components: { BTooltip },
                template: '<div class="animation-content"><BTooltip ref="tooltip" append-to-body>x</BTooltip></div>'
            }
            wrapper = mount(Modal, { attachToDocument: true })
            const { tooltip } = wrapper.vm.$refs
            tooltip.$refs.trigger.getBoundingClientRect = () => ({ top: 70, left: 0 })
            wrapper.trigger('transitionend')

            expect(tooltip.$data._bodyEl.style.top).toBe('70px')
        })
    })
})
