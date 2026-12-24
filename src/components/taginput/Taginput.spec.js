import { shallowMount, mount } from '@vue/test-utils'
import BTaginput from '@components/taginput/Taginput'
import BTag from '@components/tag/Tag'

describe('BTaginput', () => {
    it('is called', () => {
        const wrapper = shallowMount(BTaginput)
        expect(wrapper.name()).toBe('BTaginput')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        const wrapper = shallowMount(BTaginput)
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('no display counter when hasCounter property set for false', () => {
        const wrapper = shallowMount(BTaginput, {
            propsData: { maxlength: 100 }
        })
        expect(wrapper.find('small.counter').exists()).toBeTruthy()

        wrapper.setProps({ hasCounter: false })
        expect(wrapper.find('small.counter').exists()).toBeFalsy()
    })

    it('should send close-type prop to BTag component properly', () => {
        const value = ['Test Value']
        const closeType = 'is-danger'
        const wrapper = shallowMount(BTaginput, {
            propsData: { value, closeType }
        })
        const Tag = wrapper.find(BTag)
        expect(Tag.attributes('closetype')).toBe(closeType)
    })

    it('names the delete buttons of its tags for screen readers', () => {
        const wrapper = mount(BTaginput, {
            propsData: { value: ['Test Value'] }
        })
        const label = () => wrapper.find('.tag .delete').attributes('aria-label')

        expect(label()).toBe('Remove')
        wrapper.setProps({ ariaCloseLabel: 'Custom label' })
        expect(label()).toBe('Custom label')
    })

    it('should listen Autocomplete events', async () => {
        let firedHeader = false
        let firedFooter = false
        const wrapper = mount(BTaginput, {
            propsData: {
                autocomplete: true,
                iconRight: 'close-circle',
                iconRightClickable: true,
                selectableHeader: true,
                selectableFooter: true,
                data: ['Frank', 'Eddy', 'Howard']
            },
            slots: {
                header: '<h1>SLOT HEADER</h1>',
                footer: '<h1>SLOT FOOTER</h1>'
            },
            listeners: {
                'icon-right-click': () => {
                    wrapper.vm.tags = []
                },
                'select-header': () => {
                    firedHeader = true
                },
                'select-footer': () => {
                    firedFooter = true
                }
            }
        })

        const $input = wrapper.find('.taginput.control input')
        const $iconRight = wrapper.find('.icon.is-right')
        const $dropdownItemHeader = wrapper.find('.dropdown-item.dropdown-header')
        const $dropdownItemFooter = wrapper.find('.dropdown-item.dropdown-footer')

        $input.trigger('focus')
        $input.setValue('Frank')
        await wrapper.vm.$nextTick()

        $input.trigger('keydown', {'key': 'Down'})
        $input.trigger('keydown', {'key': 'Down'})
        $input.trigger('keydown', {'key': 'Enter'})
        await wrapper.vm.$nextTick()

        expect(wrapper.vm.tags).toHaveLength(1)

        $iconRight.trigger('click')
        await wrapper.vm.$nextTick()

        $dropdownItemHeader.trigger('click')
        $dropdownItemFooter.trigger('click')

        expect(wrapper.vm.tags).toHaveLength(0)
        expect(firedHeader).toBeTruthy()
        expect(firedFooter).toBeTruthy()
    })
})

describe('BTaginput with autocomplete, allow-new and select-on-click-outside', () => {
    let wrapper

    const factory = (propsData = {}) => mount(BTaginput, {
        attachToDocument: true,
        propsData: Object.assign({
            autocomplete: true,
            allowNew: true,
            keepFirst: true,
            selectOnClickOutside: true,
            data: []
        }, propsData)
    })

    // type text, then leave the field by clicking somewhere else
    const typeAndClickOutside = async (text, data) => {
        const input = wrapper.find('input')
        input.trigger('focus')
        input.setValue(text)
        await wrapper.vm.$nextTick()
        if (data) {
            wrapper.setProps({ data })
            await wrapper.vm.$nextTick()
            await wrapper.vm.$nextTick()
            await wrapper.vm.$nextTick()
        }
        input.trigger('blur')
        document.body.click()
        await wrapper.vm.$nextTick()
    }

    afterEach(() => {
        wrapper.destroy()
    })

    it('adds the typed text as a new tag when nothing matches', async () => {
        wrapper = factory()
        await typeAndClickOutside('Zed')
        expect(wrapper.vm.tags).toEqual(['Zed'])
        expect(wrapper.emitted().add).toEqual([['Zed']])
    })

    it('selects the first match, and does not also add the typed text', async () => {
        wrapper = factory()
        await typeAndClickOutside('Fr', ['Frank'])
        expect(wrapper.vm.tags).toEqual(['Frank'])
    })

    it('does not add the typed text without allow-new', async () => {
        wrapper = factory({ allowNew: false })
        await typeAndClickOutside('Zed')
        expect(wrapper.vm.tags).toEqual([])
    })

    it('does not add the typed text without select-on-click-outside', async () => {
        wrapper = factory({ selectOnClickOutside: false })
        await typeAndClickOutside('Zed')
        expect(wrapper.vm.tags).toEqual([])
    })

    it('does not add the typed text when clicking inside the taginput', async () => {
        wrapper = factory()
        const input = wrapper.find('input')
        input.trigger('focus')
        input.setValue('Zed')
        await wrapper.vm.$nextTick()
        input.trigger('blur')
        wrapper.find('.taginput-container').element.click()
        await wrapper.vm.$nextTick()
        expect(wrapper.vm.tags).toEqual([])
    })
})
