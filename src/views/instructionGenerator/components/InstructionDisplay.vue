<template>
  <el-input type="textarea" :value="templateInstruction" disabled
            class="instruction-generator-instruction-display__textarea"/>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data () {
    return {}
  },
  methods: {},
  computed: {
    ...mapState({
      templateInstruction: state => state.instructionGenerator.templateInstruction
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator-instruction-display__textarea {
  height: 100%;

  textarea {
    height: 100%;
    max-height: unset;
  }
}
</style>
