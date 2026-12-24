import { shallowMount } from '@vue/test-utils'
import BUpload from '@components/upload/Upload'

let wrapper

describe('BUpload', () => {
    beforeEach(() => {
        wrapper = shallowMount(BUpload)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BUpload')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it.each([
        ['image/svg+xml', 'image/svg+xml', true],
        ['image/svg+xml', 'image/png', false],
        ['image/*', 'image/svg+xml', true],
        ['*/*', 'image/png', true],
        ['*/*', '', true],
        ['*', 'image/png', true]
    ])('checks accept="%s" against a file of type "%s"', (accept, type, isAccepted) => {
        wrapper.setProps({ accept })
        expect(wrapper.vm.checkType(new File(['a'], 'a', { type }))).toBe(isAccepted)
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    describe('selecting files', () => {
        const png = new File(['a'], 'a.png', { type: 'image/png' })
        const jpg = new File(['b'], 'B.JPG', { type: 'image/jpeg' })
        const txt = new File(['c'], 'c.txt', { type: 'text/plain' })

        const mountUpload = (propsData) => {
            wrapper = shallowMount(BUpload, { propsData })
            // Like a parent with v-model
            wrapper.vm.$on('input', (value) => {
                if (value !== wrapper.props().value) wrapper.setProps({ value })
            })
        }
        const select = (...files) => {
            const input = wrapper.find('input')
            Object.defineProperty(input.element, 'files', { value: files, configurable: true })
            input.trigger('change')
        }
        const drop = (...files) =>
            wrapper.find('.upload-draggable').trigger('drop', { dataTransfer: { files } })
        const getInputs = () => (wrapper.emitted().input || []).map(([value]) => value)

        it('emits the selected file', () => {
            mountUpload()
            select(png)
            expect(getInputs()).toEqual([png])
        })

        it('keeps the file when the file dialog is cancelled', () => {
            mountUpload({ value: png })
            select()
            // The value is unchanged
            getInputs().forEach((value) => expect(value).toBe(png))
        })

        it('clears the file when the file dialog is cancelled with native', () => {
            mountUpload({ value: png, native: true })
            select()
            expect(getInputs()).toEqual([null])
        })

        it('adds to the selected files with multiple', () => {
            mountUpload({ multiple: true })
            select(png)
            select(jpg, txt)
            expect(wrapper.props().value).toEqual([png, jpg, txt])
        })

        it('replaces the selected files with multiple and native', () => {
            mountUpload({ multiple: true, native: true })
            select(png)
            select(jpg, txt)
            expect(wrapper.props().value).toEqual([jpg, txt])
        })

        it.each([
            ['image/png', true],
            ['image/*', true],
            ['.png', true],
            ['.PNG', true],
            ['text/plain, .png', true],
            ['.jpg', false],
            ['text/*', false]
        ])('checks a PNG file against accept="%s"', (accept, isAccepted) => {
            mountUpload({ accept })
            select(png)
            expect(getInputs()).toEqual(isAccepted ? [png] : [])
            expect(wrapper.emitted().invalid).toEqual(isAccepted ? undefined : [[]])
        })

        it('only adds the accepted files with multiple', () => {
            mountUpload({ multiple: true, accept: '.png,.jpg' })
            select(png, txt, jpg)
            expect(wrapper.props().value).toEqual([png, jpg])
            expect(wrapper.emitted().invalid).toHaveLength(1)

            select(txt)
            expect(getInputs()).toHaveLength(1)
        })

        it('removes the previous file when the new one is not accepted', () => {
            mountUpload({ value: png, accept: 'image/*' })
            select(txt)
            expect(getInputs()).toEqual([null])
        })

        it('marks the drop area while a file is over it', () => {
            mountUpload({ dragDrop: true })
            const area = wrapper.find('.upload-draggable')
            area.trigger('dragenter')
            expect(area.classes()).toContain('is-hovered')
            area.trigger('dragleave')
            expect(area.classes()).not.toContain('is-hovered')
            area.trigger('dragover')
            drop(png)
            expect(area.classes()).not.toContain('is-hovered')
        })

        it('emits a dropped file, and ignores several without multiple', () => {
            mountUpload({ dragDrop: true })
            drop(png, jpg)
            expect(getInputs()).toEqual([])
            drop(jpg)
            expect(getInputs()).toEqual([jpg])
        })

        it.each(['disabled', 'loading'])('ignores dropped files while %s', (prop) => {
            mountUpload({ dragDrop: true, [prop]: true })
            wrapper.find('.upload-draggable').trigger('dragenter')
            expect(wrapper.find('.is-hovered').exists()).toBe(false)
            drop(png)
            expect(getInputs()).toEqual([])
        })
    })
})
