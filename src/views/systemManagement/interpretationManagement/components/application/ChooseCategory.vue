<template>
  <div class="category-container">
    <!-- 判读类型 -->
    <div class="interpretation-type">
      <div class="interpretation-type-title">判读类型</div>
      <el-radio-group v-model="interpretationType">
        <el-radio :label="1">指令判读</el-radio>
        <el-radio :label="2">卫星健康判读</el-radio>
      </el-radio-group>
    </div>
    <!-- 判读类型详细分类 -->
    <div class="detail-type">
      <div class="detail-type-title">详细分类</div>
      <el-radio-group
        v-model="instructionDetail"
        @change="changeInsDetail"
        v-show="interpretationType === 1"
      >
        <el-radio :label="1">指令公共前/后判</el-radio>
        <el-radio :label="2">指令私有前/后判</el-radio>
      </el-radio-group>
      <el-radio-group
        v-model="paramDetail"
        @change="changeParamDetail"
        v-show="interpretationType === 2"
      >
        <el-radio :label="1">参数判读报警</el-radio>
        <el-radio :label="2">故障诊断处置</el-radio>
      </el-radio-group>
    </div>
    <!-- 内容详情 -->
    <div class="content-detail">
      <!-- 指令公共前/后判 -->
      <div
        class="content-detail-instruction-public"
        v-show="interpretationType === 1 && instructionDetail === 1"
      >
        <el-radio-group v-model="instructionContent" @change="changeInsContent">
          <el-radio
            v-for="item in instructionContentOptions"
            :key="item.id"
            :label="item.id"
          >
            {{ item.name }}
          </el-radio>
        </el-radio-group>
      </div>
      <!-- 指令私有前/后判 -->
      <div v-show="interpretationType === 1 && instructionDetail === 2">
        <instruction-picker
          v-if="satellite"
          :instructionData="instructionData"
          :satelliteId="Number(satellite.id)"
          @chooseInstruction="chooseInstruction"
        />
      </div>
    </div>
  </div>
</template>

<script>
import InstructionPicker from './InstructionPicker.vue'
import authMixin from '@/mixins/authMixin'
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'

export default {
  mixins: [authMixin],
  components: { InstructionPicker },
  data() {
    return {
      /* 判读类型 */
      interpretationType: 1,
      /* 指令详情 */
      instructionDetail: 1,
      /* 参数判读详情 */
      paramDetail: 1,
      /* 故障详情 */
      troubleDetail: 1,
      instructionContent: null,
      instructionContentOptions: [
        {
          id: 1,
          name: '间接指令',
        },
        {
          id: 2,
          name: '程控数据块',
        },
        {
          id: 3,
          name: '程控指令块',
        },
      ],
      /* 当前选中的私有指令 */
      currentIns: {},
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      interpretationTypeStore: (state) => state.flowManagement.interpretationType,
      instructionData: (state) => state.flowManagement.instructionData,
      interpretationData: (state) => state.flowManagement.interpretationData,
    }),
  },
  watch: {
    interpretationType(newValue) {
      store.commit('flowManagement/SET_INTERPERTATION_TYPE', newValue)
    },
    interpretationTypeStore: {
      handler: function (newValue) {
        if (newValue === 1) {
          /* 指令判读 */
          this.interpretationType = 1
        } else {
          /* 卫星健康判读 */
          this.interpretationType = 2
        }
      },
      immediate: true,
    },
  },
  mounted() {},
  beforeDestroy() {},
  methods: {
    /**
     * 选择指令（私有）变化
     */
    chooseInstruction(ins) {
      this.currentIns = ins
      let copyInstructionData = cloneDeep(this.instructionData)
      copyInstructionData[0].behaviors.currentPrivateIns = ins
      store.commit('flowManagement/SET_INSTRUCTION', copyInstructionData)
    },
    /**
     * 指令判读详细分类
     */
    changeInsDetail(type) {
      let copyInstructionData = cloneDeep(this.instructionData)
      copyInstructionData[0].behaviors.instructionDetail = type
      store.commit('flowManagement/SET_INSTRUCTION', copyInstructionData)
    },
    /**
     * 指令公共前后判的详细分类变化
     */
    changeInsContent(type) {
      let copyInstructionData = cloneDeep(this.instructionData)
      copyInstructionData[0].behaviors.currentPublicIns =
        this.instructionContentOptions[type - 1]
      store.commit('flowManagement/SET_INSTRUCTION', copyInstructionData)
    },
    /**
     * 卫星健康判读的详细分类
     */
    changeParamDetail(type) {
      let copyInterpretationData = cloneDeep(this.interpretationData)
      copyInterpretationData[0].behaviors.interpretationDetail = type
      console.log(type);
      store.commit('flowManagement/SET_INTERPRETATION', copyInterpretationData)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.category-container {
  .interpretation-type,
  .detail-type {
    margin-bottom: 22px;
    &-title {
      font-size: 18px;
      margin-bottom: 8px;
      font-family: '微软雅黑';
    }
    .el-radio-group {
      display: flex;
      flex-direction: column;
      .el-radio {
        margin: 6px;
      }
    }
  }
  .content-detail {
    &-instruction-public {
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
  }
}
</style>
