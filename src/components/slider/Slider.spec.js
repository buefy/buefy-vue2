import { mount, shallowMount } from '@vue/test-utils'
import BField from '@components/field/Field'
import BSlider from '@components/slider/Slider'

let wrapper

describe('BSlider', () => {
    beforeEach(() => {
        wrapper = shallowMount(BSlider)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BSlider')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('manage props correctly', () => {
        const newType = 'is-info'
        expect(wrapper.vm.newTooltipType).toBe(wrapper.vm.type)
        wrapper.setProps({ tooltipType: newType })
        expect(wrapper.vm.newTooltipType).toBe(newType)

        const value1 = 3
        const value2 = 5
        const value = [value1, value2]
        const min = 1
        const max = 7
        wrapper.setProps({ value, min, max })
        expect(wrapper.vm.value1).toBe(value1)
        expect(wrapper.vm.value2).toBe(value2)
        expect(wrapper.vm.minValue).toBe(value1)
        expect(wrapper.vm.maxValue).toBe(value2)

        expect(wrapper.vm.tickValues).toEqual([])
        wrapper.setProps({ ticks: true })
        expect(wrapper.vm.tickValues).toEqual([2, 3, 4, 5, 6])

        expect(wrapper.vm.precision).toBe(0)
        wrapper.setProps({ step: 0.5 })
        expect(wrapper.vm.precision).toBe(1)
    })

    it('drags correctly', () => {
        jest.useFakeTimers()

        wrapper.vm.onDragStart()
        expect(wrapper.vm.dragging).toBeTruthy()
        expect(wrapper.emitted()['dragstart']).toBeTruthy()

        wrapper.setProps({ value: 50 })
        expect(wrapper.emitted()['dragging']).toBeTruthy()

        wrapper.vm.onDragEnd()
        expect(wrapper.vm.isTrackClickDisabled).toBeTruthy()
        jest.runOnlyPendingTimers()
        expect(wrapper.vm.isTrackClickDisabled).toBeFalsy()
        expect(wrapper.vm.dragging).toBeFalsy()
        expect(wrapper.emitted()['dragend']).toBeTruthy()

        wrapper.setProps({ lazy: true })

        wrapper.vm.onDragStart()
        expect(wrapper.vm.dragging).toBeTruthy()
        expect(wrapper.emitted()['dragstart']).toBeTruthy()

        wrapper.vm.onDragEnd()
        expect(wrapper.vm.isTrackClickDisabled).toBeTruthy()
        jest.runOnlyPendingTimers()
        expect(wrapper.vm.isTrackClickDisabled).toBeFalsy()
        expect(wrapper.vm.dragging).toBeFalsy()
        expect(wrapper.emitted()['dragend']).toBeTruthy()
        expect(wrapper.emitted()['input']).toBeTruthy()
    })

    it('manage click correctly', () => {
        const bSlider = wrapper.find('.b-slider')
        wrapper.vm.$refs.button1.setPosition = jest.fn()

        bSlider.trigger('click')
        expect(wrapper.vm.$refs.button1.setPosition).toHaveBeenCalled()
        expect(wrapper.emitted()['change']).toBeTruthy()

        wrapper.setProps({ value: [25, 50] })
        wrapper.vm.$refs.button2.setPosition = jest.fn()
        bSlider.trigger('click')
        expect(wrapper.vm.$refs.button1.setPosition).toHaveBeenCalled()
        expect(wrapper.vm.$refs.button2.setPosition).toHaveBeenCalled()
        expect(wrapper.emitted()['change']).toBeTruthy()
    })

    describe('When biggerSliderFocus is set to true', () => {
        it('renders a component with sliderFocus class', () => {
            wrapper.setProps({ biggerSliderFocus: true })
            const subject = wrapper.find('.slider-focus')
            expect(subject.exists()).toBeTruthy()
        })
    })

    it('passes tooltip-always prop to b-slider-thumb component', () => {
        wrapper.setProps({ tooltipAlways: true })
        expect(wrapper.find('b-slider-thumb-stub').props().tooltipAlways).toBe(true)
    })

    it('names the thumbs for screen readers', () => {
        const labels = (template) => mount({ template, components: { BField, BSlider } })
            .findAll('[role=slider]').wrappers
            .map((thumb) => thumb.attributes('aria-label'))

        expect(labels('<BSlider/>')).toEqual([undefined])
        expect(labels('<BSlider aria-label="Fan"/>')).toEqual(['Fan'])
        expect(labels('<BSlider :value="[1, 5]" aria-label="Price"/>')).toEqual(['Price', 'Price'])
        expect(labels(`<BSlider :value="[1, 5]" :aria-label="['From', 'To']"/>`))
            .toEqual(['From', 'To'])

        // uses the label of the closest field that has one
        expect(labels('<BField label="Volume"><BSlider/></BField>')).toEqual(['Volume'])
        expect(labels('<BField label="Volume"><BSlider/><i/></BField>')).toEqual(['Volume'])
        expect(labels('<BField label="A"><BField label="B"><BSlider/></BField></BField>'))
            .toEqual(['B'])
        expect(labels('<BField label="Volume"><BSlider aria-label="Fan"/></BField>'))
            .toEqual(['Fan'])
    })
})
