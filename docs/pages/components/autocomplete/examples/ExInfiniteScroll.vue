<template>
    <section>
        <p class="content"><b>Selected:</b> {{ selected }}</p>
        <b-field label="Find a tech throwback">
            <b-autocomplete
                :data="data"
                placeholder="e.g. web"
                field="title"
                :loading="isFetching"
                :check-infinite-scroll="true"
                @typing="getAsyncData"
                @select="option => selected = option"
                @infinite-scroll="getMoreAsyncData">

                <template slot-scope="props">
                    <div class="media">
                        <div class="media-left">
                            <b-icon icon="history" size="is-medium"/>
                        </div>
                        <div class="media-content">
                            {{ props.option.title }}
                            <br>
                            <small>
                                {{ props.option.year }},
                                rated <b>{{ props.option.rating }}</b>
                            </small>
                        </div>
                    </div>
                </template>
                <template #footer>
                    <span v-show="page > totalPages" class="has-text-grey">
                        That's it! No more throwbacks found.
                    </span>
                </template>
            </b-autocomplete>
        </b-field>
    </section>
</template>

<script>
import debounce from 'lodash/debounce'

// Fictional sample data. It is searched and paged in the browser here,
// replace this with a request to your own API.
const API_URL = 'https://buefy.org/api/v1/throwbacks.json'
const PER_PAGE = 5

export default {
    data() {
        return {
            data: [],
            selected: null,
            isFetching: false,
            name: '',
            page: 1,
            totalPages: 1
        }
    },
    methods: {
        // You have to install and import debounce to use it,
        // it's not mandatory though.
        getAsyncData: debounce(function (name) {
            // String update
            if (this.name !== name) {
                this.name = name
                this.data = []
                this.page = 1
                this.totalPages = 1
            }
            // String cleared
            if (!name.length) {
                this.data = []
                this.page = 1
                this.totalPages = 1
                return
            }
            // Reached last page
            if (this.page > this.totalPages) {
                return
            }
            this.isFetching = true
            this.$http.get(API_URL)
                .then(({ data }) => {
                    const matches = data.results.filter((item) => {
                        return item.title.toLowerCase().includes(name.toLowerCase())
                    })
                    const start = (this.page - 1) * PER_PAGE
                    this.data.push(...matches.slice(start, start + PER_PAGE))

                    this.page++
                    this.totalPages = Math.ceil(matches.length / PER_PAGE)
                })
                .catch((error) => {
                    throw error
                })
                .finally(() => {
                    this.isFetching = false
                })
        }, 500),
        getMoreAsyncData: debounce(function () {
            this.getAsyncData(this.name)
        }, 250)
    }
}
</script>
