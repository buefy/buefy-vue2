<template>
    <section class="section">
        <b-field label="Name">
            <b-input v-model="name"/>
        </b-field>
        <b-button type="is-primary" @click="greet">Say hello</b-button>
    </section>
</template>

<script>
export default {
    data() {
        return {
            name: 'Buefy'
        }
    },
    methods: {
        greet() {
            this.$buefy.toast.open(`Hello ${this.name}!`)
        }
    }
}
</script>
