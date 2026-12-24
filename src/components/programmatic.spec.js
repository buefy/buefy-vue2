import Vue from 'vue'
import Dialog from '@components/dialog'
import Loading from '@components/loading'
import Modal from '@components/modal'
import Toast from '@components/toast'
import config, { setOptions } from '@utils/config'

// The components behind `this.$buefy.<name>`, which live outside the app
describe('Programmatic components', () => {
    const { insertAdjacentElement } = HTMLElement.prototype
    const defaultOptions = { ...config }
    let buefy
    let opened

    const open = (component) => {
        opened.push(component)
        return component
    }
    const find = (selector) => document.body.querySelector(selector)
    const pressEscape = () =>
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))
    // Longer than the closing animation
    const waitForRemoval = () => jest.advanceTimersByTime(200)

    beforeAll(() => {
        // Missing in the jsdom version of Jest 23
        HTMLElement.prototype.insertAdjacentElement = function (position, element) {
            return this.insertBefore(element, this.firstChild)
        }
        const plugins = [Dialog, Loading, Modal, Toast]
        plugins.forEach((plugin) => Vue.use(plugin))
        buefy = Vue.prototype.$buefy
    })

    afterAll(() => {
        HTMLElement.prototype.insertAdjacentElement = insertAdjacentElement
    })

    beforeEach(() => {
        jest.useFakeTimers()
        opened = []
    })

    afterEach(() => {
        opened.forEach((component) => component.$destroy())
        document.body.innerHTML = ''
        setOptions(defaultOptions)
        jest.useRealTimers()
    })

    describe('dialog', () => {
        const getButtons = () => Array.from(document.body.querySelectorAll('.dialog button'))
        const getLabels = () => getButtons().map((button) => button.textContent.trim())

        it('alert shows a message with one button', async () => {
            const dialog = open(buefy.dialog.alert('Hello'))
            await Vue.nextTick()

            expect(find('.dialog .media-content').textContent.trim()).toBe('Hello')
            expect(getLabels()).toEqual(['OK'])
            pressEscape()
            expect(dialog.isActive).toBe(true)

            getButtons()[0].click()
            waitForRemoval()
            expect(dialog._isDestroyed).toBe(true)
            expect(document.body.children).toHaveLength(0)
        })

        it('confirm calls onConfirm or onCancel', async () => {
            const params = { message: 'Sure?', onConfirm: jest.fn(), onCancel: jest.fn() }

            const confirmed = open(buefy.dialog.confirm({ ...params }))
            await Vue.nextTick()
            expect(getLabels()).toEqual(['Cancel', 'OK'])
            getButtons()[1].click()
            waitForRemoval()
            expect(params.onConfirm).toHaveBeenCalledWith('', confirmed)
            expect(params.onCancel).not.toHaveBeenCalled()

            const cancelled = open(buefy.dialog.confirm({ ...params }))
            await Vue.nextTick()
            getButtons()[0].click()
            waitForRemoval()
            expect(params.onConfirm).toHaveBeenCalledTimes(1)
            expect(params.onCancel).toHaveBeenCalledTimes(1)
            expect(cancelled._isDestroyed).toBe(true)
        })

        it('prompt passes the entered text to onConfirm', async () => {
            const onConfirm = jest.fn()
            const dialog = open(buefy.dialog.prompt({
                message: 'Name?',
                inputAttrs: { value: 'Ann', maxlength: 10 },
                onConfirm
            }))
            await Vue.nextTick()

            const input = find('.dialog input')
            expect(input.value).toBe('Ann')
            expect(input.getAttribute('maxlength')).toBe('10')
            expect(document.activeElement).toBe(input)

            input.value = 'Bob'
            input.dispatchEvent(new Event('input'))
            getButtons()[1].click()
            expect(onConfirm).toHaveBeenCalledWith('Bob', dialog)
        })

        it('prompt stays open while the input is invalid', async () => {
            const onConfirm = jest.fn()
            const dialog = open(buefy.dialog.prompt({ message: 'Name?', onConfirm }))
            await Vue.nextTick()

            getButtons()[1].click()
            await Vue.nextTick()
            expect(onConfirm).not.toHaveBeenCalled()
            expect(dialog.isActive).toBe(true)
        })

        it.each([
            ['confirmed', 1, 'Ann'],
            ['cancelled', 0, false]
        ])('resolves a promise when %s, with default-programmatic-promise', async (name, index, result) => {
            setOptions({ ...defaultOptions, defaultProgrammaticPromise: true })
            const promise = buefy.dialog.prompt({ message: 'Name?', inputAttrs: { value: 'Ann' } })
            await Vue.nextTick()
            getButtons()[index].click()

            const resolved = await promise
            open(resolved.dialog)
            expect(resolved.result).toBe(result)
        })
    })

    describe('loading', () => {
        it('covers the page until it is closed', () => {
            const loading = open(buefy.loading.open())
            expect(loading.$el.parentNode).toBe(document.body)
            expect(loading.isActive).toBe(true)
            expect(loading.displayInFullPage).toBe(true)

            loading.close()
            waitForRemoval()
            expect(loading._isDestroyed).toBe(true)
            expect(document.body.children).toHaveLength(0)
        })

        it('covers only its container', () => {
            const container = document.body.appendChild(document.createElement('div'))
            const loading = open(buefy.loading.open({ container }))

            expect(loading.$el.parentNode).toBe(container)
            expect(loading.displayInFullPage).toBe(false)
        })

        it('is cancelled with Escape only with can-cancel', () => {
            const onCancel = jest.fn()
            const fixed = open(buefy.loading.open({ onCancel }))
            pressEscape()
            expect(fixed.isActive).toBe(true)
            expect(onCancel).not.toHaveBeenCalled()

            const cancellable = open(buefy.loading.open({ canCancel: true, onCancel }))
            pressEscape()
            expect(cancellable.isActive).toBe(false)
            expect(onCancel).toHaveBeenCalledTimes(1)
        })
    })

    describe('modal', () => {
        it('shows HTML content, and is removed after Escape', async () => {
            const onCancel = jest.fn()
            const modal = open(buefy.modal.open({ content: '<b>Hello</b>', onCancel }))
            await Vue.nextTick()
            expect(find('.modal .modal-content b').textContent).toBe('Hello')

            pressEscape()
            waitForRemoval()
            expect(onCancel).toHaveBeenCalledWith('escape')
            expect(modal._isDestroyed).toBe(true)
            expect(find('.modal')).toBeNull()
        })

        it('accepts the content as its only argument', async () => {
            open(buefy.modal.open('Hello'))
            await Vue.nextTick()
            expect(find('.modal .modal-content').textContent.trim()).toBe('Hello')
        })

        it('shows a component with props and events, which can close it', async () => {
            const saved = jest.fn()
            const parent = open(new Vue())
            const modal = open(buefy.modal.open({
                parent,
                component: {
                    props: ['name'],
                    render(h) {
                        return h('button', {
                            on: {
                                click: () => {
                                    this.$emit('saved', this.name)
                                    this.$emit('close')
                                }
                            }
                        }, this.name)
                    }
                },
                props: { name: 'Ann' },
                events: { saved }
            }))
            await Vue.nextTick()
            expect(modal.$parent).toBe(parent)

            const button = find('.modal .modal-content button')
            expect(button.textContent).toBe('Ann')
            button.click()
            waitForRemoval()
            expect(saved).toHaveBeenCalledWith('Ann')
            expect(modal._isDestroyed).toBe(true)
        })
    })

    describe('toast', () => {
        it('shows a message and closes after its duration', () => {
            const toast = open(buefy.toast.open({ message: 'Saved', duration: 1000 }))
            const onClose = jest.fn()
            toast.$on('close', onClose)
            expect(find('.notices.is-top .toast').textContent.trim()).toBe('Saved')

            jest.advanceTimersByTime(999)
            expect(onClose).not.toHaveBeenCalled()
            jest.advanceTimersByTime(1)
            expect(onClose).toHaveBeenCalledTimes(1)
            waitForRemoval()
            expect(toast._isDestroyed).toBe(true)
            expect(find('.toast')).toBeNull()
        })

        it('uses the default position and duration', () => {
            setOptions({
                ...defaultOptions,
                defaultToastPosition: 'is-bottom',
                defaultToastDuration: 5000
            })
            const toast = open(buefy.toast.open('Saved'))

            expect(find('.notices.is-bottom .toast').textContent.trim()).toBe('Saved')
            jest.advanceTimersByTime(4999)
            expect(toast.isActive).toBe(true)
            jest.advanceTimersByTime(1)
            expect(toast.isActive).toBe(false)
        })

        it('stays while indefinite', () => {
            const toast = open(buefy.toast.open({ message: 'Saved', indefinite: true }))
            jest.advanceTimersByTime(60000)
            expect(toast.isActive).toBe(true)
            toast.close()
            expect(toast.isActive).toBe(false)
        })
    })

    it.each([
        ['dialog', 'confirm', 'message', '.dialog .media-content'],
        ['modal', 'open', 'content', '.modal .modal-content'],
        ['toast', 'open', 'message', '.toast']
    ])('%s accepts an array of nodes', async (name, method, option, selector) => {
        const node = new Vue().$createElement('i', 'Hello')
        open(buefy[name][method]({ [option]: [node] }))
        await Vue.nextTick()
        expect(find(`${selector} i`).textContent).toBe('Hello')
    })
})
