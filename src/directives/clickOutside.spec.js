import { mount, createLocalVue } from '@vue/test-utils'
import clickOutside from './clickOutside'

const localVue = createLocalVue()

const Host = {
    directives: { clickOutside },
    template: '<div v-click-outside="onClickOutside"></div>',
    methods: {
        onClickOutside() {}
    }
}

describe('v-click-outside', () => {
    it('removes its instance record when unbound', () => {
        const before = clickOutside.instances.length
        const wrappers = []
        for (let i = 0; i < 5; i++) {
            wrappers.push(mount(Host, { localVue, attachToDocument: true }))
        }
        expect(clickOutside.instances.length).toBe(before + 5)

        wrappers.forEach((wrapper) => wrapper.destroy())

        expect(clickOutside.instances.length).toBe(before)
    })

    it('stops calling the handler after unbind', () => {
        const handler = jest.fn()
        const wrapper = mount({
            directives: { clickOutside },
            template: '<div v-click-outside="handler"></div>',
            data: () => ({ handler })
        }, { localVue, attachToDocument: true })

        document.body.click()
        expect(handler).toHaveBeenCalledTimes(1)

        wrapper.destroy()
        document.body.click()
        expect(handler).toHaveBeenCalledTimes(1)
    })
})
