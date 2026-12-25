<template>
    <section>
        <b-table
            :data="data"
            :loading="loading"

            paginated
            backend-pagination
            :total="total"
            :per-page="perPage"
            @page-change="onPageChange"
            aria-next-label="Next page"
            aria-previous-label="Previous page"
            aria-page-label="Page"
            aria-current-label="Current page"

            backend-sorting
            :default-sort-direction="defaultSortOrder"
            :default-sort="[sortField, sortOrder]"
            @sort="onSort">

            <b-table-column field="title" label="Title" sortable v-slot="props">
                {{ props.row.title }}
            </b-table-column>

            <b-table-column field="rating" label="Rating" numeric sortable v-slot="props">
                <span class="tag" :class="type(props.row.rating)">
                    {{ props.row.rating }}
                </span>
            </b-table-column>

            <b-table-column field="votes" label="Votes" numeric sortable v-slot="props">
                {{ props.row.votes }}
            </b-table-column>

            <b-table-column field="released" label="Released" sortable centered v-slot="props">
                {{ new Date(props.row.released.replace(/-/g, '/')).toLocaleDateString() }}
            </b-table-column>

            <b-table-column label="Summary" width="500" v-slot="props">
                {{ props.row.summary | truncate(80) }}
            </b-table-column>

        </b-table>
    </section>
</template>

<script>
    // Fictional sample data. It is sorted and paged in the browser here,
    // replace this with a request to your own API.
    const API_URL = 'https://buefy.org/api/v1/throwbacks.json'

    export default {
        data() {
            return {
                data: [],
                total: 0,
                loading: false,
                sortField: 'votes',
                sortOrder: 'desc',
                defaultSortOrder: 'desc',
                page: 1,
                perPage: 10
            }
        },
        methods: {
            /*
        * Load async data
        */
            loadAsyncData() {
                this.loading = true
                this.$http.get(API_URL)
                    .then(({ data }) => {
                        const direction = this.sortOrder === 'desc' ? -1 : 1
                        const start = (this.page - 1) * this.perPage
                        const rows = data.results.sort((a, b) => {
                            if (a[this.sortField] === b[this.sortField]) return 0
                            return a[this.sortField] < b[this.sortField] ? -direction : direction
                        })
                        this.data = rows.slice(start, start + this.perPage)
                        this.total = rows.length
                        this.loading = false
                    })
                    .catch((error) => {
                        this.data = []
                        this.total = 0
                        this.loading = false
                        throw error
                    })
            },
            /*
        * Handle page-change event
        */
            onPageChange(page) {
                this.page = page
                this.loadAsyncData()
            },
            /*
        * Handle sort event
        */
            onSort(field, order) {
                this.sortField = field
                this.sortOrder = order
                this.loadAsyncData()
            },
            /*
        * Type style in relation to the value
        */
            type(value) {
                const number = parseFloat(value)
                if (number < 6) {
                    return 'is-danger'
                } else if (number >= 6 && number < 8) {
                    return 'is-warning'
                } else if (number >= 8) {
                    return 'is-success'
                }
            }
        },
        filters: {
            /**
        * Filter to truncate string, accepts a length parameter
        */
            truncate(value, length) {
                return value.length > length
                    ? value.substr(0, length) + '...'
                    : value
            }
        },
        mounted() {
            this.loadAsyncData()
        }
    }
</script>
