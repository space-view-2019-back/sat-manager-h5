<template>
  <div>
    <div v-for="item in blockCategory.blockCategoryList"  :key="item.id">
      <div>
        <template v-if="item.type===enums.blockCategory.INSTRUCTION_BLOCK.value">
          <instruction-block-detail :from="item"/>
        </template>
        <template v-if="item.type===enums.blockCategory.DATA_BLOCK.value">
          <instruction-data-detail :from="item"/>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import enums from 'views/instructionGenerator/enums/enums'
import InstructionDataDetail from './InstructionDataDetail'
import InstructionBlockDetail from './InstructionBlockDetail'

export default {
  name: 'InstructionDetail',
  props: {
    from: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  components: {
    InstructionDataDetail,
    InstructionBlockDetail
  },
  watch: {
    from (newData) {
      this.blockCategory = newData
    }
  },
  data () {
    return {
      blockCategory: this.from,
      enums: enums,
      userOptions: {},
      dialogVisible: false,
      uuid: this.$fun.getUUID()
    }
  },
  methods: {
    /**
     * 用于存储用户自定义值
     */
    onUserOptionChange (value, object) {
      this.$set(this.userOptions, object.id, value)
    }
  }
}
</script>

<style scoped>
</style>
