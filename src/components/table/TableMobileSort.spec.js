import { mount, shallowMount } from '@vue/test-utils'
import BTableMobileSort from '@components/table/TableMobileSort'

let wrapper

describe('BTableMobileSort', () => {
    beforeEach(() => {
        wrapper = shallowMount(BTableMobileSort, {sync: false})
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BTableMobileSort')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    describe('showPlaceholder', () => {
        it('is true if there are no columns', () => {
            expect(wrapper.vm.showPlaceholder).toBeTruthy()
        })
    })

    it('set mobileSort value when currentSortColumn is changed', (done) => {
        wrapper.setProps({currentSortColumn: 'val'})
        wrapper.vm.$nextTick(() => {
            expect(wrapper.vm.mobileSort).toEqual(wrapper.vm.currentSortColumn)
            done()
        })
    })

    it('emit sort event with mobileSort value when sort is called', () => {
        wrapper.vm.mobileSort = 'val'
        wrapper.vm.sort()
        const valueEmitted = wrapper.emitted()['sort'][0]
        expect(valueEmitted).toContainEqual(wrapper.vm.mobileSort)
    })

    it.each([false, true])('names its controls and does not submit forms (multiple: %s)', (sortMultiple) => {
        const column = { field: 'name', label: 'Name', sortable: true }
        const wrapper = mount(BTableMobileSort, {
            propsData: {
                columns: [column],
                currentSortColumn: column,
                sortMultiple,
                sortMultipleData: [{ field: 'name' }],
                ariaSortByLabel: 'By',
                ariaSortDirectionLabel: 'Direction',
                ariaRemoveSortLabel: 'Remove'
            }
        })
        const buttons = wrapper.findAll('button').wrappers

        expect(wrapper.find('select').attributes('aria-label')).toBe('By')
        expect(buttons.map((button) => button.attributes('aria-label')))
            .toEqual(sortMultiple ? ['Direction', 'Remove'] : ['Direction'])
        buttons.forEach((button) => expect(button.attributes('type')).toBe('button'))
    })
})
