import { mount } from '@vue/test-utils'
import BSteps from '@components/steps/Steps'
import BStepItem from '@components/steps/StepItem'

let wrapper

const WrapperComp = {
    template: `
        <BSteps :value="1">
            <BStepItem></BStepItem>
            <BStepItem :visible="false"></BStepItem>
            <BStepItem :clickable="false"></BStepItem>
        </BSteps>`,
    components: {
        BSteps, BStepItem
    }
}

describe('BSteps', () => {
    beforeEach(() => {
        wrapper = mount(WrapperComp, { sync: false }).find(BSteps)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BSteps')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('emit input event with value when active step is modified', async () => {
        wrapper.vm.activeId = wrapper.vm.items[0].value

        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        const valueEmitted = wrapper.emitted().input

        expect(valueEmitted).toBeTruthy()
        expect(valueEmitted.length).toBe(1)
        expect(valueEmitted[0][0]).toBe(0)
    })

    it('names the previous and next buttons for screen readers', () => {
        const labels = (propsData) => {
            const wrapper = mount(BSteps, { propsData, sync: false })
            return ['previous', 'next'].map((name) => {
                return wrapper.find(`.pagination-${name}`).attributes('aria-label')
            })
        }

        expect(labels()).toEqual(['Previous step', 'Next step'])
        expect(labels({ ariaPreviousLabel: 'Back', ariaNextLabel: 'Forward' }))
            .toEqual(['Back', 'Forward'])
    })

    it('selects clickable steps with the keyboard', async () => {
        const wrapper = mount({
            template: `
                <BSteps :value="1">
                    <BStepItem/>
                    <BStepItem/>
                    <BStepItem clickable/>
                    <BStepItem/>
                </BSteps>`,
            components: { BSteps, BStepItem }
        }, { sync: false }).find(BSteps)
        await wrapper.vm.$nextTick()

        const links = wrapper.findAll('.step-link')
        const attributes = (name) => links.wrappers.map((link) => link.attributes(name))
        const press = async (index, key) => {
            const event = new KeyboardEvent('keydown', { key, cancelable: true })
            links.at(index).element.dispatchEvent(event)
            await wrapper.vm.$nextTick()
            return [wrapper.vm.activeItem.index, event.defaultPrevented]
        }

        // previous steps are clickable by default
        expect(attributes('role')).toEqual(['button', undefined, 'button', undefined])
        expect(attributes('tabindex')).toEqual(['0', '-1', '0', undefined])

        expect(await press(3, 'Enter')).toEqual([1, false])
        expect(await press(2, 'Tab')).toEqual([1, false])
        expect(await press(2, 'Enter')).toEqual([2, true])
        expect(await press(0, ' ')).toEqual([0, true])
    })

    it('navigates with the keyboard', async () => {
        const previous = wrapper.find('.pagination-previous')
        const next = wrapper.find('.pagination-next')
        const press = async (button, key) => {
            const event = new KeyboardEvent('keydown', { key, cancelable: true })
            button.element.dispatchEvent(event)
            await wrapper.vm.$nextTick()
            // prevents the default so that Space does not scroll the page
            expect(event.defaultPrevented).toBe(true)
            return wrapper.vm.activeItem.index
        }

        wrapper.vm.activeId = wrapper.vm.items[0].value
        await wrapper.vm.$nextTick()

        expect(next.attributes('tabindex')).toBe('0')
        expect(previous.attributes('tabindex')).toBe('0')
        expect(previous.attributes('aria-disabled')).toBe('true')
        expect(next.attributes('aria-disabled')).toBeUndefined()

        // the second step is not visible
        expect(await press(next, 'Enter')).toBe(2)
        expect(next.attributes('aria-disabled')).toBe('true')
        expect(await press(next, 'Enter')).toBe(2)
        expect(await press(previous, ' ')).toBe(0)
        expect(await press(next, ' ')).toBe(2)
        expect(await press(previous, 'Enter')).toBe(0)
    })

    it('manage next/previous listener', async () => {
        const first = 0
        const next = first + 2

        // First input
        wrapper.setProps({value: 0})

        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        expect(wrapper.vm.value).toBe(0)

        expect(wrapper.vm.hasNext).toBeTruthy()
        wrapper.vm.next()

        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        // Simulate v-model
        wrapper.setProps(
            {value: wrapper.emitted().input[wrapper.emitted().input.length - 1][0]}
        )

        const emitted = wrapper.emitted().input

        expect(emitted).toBeTruthy()
        expect(emitted.length).toBe(1)
        expect(emitted[0][0]).toBe(next)

        expect(wrapper.vm.hasNext).toBeFalsy()

        wrapper.vm.next()

        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        // Simulate v-model
        wrapper.setProps(
            {value: wrapper.emitted().input[wrapper.emitted().input.length - 1][0]}
        )

        expect(wrapper.emitted().input.length).toBe(1) // To still be

        expect(wrapper.vm.hasPrev).toBeTruthy()
        wrapper.vm.prev()

        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        // Simulate v-model
        wrapper.setProps(
            {value: wrapper.emitted().input[wrapper.emitted().input.length - 1][0]}
        )

        expect(wrapper.emitted().input.length).toBe(2)
        expect(wrapper.emitted().input[1][0]).toBe(first)
        expect(wrapper.vm.hasPrev).toBeFalsy()

        wrapper.vm.prev()
        await wrapper.vm.$nextTick() // Wait until $emits have been handled

        expect(wrapper.emitted().input.length).toBe(2) // To still be
    })

    it('manage wrapper classes as expected', () => {
        expect(wrapper.vm.wrapperClasses[1]['is-vertical']).toBeFalsy()

        wrapper.setProps({vertical: true})
        expect(wrapper.vm.wrapperClasses[1]['is-vertical']).toBeTruthy()

        wrapper.setProps({position: 'is-right'})
        expect(wrapper.vm.wrapperClasses[1]['is-right']).toBeTruthy()
    })

    it('throws an error when there is no item', () => {
        const spy = jest.spyOn(global.console, 'error').mockImplementation(() => {})

        try {
            wrapper = mount({
                template: `<BSteps/>`,
                components: {
                    BSteps
                },
                destroyed() {
                    spy()
                }
            })
        } catch (error) {
            expect(error.message).stringMatching(/item inside/)
        } finally {
            spy.mockRestore()
        }
    })
})
