<template>
    <div>
        <Example :component="ExSimple" :code="ExSimpleCode"/>

        <Example :component="ExTypes" :code="ExTypesCode" title="Types"/>

        <Example :component="ExSizes" :code="ExSizesCode" title="Sizes"/>

        <Example :component="ExNotRounded" :code="ExNotRoundedCode" title="Not rounded"/>

        <Example :component="ExValues" :code="ExValuesCode" title="Values"/>

        <Example :component="ExSlot" :code="ExSlotCode" title="Slot">
            <p>There is also a default slot if you want to display anything you want inside the progress bar.</p>
        </Example>

        <Example :component="ExBars" :code="ExBarsCode" title="Multiple bars">
            <p>You can also include multiple progress bars in a progress component if you need.</p>
            <p><i>* This will not use the native <code>progress</code> element.</i></p>
        </Example>

        <ApiView :data="api"/>
        <VariablesView :data="variables"/>
    </div>
</template>

<script>
    import api from './api/progress'
    import variables from './variables/progress'

    import ExSimple from './examples/ExSimple'
    import ExSimpleCode from '!!raw-loader!./examples/ExSimple'

    import ExTypes from './examples/ExTypes'
    import ExTypesCode from '!!raw-loader!./examples/ExTypes'

    import ExSizes from './examples/ExSizes'
    import ExSizesCode from '!!raw-loader!./examples/ExSizes'

    import ExNotRounded from './examples/ExNotRounded'
    import ExNotRoundedCode from '!!raw-loader!./examples/ExNotRounded'

    import ExValues from './examples/ExValues'
    import ExValuesCode from '!!raw-loader!./examples/ExValues'

    import ExSlot from './examples/ExSlot'
    import ExSlotCode from '!!raw-loader!./examples/ExSlot'

    import ExBars from './examples/ExBars'
    import ExBarsCode from '!!raw-loader!./examples/ExBars'

    export default {
        data() {
            return {
                api,
                variables,
                ExSimple,
                ExTypes,
                ExSizes,
                ExNotRounded,
                ExValues,
                ExSlot,
                ExSimpleCode,
                ExTypesCode,
                ExSizesCode,
                ExNotRoundedCode,
                ExValuesCode,
                ExSlotCode,
                ExBars,
                ExBarsCode
            }
        }
    }
</script>
