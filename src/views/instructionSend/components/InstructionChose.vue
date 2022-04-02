<!-- 指令选择框组件 -->
<template>
  <div class="main-container">
    <!-- 指令挑选框 -->
    <div class="instruction-picker-container card-style-div">
      <instruction-picker
        v-if="satellite"
        :satelliteId="Number(satellite.id)"
        :isShowInsContent="isShowInstructionContent"
        :hasManagePermissions="isShowInstructionContent"
        :tableHeight="getInsChoseTableHeight"
        @onInsSelected="onInsSelected"/>
    </div>

    <!-- 已选指令框 -->
    <div class="ins-selected-container card-style-div">
      <!-- 操作快速序列 -->
      <instruction-sequence/>

      <!-- 已选指令 -->
      <instruction-selected
        ref="instructionSelected"
        :menu="menu"
        :permissions="permissions"
      />
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import InstructionPicker from 'components/InstructionPicker'
import InstructionSelected from './InstructionSelected'
import InstructionSequence from 'components/InstructionSequence'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {
    InstructionSequence,
    InstructionSelected,
    InstructionPicker
  },
  data () {
    return {}
  },
  methods: {
    onInsSelected (ins) {
      this.$refs.instructionSelected.addSelectedInstruction(ins)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite
    }),
    getInsChoseTableHeight () {
      return document.body.offsetHeight * 0.595 - 95
    },
    isShowInstructionContent () {
      return this.permissions.includes(`${this.menu.id}:manage`)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.main-container {
  display: flex;
  flex-wrap: nowrap;

  /* 指令选择框 */
  .instruction-picker-container {
    width: 50%;
    height: 100%;
  }

  /* 已选指令框 */
  .ins-selected-container {
    width: 50%;
    height: 100%;
    margin-left: 4px;
  }
}

/* 仿el-card样式的div */
.card-style-div {
  border: 1px solid #EBEEF5;
  background-color: #FFF;
}
</style>
