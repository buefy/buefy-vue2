import { shallowMount } from '@vue/test-utils'
import BTooltip from '@components/tooltip/Tooltip'

describe('BTooltip teardown', () => {
    const { AbortController, ResizeObserver } = window

    beforeEach(() => {
        window.AbortController = jest.fn(() => ({ signal: {}, abort: jest.fn() }))
        global.ResizeObserver = window.ResizeObserver =
            jest.fn(() => ({ observe: jest.fn(), disconnect: jest.fn() }))
    })

    afterEach(() => {
        window.AbortController = AbortController
        global.ResizeObserver = window.ResizeObserver = ResizeObserver
    })

    it('removes the body element even if append-to-body was turned off after mount', () => {
        const wrapper = shallowMount(BTooltip, { propsData: { appendToBody: true } })
        const bodyEl = wrapper.vm.$data._bodyEl
        expect(document.body.contains(bodyEl)).toBe(true)

        wrapper.setProps({ appendToBody: false })
        wrapper.destroy()

        expect(document.body.contains(bodyEl)).toBe(false)
    })
})
