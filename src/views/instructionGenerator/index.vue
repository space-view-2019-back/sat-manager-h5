<template>
  <div>
    <page-header
      class="instruction-generator__constellation-container"
      @onSatelliteChange="onSatelliteChange"
    />

    <ConditionBar v-if="satellite" class="instruction-generator__condition-bar"/>

    <div class="instruction-generator__display-container">
      <TemplateDisplay class="template-display"/>
      <InstructionDisplay class="instruction-display"/>
    </div>
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import ConditionBar from './components/ConditionBar'
import TemplateDisplay from './components/TemplateDisplay'
import InstructionDisplay from './components/InstructionDisplay'
import { mapState } from 'vuex'
import store from 'store/store'

export default {
  components: {
    PageHeader,
    ConditionBar,
    TemplateDisplay,
    InstructionDisplay
  },
  data () {
    return {}
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('instructionGenerator/SET_SATELLITE', satellite)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite
    })
  },
  beforeDestroy() {
    store.commit('instructionGenerator/SET_TEMPLATE_INSTRUCTION', '')
    store.commit('instructionGenerator/SET_IS_CHECK', false)
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator {
  &__constellation-container {
    width: 100%;
  }

  &__condition-bar {
    width: 100%;
    height: 8%;
    margin-top: 3px;
  }

  &__display-container {
    width: 100%;
    height: 87%;
    display: flex;
    margin-top: 3px;
    justify-content: space-between;

    & > .template-display {
      background-color: white;
      width: 61.8%;
      height: 100%;
      padding: 20px;
      overflow: scroll;
    }

    & > .instruction-display {
      width: 39%;
      height: 100%;
      padding: 10px;
      background-color: white;
      margin-left: 3px;
    }
  }
}
</style>
