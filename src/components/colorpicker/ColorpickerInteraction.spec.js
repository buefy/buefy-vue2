import { createLocalVue, mount } from '@vue/test-utils'
import Color from '@utils/color'
import BColorpicker from '@components/colorpicker/Colorpicker'
import BField from '@components/field/Field'
import AlphaSlider from '@components/colorpicker/ColorpickerAlphaSlider'
import Square from '@components/colorpicker/ColorpickerHSLRepresentationSquare'
import Triangle from '@components/colorpicker/ColorpickerHSLRepresentationTriangle'

// jsdom has no layout: every picker is 200px wide and starts at the top left corner
const RECT = { x: 0, y: 0, width: 200, height: 200 }

describe('Colorpicker interaction', () => {
    let wrapper

    const mountPart = (component, propsData) => {
        wrapper = mount(component, { propsData, attachToDocument: true })
        wrapper.element.getBoundingClientRect = () => RECT
    }
    const getLast = () => {
        const events = wrapper.emitted().input
        return events && events[events.length - 1][0]
    }
    const getHex = () => getLast() && getLast().toString('hex')
    const press = (selector, ...keys) => {
        keys.forEach((key) => wrapper.find(selector).trigger('keydown', { key }))
    }
    // Moves and releases reach the window from anywhere on the page
    const fire = (type, data) => {
        window.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), data))
    }
    const click = (selector, clientX, clientY) => {
        const target = wrapper.find(selector)
        target.trigger('mousedown', { clientX, clientY })
        fire('mouseup', { clientX, clientY })
        target.trigger('click', { clientX, clientY })
    }

    afterEach(() => {
        wrapper.destroy()
        jest.useRealTimers()
    })

    describe('alpha slider', () => {
        const THUMB = '.alpha-range-thumb'
        // The slider shows the transparency: 0% is an opaque color
        const mountSlider = (percent) => mountPart(AlphaSlider, {
            value: Math.round((1 - percent / 100) * 255),
            color: '#ff0000'
        })
        const getPercent = () => Number(wrapper.find(THUMB).attributes('aria-valuenow'))

        it.each([
            ['ArrowRight', 46],
            ['ArrowUp', 46],
            ['ArrowLeft', 44],
            ['ArrowDown', 44],
            ['Home', 0],
            ['End', 100],
            ['PageUp', 50],
            ['PageDown', 40]
        ])('moves with %s', (key, expected) => {
            mountSlider(45)
            press(THUMB, key)

            expect(getPercent()).toBe(expected)
            expect(getLast()).toBeCloseTo((1 - expected / 100) * 255)
        })

        it('stays between 0 and 100', () => {
            mountSlider(0)
            press(THUMB, 'ArrowLeft')
            expect(getPercent()).toBe(0)

            press(THUMB, 'End', 'ArrowRight')
            expect(getPercent()).toBe(100)
        })

        it('leaves other keys to the page', () => {
            mountSlider(45)
            const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
            wrapper.find(THUMB).element.dispatchEvent(event)

            expect(event.defaultPrevented).toBe(false)
            expect(wrapper.emitted().input).toBeUndefined()
        })

        it('moves to a click and focuses the thumb', () => {
            mountSlider(0)
            click('.b-colorpicker-alpha-slider', 50, 5)

            expect(getPercent()).toBe(25)
            expect(document.activeElement).toBe(wrapper.find(THUMB).element)
        })

        it('follows the mouse until the button is released', () => {
            mountSlider(0)
            fire('mousemove', { clientX: 100 })
            expect(getPercent()).toBe(0)

            wrapper.trigger('mousedown', { clientX: 0 })
            fire('mousemove', { clientX: 100 })
            expect(getPercent()).toBe(50)
            fire('mousemove', { clientX: 900 })
            expect(getPercent()).toBe(100)

            fire('mouseup')
            fire('mousemove', { clientX: 20 })
            expect(getPercent()).toBe(100)
        })

        it('follows a finger', () => {
            mountSlider(0)
            wrapper.trigger('touchstart', { touches: [{ clientX: 20 }] })
            fire('touchmove', { touches: [{ clientX: 150 }] })
            fire('touchend')

            expect(getPercent()).toBe(75)
        })

        it('moves to a tap', () => {
            mountSlider(0)
            wrapper.trigger('touchstart', { touches: [{ clientX: 50 }] })
            fire('touchend')

            expect(getPercent()).toBe(25)
        })

        it('moves on with every PageUp and PageDown', () => {
            mountSlider(50)
            press(THUMB, 'PageDown', 'PageDown')
            expect(getPercent()).toBe(30)

            press(THUMB, 'PageUp')
            expect(getPercent()).toBe(40)
        })

        // Assistive technology can click without pressing a mouse button
        it('moves to a click without a mouse button', () => {
            mountSlider(0)
            wrapper.trigger('click', { clientX: 50 })

            expect(getPercent()).toBe(25)
        })

        it('updates when the value or the color changes', () => {
            mountSlider(0)
            wrapper.setProps({ value: 51, color: '#00ff00' })

            expect(getPercent()).toBe(80)
            expect(wrapper.vm.startColor).toBe('#00ff00')
            expect(wrapper.vm.endColor).toBe('#00ff0000')
        })
    })

    describe.each([
        ['square', Square, '.colorpicker-square-slider-hue', '.colorpicker-square-slider-sl'],
        ['triangle', Triangle, '.colorpicker-triangle-hue', '.colorpicker-triangle-slider-sl path + path']
    ])('%s', (name, component, hueArea, slArea) => {
        const mountShape = (hex) => mountPart(component, { value: Color.parse(hex) })

        it.each([
            ['top', 100, 5, '#ff0000'],
            ['right', 195, 100, '#80ff00'],
            ['bottom', 100, 195, '#00ffff'],
            ['left', 5, 100, '#7f00ff']
        ])('picks the hue at the %s', (position, x, y, expected) => {
            mountShape('#ff0000')
            click(hueArea, x, y)

            const [actual, wanted] = [getLast(), Color.parse(expected)]
            expect(actual.hue).toBe(wanted.hue)
            expect(actual.saturation).toBe(1)
            expect(actual.lightness).toBe(0.5)
            expect(document.activeElement).toBe(wrapper.vm.$refs.hueCursor)
        })

        it('follows the mouse until the button is released', () => {
            mountShape('#ff0000')
            fire('mousemove', { clientX: 100, clientY: 195 })
            expect(getLast()).toBeUndefined()

            wrapper.find(hueArea).trigger('mousedown')
            fire('mousemove', { clientX: 100, clientY: 195 })
            expect(getHex()).toBe('#00ffff')

            fire('mouseup')
            fire('mousemove', { clientX: 100, clientY: 5 })
            expect(getHex()).toBe('#00ffff')
        })

        it('follows a finger', () => {
            mountShape('#ff0000')
            wrapper.find(hueArea).trigger('touchstart', {
                touches: [{ clientX: 100, clientY: 5 }]
            })
            fire('touchmove', { touches: [{ clientX: 100, clientY: 195 }] })
            fire('touchend')

            expect(getHex()).toBe('#00ffff')
            expect(document.activeElement).toBe(wrapper.vm.$refs.hueCursor)
        })

        it('picks the hue and the color that were tapped', () => {
            mountShape('#ff0000')
            wrapper.find(hueArea).trigger('touchstart', {
                touches: [{ clientX: 5, clientY: 100 }]
            })
            fire('touchend')
            expect(getLast().hue).toBe(270)
            expect(wrapper.vm.hue).toBe(270)

            const { saturation } = wrapper.vm
            wrapper.find(slArea).trigger('touchstart', {
                touches: [{ clientX: 100, clientY: 100 }]
            })
            fire('touchend')
            expect(wrapper.vm.saturation).toBeLessThan(saturation)
            expect(document.activeElement).toBe(wrapper.vm.$refs.slCursor)
        })

        it('changes the hue with the keyboard', () => {
            mountShape('#ff0000')
            const steps = [
                ['ArrowRight', 1],
                ['ArrowUp', 2],
                ['ArrowLeft', 1],
                ['ArrowDown', 0],
                ['ArrowDown', 359],
                ['ArrowUp', 0],
                ['PageUp', 60],
                ['PageUp', 120],
                ['ArrowDown', 119],
                ['PageDown', 60],
                ['PageDown', 0],
                ['End', 359],
                ['Home', 0]
            ]
            steps.forEach(([key, expected]) => {
                press('.hue-range-thumb', key)
                const value = Number(wrapper.find('.hue-range-thumb').attributes('aria-valuenow'))
                expect([key, value]).toEqual([key, expected])
            })
            expect(wrapper.emitted().input).toHaveLength(steps.length)
        })

        it('keeps the hue for colors that have none', () => {
            jest.useFakeTimers()
            mountShape('#0000ff')
            wrapper.setProps({ value: Color.parse('#808080') })
            jest.advanceTimersByTime(200)

            expect(wrapper.vm.saturation).toBe(0)
            expect(wrapper.vm.hue).toBe(240)
        })

        it('focuses the thumb of the area that was dragged', () => {
            mountShape('#ff0000')
            wrapper.find(slArea).trigger('mousedown')
            fire('mouseup')

            expect(document.activeElement).toBe(wrapper.vm.$refs.slCursor)
        })

        it('shows a new value after a short delay', () => {
            jest.useFakeTimers()
            mountShape('#ff0000')
            wrapper.setProps({ value: Color.parse('#4040bf') })
            expect(wrapper.vm.hue).toBe(0)

            jest.advanceTimersByTime(200)
            expect([wrapper.vm.hue, wrapper.vm.saturation, wrapper.vm.lightness])
                .toEqual([240, 0.5, 0.5])
        })

        it('stops listening when destroyed', () => {
            mountShape('#ff0000')
            wrapper.find(hueArea).trigger('mousedown')
            wrapper.destroy()
            fire('mousemove', { clientX: 100, clientY: 195 })

            expect(getLast()).toBeUndefined()
        })

        it('changes the saturation and lightness with the keyboard', () => {
            mountShape('#bf4040')
            // The arrows follow the shape: the square has the saturation on the horizontal axis
            const keys = name === 'square'
                ? { saturate: 'ArrowRight', desaturate: 'ArrowLeft', lighten: 'ArrowUp', darken: 'ArrowDown' }
                : { saturate: 'ArrowUp', desaturate: 'ArrowDown', lighten: 'ArrowLeft', darken: 'ArrowRight' }
            const getState = () => [wrapper.vm.saturation, wrapper.vm.lightness]
                .map((value) => Math.round(value * 100))
            const steps = [
                [keys.saturate, [51, 50]],
                [keys.desaturate, [50, 50]],
                [keys.lighten, [50, 51]],
                [keys.darken, [50, 50]],
                // As light or dark as the saturation allows
                ['Home', [50, 75]],
                ['End', [50, 25]],
                // Full saturation only exists at medium lightness
                ['PageUp', [100, 50]],
                ['PageDown', [0, 50]]
            ]
            steps.forEach(([key, expected]) => {
                press('.sl-range-thumb', key)
                expect([key, getState()]).toEqual([key, expected])
            })
            expect(wrapper.emitted().input).toHaveLength(steps.length)

            press('.sl-range-thumb', 'Tab')
            expect(wrapper.emitted().input).toHaveLength(steps.length)
        })
    })

    it.each([
        ['gray', 20, 100, 0, 0.5],
        ['the pure color', 180, 100, 1, 0.5],
        ['white', 20, 20, 0, 1],
        ['black', 20, 180, 0, 0]
    ])('picks %s in the square', (name, x, y, saturation, lightness) => {
        mountPart(Square, { value: Color.parse('#ff0000') })
        click('.colorpicker-square-slider-sl', x, y)

        expect(wrapper.vm.saturation).toBeCloseTo(saturation)
        expect(wrapper.vm.lightness).toBeCloseTo(lightness)
    })

    it.each([
        ['the pure color', 100, 20, '#ff0000'],
        ['white', 0, 140, '#ffffff'],
        ['black', 200, 140, '#000000'],
        // Outside of the triangle
        ['the nearest color', 100, 0, '#ff0000']
    ])('picks %s in the triangle', (name, x, y, expected) => {
        mountPart(Triangle, { value: Color.parse('#ff0000') })
        click('.colorpicker-triangle-slider-sl path + path', x, y)

        expect(getHex()).toBe(expected)
    })

    it('turns the triangle with the hue', () => {
        mountPart(Triangle, { value: Color.parse('#00ff00') })
        // At a hue of 120 degrees, white is at the top and the pure color at the bottom right
        click('.colorpicker-triangle-slider-sl path + path', 100, 20)
        expect(getHex()).toBe('#ffffff')

        click('.colorpicker-triangle-slider-sl path + path', 169, 140)
        expect(getLast().hue).toBe(120)
        expect(getLast().saturation).toBeCloseTo(1, 1)
    })

    describe('Colorpicker', () => {
        // Nested fields need the global component
        const localVue = createLocalVue()
        localVue.component(BField.name, BField)

        const mountPicker = (propsData, options) => {
            wrapper = mount(BColorpicker, {
                localVue,
                propsData: { value: '#ff0000', ...propsData },
                attachToDocument: true,
                ...options
            })
        }

        it('shows the chosen representation, and the alpha slider only with alpha', () => {
            mountPicker({ inline: true })
            expect(wrapper.find(Triangle).exists()).toBe(true)
            expect(wrapper.find(AlphaSlider).exists()).toBe(false)

            wrapper.setProps({ representation: 'square', alpha: true })
            expect(wrapper.find(Triangle).exists()).toBe(false)
            expect(wrapper.find(Square).exists()).toBe(true)
            expect(wrapper.find(AlphaSlider).exists()).toBe(true)
        })

        it('keeps the transparency when another color is picked', () => {
            mountPicker({ inline: true, alpha: true, value: '#ff000080' })
            wrapper.find(Triangle).vm.$emit('input', Color.parse('#0000ff'))

            expect(getLast().toString('hexa')).toBe('#0000ff80')
        })

        it('keeps the color when the transparency changes', () => {
            mountPicker({ inline: true, alpha: true })
            wrapper.find(AlphaSlider).vm.$emit('input', 51)

            expect(getLast().toString('hexa')).toBe('#ff000033')
        })

        it('has inputs for red, green and blue', () => {
            mountPicker({ inline: true, value: '#102030' })
            const inputs = wrapper.findAll('input')
            expect(inputs.wrappers.map(({ element }) => element.value)).toEqual(['16', '32', '48'])

            inputs.at(1).setValue('255')
            expect(getHex()).toBe('#10ff30')
        })

        it('updates when the value changes', () => {
            mountPicker()
            expect(wrapper.find('.color-name').text()).toBe('#ff0000')

            wrapper.setProps({ value: '#00ff00' })
            expect(wrapper.find('.color-name').text()).toBe('#00ff00')

            wrapper.setProps({ value: { red: 0, green: 0, blue: 255, alpha: 255 } })
            expect(wrapper.find('.color-name').text()).toBe('#0000ff')
        })

        it('has a button text that is readable on the color', () => {
            mountPicker({ value: '#ffff00' })
            expect(wrapper.vm.triggerStyle.color).toBe('#000000')

            wrapper.setProps({ value: '#0000ff' })
            expect(wrapper.vm.triggerStyle.color).toBe('#FFFFFF')
        })

        it('uses the color formatter', () => {
            mountPicker({ colorFormatter: (color) => color.toString('rgb') })
            expect(wrapper.find('.color-name').text()).toBe('rgb(255, 0, 0)')
        })

        it('starts with an empty color when the value cannot be read', () => {
            mountPicker({ value: 'no color' })
            expect(wrapper.vm.computedValue.toString('hexa')).toBe('#00000000')
        })

        it('opens and closes with the button and toggle()', async () => {
            mountPicker()
            wrapper.find('button').trigger('click')
            await wrapper.vm.$nextTick()
            expect(wrapper.emitted()['active-change']).toEqual([[true]])

            wrapper.vm.toggle()
            await wrapper.vm.$nextTick()
            expect(wrapper.emitted()['active-change']).toEqual([[true], [false]])
            expect(wrapper.emitted().blur).toHaveLength(1)
        })

        it('does not open when disabled', () => {
            mountPicker({ disabled: true })
            wrapper.vm.toggle()

            expect(wrapper.emitted()['active-change']).toBeUndefined()
        })

        it('passes the color to the footer', () => {
            mountPicker({ inline: true }, {
                scopedSlots: { footer: '<p class="custom">{{ props.color.toString("hex") }}</p>' }
            })
            expect(wrapper.find('.custom').text()).toBe('#ff0000')
            expect(wrapper.find('input').exists()).toBe(false)
        })
    })
})
