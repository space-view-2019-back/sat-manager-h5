<template>
  <div class="instruction-generator-condition__main-container">
    <div class="instruction-generator-condition-bar__label-container">
      <p>任务条件：</p>
    </div>
    <div class="instruction-generator-condition__condition-container">
      <el-form :inline="true">
        <!-- 模板选择 -->
        <el-form-item label="任务模板:">
          <el-select v-model="condition.templateId" placeholder="请选择任务模板"
                     @change="onInstructionTemplateChange()">
            <el-option v-for="item in options.instructionTemplates"
                       :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="任务时间:">
          <el-date-picker v-model="condition.timeRange" type="datetimerange" :picker-options="timePickerOptions"
                          range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                          class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
          </el-date-picker>
        </el-form-item>

        <el-form-item label="">
          <el-button type="primary" @click="generateInstruction">生成指令</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  data () {
    return {
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', 2, true),
          this.$fun.generateShortcut('近3天', 'day', 4, true),
          this.$fun.generateShortcut('近7天', 'day', 8, true),
          this.$fun.generateShortcut('近1月', 'month', 1, true)
        ]
      },
      options: {
        instructionTemplates: []
      },
      condition: {
        templateId: null,
        timeRange: []
      }
    }
  },
  mounted () {
    this.updateVuexCondition()
    this.getInstructionTemplate()
  },
  methods: {
    updateVuexCondition () {
      store.commit('instructionGenerator/SET_CONDITION', this.condition)
    },
    async getInstructionTemplate () {
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(this.satellite.id)
      this.options.instructionTemplates = promise.data.info
    },
    onInstructionTemplateChange () {
      if (!this.condition.templateId) {
        return
      }
      let templateDetail = this.options.instructionTemplates.find(item => {
        return item.id === this.condition.templateId
      })
      store.commit('instructionGenerator/SET_TEMPLATE_DETAIL', templateDetail)
    },
    generateInstruction () {
      this.$EventBus.$emit('generateInstruction')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite
    })
  },
  watch: {
    satellite (newVal, oldVal) {
      this.condition.templateId = null
      this.condition.timeRange = null
      this.updateVuexCondition()
      this.getInstructionTemplate()
    },
    /**
     * 监控搜索条件，若有变化更新Vuex中存储值
     */
    condition: {
      handler (newVal, oldVal) {
        this.updateVuexCondition()
      },
      deep: true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator-condition__main-container {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #EBEEF5;
  background-color: #FFF;

  .instruction-generator-condition-bar__label-container {
    background-color: #f8f8f8;
    height: 100%;
    width: 5%;
    min-width: 60px;
    display: flex;
    align-items: center;

    > p {
      color: #515a6e;
      margin-left: 10%;
      font-size: 13px;
      font-weight: 600;
    }
  }

  .instruction-generator-condition__condition-container {
    width: 95%;
    margin-left: 2%;

    .el-form-item {
      margin-left: 2% !important;
      margin-bottom: 0 !important;
    }
  }
}
</style>
