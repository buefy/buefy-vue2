<template>
    <div>
        <Example :component="ExSimple" :code="ExSimpleCode"/>

        <Example :component="ExPanelTemplate" :code="ExPanelTemplateCode" title="Panel"/>

        <Example :component="ExCardTemplate" :code="ExCardTemplateCode" title="Card"/>

        <Example :component="ExPosition" :code="ExPositionCode" title="Position"/>

        <Example :component="ExAccordion" :code="ExAccordionCode" title="Accordion Effect"/>

        <ApiView :data="api"/>
    </div>
</template>

<script>
    import api from './api/collapse'

    import ExSimple from './examples/ExSimple'
    import ExSimpleCode from '!!raw-loader!./examples/ExSimple'

    import ExPanelTemplate from './examples/ExPanelTemplate'
    import ExPanelTemplateCode from '!!raw-loader!./examples/ExPanelTemplate'

    import ExCardTemplate from './examples/ExCardTemplate'
    import ExCardTemplateCode from '!!raw-loader!./examples/ExCardTemplate'

    import ExPosition from './examples/ExPosition'
    import ExPositionCode from '!!raw-loader!./examples/ExPosition'

    import ExAccordion from './examples/ExAccordion'
    import ExAccordionCode from '!!raw-loader!./examples/ExAccordion'

    export default {
        data() {
            return {
                api,
                ExSimple,
                ExSimpleCode,
                ExPanelTemplate,
                ExPanelTemplateCode,
                ExCardTemplate,
                ExCardTemplateCode,
                ExPosition,
                ExPositionCode,
                ExAccordion,
                ExAccordionCode
            }
        }
    }
</script>
