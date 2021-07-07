<template>
  <div>
    <ConstellationHeader class="instruction-generator__constellation-container"/>

    <ConditionBar v-if="satellite" class="instruction-generator__condition-bar"/>

    <div class="instruction-generator__display-container">
      <TemplateDisplay class="template-display"/>
      <InstructionDisplay class="instruction-display"/>
    </div>
  </div>
</template>

<script>
import ConstellationHeader from './components/PageHeader'
import ConditionBar from './components/ConditionBar'
import TemplateDisplay from './components/TemplateDisplay'
import InstructionDisplay from './components/InstructionDisplay'
import { mapState } from 'vuex'

export default {
  components: {
    ConstellationHeader,
    ConditionBar,
    TemplateDisplay,
    InstructionDisplay
  },
  data () {
    return {}
  },
  methods: {},
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite,
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator {
  &__constellation-container {
    width: 100%;
    height: 5%;
  }

  &__condition-bar {
    width: 100%;
    height: 8%;
  }

  &__display-container {
    width: 100%;
    height: 87%;
    display: flex;
    justify-content: space-between;

    & > .template-display {
      width: 60%;
      height: 100%;
    }

    & > .instruction-display {
      width: 39.5%;
      height: 100%;
    }
  }
}
</style>
