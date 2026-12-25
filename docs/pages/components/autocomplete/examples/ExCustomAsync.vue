<template>
    <section>
        <p class="content"><b>Selected:</b> {{ selected }}</p>
        <b-field label="Find a tech throwback">
            <b-autocomplete
                :data="data"
                placeholder="e.g. floppy"
                field="title"
                :loading="isFetching"
                @typing="getAsyncData"
                @select="option => selected = option">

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
            </b-autocomplete>
        </b-field>
    </section>
</template>

<script>
import debounce from 'lodash/debounce'

// Fictional sample data. It is searched in the browser here,
// replace this with a request to your own API.
const API_URL = 'https://buefy.org/api/v1/throwbacks.json'

export default {
    data() {
        return {
            data: [],
            selected: null,
            isFetching: false
        }
    },
    methods: {
        // You have to install and import debounce to use it,
        // it's not mandatory though.
        getAsyncData: debounce(function (name) {
            if (!name.length) {
                this.data = []
                return
            }
            this.isFetching = true
            this.$http.get(API_URL)
                .then(({ data }) => {
                    this.data = data.results.filter((item) => {
                        return item.title.toLowerCase().includes(name.toLowerCase())
                    })
                })
                .catch((error) => {
                    this.data = []
                    throw error
                })
                .finally(() => {
                    this.isFetching = false
                })
        }, 500)
    }
}
</script>
