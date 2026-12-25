import Vue from 'vue'
import { mount } from '@vue/test-utils'
import BTable from '@components/table/Table'
import { setVueInstance } from '@utils/config'

describe('BTable interaction', () => {
    setVueInstance(Vue)

    const data = [
        { id: 1, name: 'Ann' },
        { id: 2, name: 'Bob' },
        { id: 3, name: 'Cid' },
        { id: 4, name: 'Dan' }
    ]
    const columns = [
        { field: 'id', label: 'ID' },
        { field: 'name', label: 'Name' }
    ]
    let wrapper

    const mountTable = (propsData, options) => {
        wrapper = mount(BTable, { propsData: { columns, data, ...propsData }, ...options })
    }
    const getRow = (index) => wrapper.findAll('tbody tr').at(index)
    const getLast = (name) => {
        const events = wrapper.emitted()[name] || []
        return events[events.length - 1]
    }
    const getIds = (rows) => rows.map(({ id }) => id)
    const getVisibleIds = () => getIds(wrapper.vm.visibleData)

    afterEach(() => wrapper.destroy())

    describe('checkable', () => {
        const isRowCheckable = ({ id }) => id !== 2
        const check = (index, options) =>
            getRow(index).find('.b-checkbox').trigger('click', options)
        const checkAll = () => wrapper.find('thead .b-checkbox input').trigger('change')
        const getChecked = () => getIds(getLast('update:checkedRows')[0]).sort()

        it('checks and unchecks a row', () => {
            mountTable({ checkable: true })
            check(2)
            expect(getChecked()).toEqual([3])
            expect(getLast('check')[1]).toBe(data[2])
            expect(getRow(2).classes()).toContain('is-checked')
            check(2)
            expect(getChecked()).toEqual([])
        })

        it('does not change the array of the checked-rows prop', () => {
            const checkedRows = [data[0]]
            mountTable({ checkable: true, checkedRows })
            check(1)
            expect(getChecked()).toEqual([1, 2])
            expect(checkedRows).toEqual([data[0]])

            const newCheckedRows = [data[3]]
            wrapper.setProps({ checkedRows: newCheckedRows })
            check(0)
            expect(getChecked()).toEqual([1, 4])
            expect(newCheckedRows).toEqual([data[3]])
        })

        it('checks and unchecks a range with Shift', () => {
            mountTable({ checkable: true, isRowCheckable })
            check(3)
            check(0, { shiftKey: true })
            expect(getChecked()).toEqual([1, 3, 4])
            check(2, { shiftKey: true })
            expect(getChecked()).toEqual([4])
        })

        it('ignores rows that are not checkable', () => {
            mountTable({ checkable: true, isRowCheckable })
            check(1)
            expect(wrapper.emitted().check).toBeUndefined()
        })

        it('checks and unchecks all checkable rows of the page', () => {
            mountTable({ checkable: true, isRowCheckable, paginated: true, perPage: 3 })
            expect(wrapper.vm.isAllChecked).toBe(false)
            checkAll()
            expect(getChecked()).toEqual([1, 3])
            expect(getIds(getLast('check-all')[0])).toEqual([1, 3])
            expect(wrapper.vm.isAllChecked).toBe(true)
            checkAll()
            expect(getChecked()).toEqual([])
        })

        it('disables the checkbox of the header if no row is checkable', () => {
            mountTable({ checkable: true, isRowCheckable: () => false })
            expect(wrapper.vm.isAllChecked).toBe(false)
            expect(wrapper.find('thead .b-checkbox input').attributes('disabled')).toBe('disabled')
        })

        it('compares rows with custom-is-checked', () => {
            mountTable({
                checkable: true,
                checkedRows: [{ id: 2 }],
                customIsChecked: (a, b) => a.id === b.id
            })
            expect(getRow(1).classes()).toContain('is-checked')
        })
    })

    describe('selecting rows', () => {
        const press = (key) => wrapper.find('table').trigger(`keydown.${key}`)

        it('selects the clicked row', () => {
            mountTable({ selected: data[0] })
            getRow(1).trigger('click')
            expect(getLast('click')).toEqual([data[1]])
            expect(getLast('select')).toEqual([data[1], data[0]])
            expect(getLast('update:selected')).toEqual([data[1]])
        })

        it('only emits click for the selected row and rows that are not selectable', () => {
            mountTable({ selected: data[0], isRowSelectable: ({ id }) => id !== 2 })
            getRow(0).trigger('click')
            getRow(1).trigger('click')
            expect(wrapper.emitted().click).toHaveLength(2)
            expect(wrapper.emitted().select).toBeUndefined()
        })

        it('moves the selection with the arrow keys, up to the first and last row', () => {
            mountTable({ focusable: true, selected: data[2] })
            wrapper.vm.$on('update:selected', (selected) => wrapper.setProps({ selected }))

            press('down')
            expect(wrapper.vm.selected).toBe(data[3])
            press('down')
            expect(wrapper.vm.selected).toBe(data[3])
            for (let i = 0; i < 5; i++) press('up')
            expect(wrapper.vm.selected).toBe(data[0])
        })

        it('skips rows that are not selectable with the arrow keys', () => {
            mountTable({
                focusable: true,
                selected: data[0],
                isRowSelectable: ({ id }) => id === 1 || id === 4
            })
            press('down')
            expect(getLast('select')[0]).toBe(data[3])
            wrapper.setProps({ selected: data[3] })
            press('up')
            expect(getLast('select')[0]).toBe(data[0])
        })

        it('stays on the last selectable row', () => {
            const isRowSelectable = jest.fn(({ id }) => id < 3)
            mountTable({ focusable: true, selected: data[1], isRowSelectable })
            press('down')
            expect(wrapper.emitted().click).toBeUndefined()
            expect(wrapper.emitted().select).toBeUndefined()
            expect(isRowSelectable).not.toHaveBeenCalledWith(undefined)
        })

        it('is only focused by focus() if it is focusable', () => {
            mountTable({}, { attachToDocument: true })
            const isFocused = () => document.activeElement === wrapper.find('table').element
            wrapper.vm.focus()
            expect(isFocused()).toBe(false)
            wrapper.setProps({ focusable: true })
            wrapper.vm.focus()
            expect(isFocused()).toBe(true)
        })
    })

    describe('details', () => {
        it('opens and closes the details of a row', () => {
            mountTable({ detailed: true, detailKey: 'id' })
            const toggle = () => wrapper.find('.chevron-cell a').trigger('click')

            toggle()
            expect(getLast('details-open')).toEqual([data[0]])
            expect(getLast('update:openedDetailed')).toEqual([[1]])
            expect(wrapper.findAll('tr.detail')).toHaveLength(1)
            toggle()
            expect(getLast('details-close')).toEqual([data[0]])
            expect(getLast('update:openedDetailed')).toEqual([[]])
        })

        it('shows the rows of opened-detailed', () => {
            mountTable({ detailed: true, detailKey: 'id', openedDetailed: [2] })
            expect(wrapper.vm.isActiveDetailRow(data[1])).toBe(true)
            wrapper.setProps({ openedDetailed: [3] })
            expect(data.map((row) => wrapper.vm.isActiveDetailRow(row)))
                .toEqual([false, false, true, false])
        })
    })

    describe('pagination and backend options', () => {
        const sortable = columns.map((column) => ({ ...column, sortable: true }))

        it('shows the rows of the current page', () => {
            mountTable({ paginated: true, perPage: 3 })
            expect(getVisibleIds()).toEqual([1, 2, 3])
            wrapper.setProps({ currentPage: 2 })
            expect(getVisibleIds()).toEqual([4])
            expect(getLast('update:currentPage')).toEqual([2])
        })

        it('uses total with backend-pagination', () => {
            mountTable({ paginated: true, perPage: 4, backendPagination: true, total: 40 })
            expect(wrapper.vm.newDataTotal).toBe(40)
            wrapper.setProps({ total: 50 })
            expect(wrapper.vm.newDataTotal).toBe(50)
            wrapper.setProps({ data: data.slice(1) })
            expect(wrapper.vm.newDataTotal).toBe(50)
        })

        it('only emits events with backend-sorting', () => {
            mountTable({ columns: sortable, backendSorting: true })
            wrapper.find('th').trigger('click')
            wrapper.find('th').trigger('click')
            expect(wrapper.emitted().sort.map((args) => args.slice(0, 2)))
                .toEqual([['id', 'asc'], ['id', 'desc']])
            expect(getVisibleIds()).toEqual([1, 2, 3, 4])
        })

        it('emits the removed column with backend-sorting and sort-multiple', () => {
            mountTable({
                columns: sortable,
                backendSorting: true,
                sortMultiple: true,
                sortMultipleData: [{ field: 'name', order: 'desc' }]
            })
            wrapper.find('.multi-sort-cancel-icon').trigger('click')
            expect(wrapper.emitted()['sorting-priority-removed']).toEqual([['name']])
        })

        it('only emits the filters with backend-filtering', () => {
            mountTable({
                columns: [{ ...columns[1], searchable: true }],
                backendFiltering: true,
                filtersEvent: 'keyup'
            })
            const input = wrapper.find('thead input')
            input.setValue('b')
            expect(getLast('filters-change')).toEqual([{ name: 'b' }])
            expect(getVisibleIds()).toEqual([1, 2, 3, 4])

            input.trigger('keyup')
            expect(getLast('filters-event-keyup')[0].filters).toEqual({ name: 'b' })
        })
    })

    describe('sorting and searching', () => {
        const sort = (field, propsData) => {
            mountTable({ columns: [{ field, label: 'Field', sortable: true }], ...propsData })
            const header = wrapper.find('th')
            header.trigger('click')
            const ascending = getVisibleIds()
            header.trigger('click')
            return [ascending, getVisibleIds()]
        }

        it('sorts booleans, empty values and nested fields', () => {
            const rows = [
                { id: 1, active: true, user: { name: 'b' } },
                { id: 2, active: false, user: { name: null } },
                { id: 3, active: true, user: { name: 'A' } }
            ]
            expect(sort('active', { data: rows })).toEqual([[2, 1, 3], [1, 3, 2]])
            wrapper.destroy()
            expect(sort('user.name', { data: rows })).toEqual([[3, 1, 2], [2, 1, 3]])
        })

        it('keeps the order when the data changes', () => {
            sort('id')
            wrapper.setProps({ data: [{ id: 7 }, { id: 9 }, { id: 8 }] })
            expect(getVisibleIds()).toEqual([9, 8, 7])
        })

        describe('with sort-multiple', () => {
            const newData = [{ id: 7, name: 'b' }, { id: 9, name: 'a' }, { id: 8, name: 'b' }]
            const mountSortable = (propsData) => {
                mountTable({
                    columns: columns.map((column) => ({
                        ...column, sortable: true, searchable: true
                    })),
                    sortMultiple: true,
                    ...propsData
                })
            }
            const clickHeader = (index, options) =>
                wrapper.findAll('th').at(index).trigger('click', options)

            it('keeps the order when the data changes', () => {
                mountSortable()
                clickHeader(1)
                clickHeader(0)
                clickHeader(0)
                wrapper.setProps({ data: newData })
                expect(getVisibleIds()).toEqual([9, 8, 7])
            })

            it('keeps the order of a click without sort-multiple-key when the data changes', () => {
                mountSortable({ sortMultipleKey: 'shiftKey' })
                clickHeader(0)
                wrapper.setProps({ data: newData })
                expect(getVisibleIds()).toEqual([7, 8, 9])

                clickHeader(1, { shiftKey: true })
                clickHeader(0, { shiftKey: true })
                wrapper.setProps({ data: [...newData, { id: 6, name: 'b' }] })
                expect(getVisibleIds()).toEqual([9, 6, 7, 8])
            })

            it('keeps the search when the last column is removed from the sorting', () => {
                mountSortable()
                wrapper.findAll('thead input').at(1).setValue('n')
                clickHeader(1)
                wrapper.find('.multi-sort-cancel-icon').trigger('click')
                expect(getVisibleIds()).toEqual([1, 4])
            })
        })

        it('starts with sort-multiple-data', () => {
            mountTable({
                data: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'b' }],
                columns: columns.map((column) => ({ ...column, sortable: true })),
                sortMultiple: true,
                sortMultipleData: [{ field: 'name', isAsc: 'desc' }, { field: 'id', isAsc: 'desc' }]
            })
            expect(getVisibleIds()).toEqual([3, 2, 1])
        })

        it('needs sort-multiple-key to sort by several columns', () => {
            mountTable({
                columns: columns.map((column) => ({ ...column, sortable: true })),
                sortMultiple: true,
                sortMultipleKey: 'shiftKey'
            })
            const [id, name] = wrapper.findAll('th').wrappers
            const getFields = () => wrapper.vm.sortMultipleDataLocal.map(({ field }) => field)

            id.trigger('click', { shiftKey: true })
            name.trigger('click', { shiftKey: true })
            expect(getFields()).toEqual(['id', 'name'])
            name.trigger('click')
            expect(getFields()).toEqual([])
            expect(wrapper.vm.currentSortColumn.field).toBe('name')
        })

        it('searches numbers, lists and with custom-search', () => {
            const rows = [
                { id: 1, tags: ['red', 'blue'], name: 'x' },
                { id: 12, tags: ['green'], name: 'y' },
                { id: 3, tags: null, name: 'z' }
            ]
            const customSearch = (row, input) => row.name > input
            mountTable({
                data: rows,
                columns: [
                    { field: 'id', searchable: true },
                    { field: 'tags', searchable: true },
                    { field: 'name', searchable: true, customSearch }
                ]
            })
            const [id, tags, name] = wrapper.findAll('thead input').wrappers

            id.setValue('1')
            expect(getVisibleIds()).toEqual([1])
            id.setValue('')
            tags.setValue('RE')
            expect(getVisibleIds()).toEqual([1, 12])
            tags.setValue('')
            name.setValue('x')
            expect(getVisibleIds()).toEqual([12, 3])
        })
    })

    describe('slots', () => {
        it.each([
            ['a text', '<b>Total</b>', 1],
            ['cells', '<td>Total</td>', 0]
        ])('shows %s in the footer', (name, footer, headerCells) => {
            mountTable({}, { slots: { footer } })
            expect(wrapper.find('tfoot').text()).toBe('Total')
            // Cells are used as they are, other content is wrapped in one
            expect(wrapper.findAll('tfoot th')).toHaveLength(headerCells)
        })

        it('shows bottom-left below a checkable table', () => {
            mountTable({ checkable: true }, { slots: { 'bottom-left': '<b class="x">4 rows</b>' } })
            expect(wrapper.find('.x').text()).toBe('4 rows')
        })
    })

    describe('dragging', () => {
        const kinds = [
            ['rows', 'draggable', '', 'row', data, () => wrapper.findAll('tbody tr')],
            ['columns', 'draggableColumn', 'column', 'column', columns, () => wrapper.findAll('th')]
        ]
        const { elementFromPoint } = document
        let pointed

        beforeAll(() => {
            // Missing in jsdom
            global.DataTransfer = function () {}
            global.DragEvent = function (type, options) {
                return new MouseEvent(type, { bubbles: options.bubbles })
            }
            document.elementFromPoint = () => pointed
        })

        afterAll(() => {
            delete global.DataTransfer
            delete global.DragEvent
            document.elementFromPoint = elementFromPoint
        })

        it.each(kinds)('emits events for %s', (name, prop, prefix, key, items, getAll) => {
            const types = ['dragstart', 'dragover', 'dragleave', 'drop', 'dragend']
            mountTable()
            types.forEach((type) => getAll().at(1).trigger(type))
            types.forEach((type) => expect(wrapper.emitted()[prefix + type]).toBeUndefined())

            wrapper.setProps({ [prop]: true })
            types.forEach((type) => getAll().at(1).trigger(type))
            types.forEach((type) => {
                const [{ index, [key]: item }] = getLast(prefix + type)
                expect(index).toBe(1)
                expect(item).toMatchObject(key === 'row' ? items[1] : { field: 'name' })
            })
        })

        it.each(kinds)('emits the same events for %s by touch', (name, prop, prefix, key, items, getAll) => {
            mountTable({ [prop]: true })
            const [first, second] = getAll().wrappers
            const touch = { clientX: 5, clientY: 5, screenX: 5, screenY: 5 }
            const send = (type, target) => {
                pointed = target
                const touches = type === 'touchend' ? [] : [touch]
                first.trigger(type, { touches, changedTouches: [touch] })
            }
            const getIndexes = (type) =>
                (wrapper.emitted()[prefix + type] || []).map(([{ index }]) => index)

            if (key === 'row') {
                // Rows have to be tapped first, so that touching them still scrolls the page
                send('touchstart', first.element)
                send('touchmove', second.element)
                expect(getIndexes('dragstart')).toEqual([])
                first.trigger('click')
            }
            send('touchstart', first.element)
            send('touchmove', first.element)
            expect(getIndexes('dragstart')).toEqual([0])
            expect(getIndexes('dragover')).toEqual([0])

            send('touchmove', second.element)
            expect(getIndexes('dragleave')).toEqual([0])
            expect(getIndexes('dragover')).toEqual([0, 1])

            // Outside the window
            send('touchmove', null)
            expect(getIndexes('dragleave')).toEqual([0, 1])

            send('touchend', second.element)
            expect(getIndexes('drop')).toEqual([1])
            expect(getIndexes('dragend')).toEqual([0])
            expect(getIndexes('dragstart')).toEqual([0])
        })

        it('removes the dragged cell from the page with the table', () => {
            const count = () => document.body.querySelectorAll('.touch-dragged-cell').length
            mountTable({ draggable: true })
            expect(count()).toBe(1)
            wrapper.destroy()
            expect(count()).toBe(0)
        })
    })
})
