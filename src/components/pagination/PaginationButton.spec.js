import { shallowMount } from '@vue/test-utils'
import BPaginationButton from '@components/pagination/PaginationButton'

let wrapper
let page = 5
let defaultProps = {
    page: {
        number: page,
        isCurrent: false,
        click: jest.fn(),
        disabled: false,
        class: '',
        'aria-label': ''
    }
}

describe('BPagination', () => {
    beforeEach(() => {
        wrapper = shallowMount(BPaginationButton, {
            propsData: defaultProps
        })
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BPaginationButton')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('reacts to Space like a button', () => {
        const press = (tag) => {
            const click = jest.fn()
            const wrapper = shallowMount(BPaginationButton, {
                propsData: { tag, page: { ...defaultProps.page, click } }
            })
            const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
            wrapper.element.dispatchEvent(event)
            return [click.mock.calls.length, event.defaultPrevented]
        }

        // prevents the default so that Space does not scroll the page
        expect(press('a')).toEqual([1, true])
        // the browser already clicks native buttons
        expect(press('button')).toEqual([0, false])
    })

    it('returns href as expected', () => {
        expect(wrapper.vm.href).toBe('#')

        wrapper.setProps({ tag: 'button' })
        expect(wrapper.vm.href).toBeUndefined()
    })
})
