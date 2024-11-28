<template>
  <div class="instruction-generator-condition__main-container">
    <div class="instruction-generator-condition-bar__label-container">
      <p>任务条件：</p>
    </div>
    <div class="instruction-generator-condition__condition-container">
      <el-form :inline="true">
        <!-- 模板选择 -->
        <el-form-item label="任务模板:">
          <el-select
            size="small"
            v-model="condition.templateId"
            placeholder="请选择任务模板"
            @change="onInstructionTemplateChange()"
          >
            <el-option
              v-for="item in options.instructionTemplates"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="任务时间:">
          <el-select
            size="small"
            v-model="condition.timeType"
            :width="150"
            class="time-type-select"
          >
            <el-option key="timeType1" :label="'任务时长'" :value="1" />
            <el-option key="timeType2" :label="'结束时间'" :value="2" />
          </el-select>
          <el-date-picker
            size="small"
            v-model="condition.startTime"
            type="datetime"
            placeholder="开始时间"
            class="param-query__time-condition"
            value-format="yyyy-MM-dd HH:mm:ss"
          />
          <el-date-picker
            size="small"
            v-if="condition.timeType === 2"
            v-model="condition.endTime"
            type="datetime"
            placeholder="结束时间"
            class="param-query__time-condition"
            value-format="yyyy-MM-dd HH:mm:ss"
          />
          <el-input
            size="small"
            v-if="condition.timeType === 1"
            type="text"
            placeholder="任务时长(秒)"
            v-model="condition.timeDuration"
            prefix-icon="el-icon-time"
            class="time-duration-input"
          />
        </el-form-item>

        <el-form-item label="">
          <el-button size="small" type="primary" @click="generateInstruction"
            >生成指令</el-button
          >
        </el-form-item>
      </el-form>

      <div class="instruction-annotation-application">
        <!-- <el-button size="small" @click="openInstructionAnnotation">
          <span class="un-handle-count" v-if="unHandleCount && unHandleCount != 0">{{
            unHandleCount
          }}</span>
          <span>指令上注申请</span></el-button
        > -->
      </div>
    </div>

    <InstructionAnnotationApplicationDialog @changeTemplateId="changeTemplateId" />
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import InstructionAnnotationApplicationDialog from './InstructionAnnotationApplicationDialog'
import { mapGetters } from 'vuex'

export default {
  components: {
    InstructionAnnotationApplicationDialog,
  },
  data() {
    return {
      options: {
        instructionTemplates: [],
      },
      condition: {
        templateId: '',
        timeType: 1, // 1-通过任务时长计算结束时间 2-直接设定结束时间
        timeDuration: null, // 任务时长
        startTime: '',
        endTime: '',
        applicationId: null,
      },
      unHandleCount: 0,
    }
  },
  mounted() {
    this.updateVuexCondition()
    this.getInstructionTemplate()
    // this.getUnHandleCount()
  },
  unmounted() {
    clearInterval(this.getUnHandleCountTimer)
  },
  methods: {
    async getUnHandleCount() {
      const getData = async () => {
        const res = await InstructionTemplateModel.instructionApplicationUnHandleCount()
        if (res.data.status) {
          this.unHandleCount = res.data.info
        }
      }
      getData()
      this.getUnHandleCountTimer = setInterval(async () => {
        getData()
      }, 1000 * 10)
    },
    /**
     * 设置自定义模板Id
     */
    async changeTemplateId(data) {
      setTimeout(() => {
        if (this.instructionTemplatesLoading) {
          return setTimeout(() => {
            this.changeTemplateId(data)
          }, 200)
        }
        this.$nextTick(() => {
          this.condition.templateId = data.templateId
          this.onInstructionTemplateChange(true)
          this.condition.startTime = data.startTime
          this.condition.timeDuration = data.taskDuration
          this.condition.applicationId = data.applicationId
          this.$EventBus.$emit('setValueOption', data.templateDetail)
          this.$nextTick(() => {
            this.generateInstruction(true)
          })
        })
      }, 10)
    },
    /**
     * 打开指令上注申请弹窗
     */
    openInstructionAnnotation() {
      this.$EventBus.$emit('openInstructionAnnotationApplicationDialog')
    },
    updateVuexCondition() {
      store.commit('instructionGenerator/SET_CONDITION', this.condition)
    },
    /**
     * 获取任务模板
     */
    async getInstructionTemplate() {
      this.instructionTemplatesLoading = true
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.satellite.id
      )
      this.options.instructionTemplates = promise.data.info
      this.instructionTemplatesLoading = false
    },
    /**
     * isCheck 校验状态
     */
    onInstructionTemplateChange(isCheck) {
      store.commit('instructionGenerator/SET_IS_CHECK', Boolean(isCheck))
      if (!this.condition.templateId) {
        return
      }
      let templateDetail = this.options.instructionTemplates.find((item) => {
        return item.id == this.condition.templateId
      })
      store.commit('instructionGenerator/SET_TEMPLATE_DETAIL', templateDetail)
    },
    generateInstruction(isCheck) {
      if (typeof isCheck == 'object') {
        store.commit('instructionGenerator/SET_IS_CHECK', false)
        this.condition.applicationId = null
      }
      if (this.condition.timeType === 1) {
        this.condition.endTime = this.$dateUtil.formatByDefault(
          new Date(
            new Date(this.condition.startTime).getTime() +
              this.condition.timeDuration * 1000
          )
        )
      }
      this.updateVuexCondition()
      this.$EventBus.$emit('generateInstruction')
    },
  },
  computed: {
    ...mapGetters(['satellite']),
  },
  watch: {
    satellite(newVal, oldVal) {
      this.condition.templateId = null
      this.condition.startTime = null
      this.condition.endTime = null
      this.updateVuexCondition()
      this.getInstructionTemplate()
    },
    /**
     * 监控搜索条件，若有变化更新Vuex中存储值
     */
    condition: {
      handler(newVal, oldVal) {
        this.updateVuexCondition()
      },
      deep: true,
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator-condition__main-container {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  //box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #ebeef5;
  background-color: #fff;

  .instruction-generator-condition-bar__label-container {
    background-color: #f8f8f8;
    height: 100%;
    width: 5%;
    min-width: 85px;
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
    margin-left: 1%;
    display: flex;
    align-items: center;

    .el-form {
      flex: 1;
    }

    .instruction-annotation-application {
      position: relative;
      float: right;
      padding-right: 10px;

      .un-handle-count {
        position: absolute;
        top: -5px;
        left: -5px;
        padding: 1px 3px;
        background-color: rgb(250, 0, 0);
        color: #fff;
        font-size: 12px;
        border-radius: 8px;
      }
    }

    .el-form-item {
      //margin-left: 2% !important;
      margin-bottom: 0 !important;
    }

    .time-type-select {
      width: 110px;
    }

    .el-date-editor.el-input,
    .time-duration-input {
      width: 200px !important;
      margin-left: 10px;
    }
  }
}
</style>
