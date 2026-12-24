import Vue from 'vue'
import { shallowMount } from '@vue/test-utils'
import BDialog from '@components/dialog/Dialog'
import config, {setOptions} from '@utils/config'

let wrapper

describe('BDialog', () => {
    // Shared with the specs that run later in the same process
    const { focus } = HTMLElement.prototype

    beforeAll(() => {
        HTMLElement.prototype.focus = jest.fn()
    })

    afterAll(() => {
        HTMLElement.prototype.focus = focus
    })

    beforeEach(() => {
        wrapper = shallowMount(BDialog, {
            attachToDocument: true
        })
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BDialog')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('gives focus to the input element if it contains one', (done) => {
        wrapper.setProps({ hasInput: true })
        wrapper.vm.$nextTick(() => {
            expect(wrapper.vm.$refs.input.focus).toHaveBeenCalled()
            done()
        })
    })

    it('manage default config props values', () => {
        setOptions(Object.assign(config, {
            defaultDialogConfirmText: 'foo',
            defaultDialogCancelText: 'bar'
        }))
        wrapper = shallowMount(BDialog)

        expect(wrapper.vm.confirmText).toEqual(config.defaultDialogConfirmText)
        expect(wrapper.vm.cancelText).toEqual(config.defaultDialogCancelText)
    })

    it('manage props validator', () => {
        const ariaRole = wrapper.vm.$options.props.ariaRole

        expect(ariaRole.type).toBe(String)
        expect(ariaRole.validator && ariaRole.validator('d')).toBeFalsy()
        expect(ariaRole.validator && ariaRole.validator('dialog')).toBeTruthy()
        expect(ariaRole.validator && ariaRole.validator('alertdialog')).toBeTruthy()
    })

    it('manage icons', () => {
        wrapper.setProps({ type: 'is-info' })
        expect(wrapper.vm.iconByType).toBe('information')

        wrapper.setProps({ type: 'is-success' })
        expect(wrapper.vm.iconByType).toBe('check-circle')

        wrapper.setProps({ type: 'is-warning' })
        expect(wrapper.vm.iconByType).toBe('alert')

        wrapper.setProps({ type: 'is-danger' })
        expect(wrapper.vm.iconByType).toBe('alert-circle')

        wrapper.setProps({ type: 'is-primary' })
        expect(wrapper.vm.iconByType).toBeNull()
    })

    it('manage icons with compound types such as "is-danger is-light"', () => {
        wrapper.setProps({ type: 'is-danger is-light' })
        expect(wrapper.vm.iconByType).toBe('alert-circle')

        wrapper.setProps({ type: 'is-light is-info' })
        expect(wrapper.vm.iconByType).toBe('information')

        wrapper.setProps({ type: 'is-primary is-light' })
        expect(wrapper.vm.iconByType).toBeNull()
    })

    it('renders the type icon with has-icon and a compound type', (done) => {
        wrapper.setProps({ type: 'is-warning is-light', hasIcon: true })
        wrapper.vm.$nextTick(() => {
            expect(wrapper.find('.media-left').exists()).toBe(true)
            done()
        })
    })

    it('close on confirm', () => {
        wrapper.setProps({ onConfirm: jest.fn() })
        wrapper.vm.confirm()
        expect(wrapper.vm.isActive).toBeFalsy()
        expect(wrapper.vm.onConfirm).toHaveBeenCalled()
    })

    it('async confirm and keep Loading state', async () => {
        wrapper.setProps({
            onConfirm: jest.fn((confirmValue, { startLoading }) => {
                startLoading()
                expect(wrapper.vm.isLoading).toBeTruthy()
            }),
            closeOnConfirm: false
        })
        expect(wrapper.vm.isLoading).toBeFalsy()
        wrapper.vm.confirm()
        expect(wrapper.vm.isLoading).toBeTruthy()
        expect(wrapper.vm.onConfirm).toHaveBeenCalled()
    })

    it('async confirm and close Loading state', async () => {
        wrapper.setProps({
            onConfirm: jest.fn((confirmValue, { startLoading, cancelLoading }) => {
                startLoading()
                expect(wrapper.vm.isLoading).toBeTruthy()
                cancelLoading()
            }),
            closeOnConfirm: false
        })
        expect(wrapper.vm.isLoading).toBeFalsy()
        wrapper.vm.confirm()
        expect(wrapper.vm.isLoading).toBeFalsy()
        expect(wrapper.vm.onConfirm).toHaveBeenCalled()
    })

    it('closeOnConfirm prop equals false', () => {
        wrapper.setProps({ onConfirm: jest.fn(), closeOnConfirm: false })
        wrapper.vm.confirm()
        expect(wrapper.vm.isActive).toBeTruthy()
        expect(wrapper.vm.onConfirm).toHaveBeenCalled()
    })

    it('can be closed right after it opens', async () => {
        const { errorHandler } = Vue.config
        const onError = Vue.config.errorHandler = jest.fn()
        const Dialog = Vue.extend(BDialog)
        const dialog = new Dialog({ el: document.createElement('div') })
        dialog.close()
        await dialog.$nextTick()
        Vue.config.errorHandler = errorHandler

        expect(onError).not.toHaveBeenCalled()
    })
})
