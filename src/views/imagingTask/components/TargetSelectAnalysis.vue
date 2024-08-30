<template>
  <div
    class="target-analysis"
    :class="{ 'target-analysis-collapse': isCollapse }"
    v-loading="loading"
    :element-loading-text="loadingText"
  >
    <div class="target-analysis-header">
      <!-- 取消折叠 -->
      <div class="collapse-button">
        <el-button size="small" @click="collapseTarget" v-show="isCollapse">
          <svg-icon icon="arrowUp" />
        </el-button>
      </div>
      <div class="header-label">
        <div class="header-label-item">
          <el-popover
            popper-class="target-analysis-satellite-popover"
            placement="top-start"
            trigger="hover"
            :visible-arrow="false"
          >
            <def-cascader
              :value="satelliteSelect"
              :props="{ multiple: false }"
              :options="satelliteoptions"
              @change="satelliteChange"
            >
              <template slot-scope="{ node, data }">
                <div class="slot-container">
                  <span>{{ data.label }}</span>
                  <span v-if="!node.isLeaf && data.children">
                    {{ data.children.length }}
                  </span>
                </div>
              </template>
            </def-cascader>
            <div class="info-item" slot="reference">
              <svg-icon icon="satellite" color="#fff" />
              <span class="info-item-title">{{ satellite?.cnName || '卫星选择' }}</span>
            </div>
          </el-popover>
        </div>
        <div class="header-label-item" @mouseenter="mouseenter" @mouseleave="mouseleave">
          <el-date-picker
            v-model="timeRange"
            type="datetimerange"
            popper-class="time-popover-date-picker-dark"
            :picker-options="pickerOptions"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            align="right"
            ref="timeRangePicker"
          >
          </el-date-picker>
          <svg-icon
            icon="calendar"
            :style="{ color: timeRange.length > 0 ? '#fff' : '#999' }"
          />
          <span :style="{ color: timeRange.length > 0 ? '#fff' : '#999' }">规划时间</span>
        </div>
      </div>
      <SwitchButton
        :currentStep="currentStep"
        first="目标选择"
        second="目标分析"
        @switchStep="switchStep"
      />
      <div class="right-header">
        <div class="result-tip" v-if="currentStep === 2">
          <div class="red-square"></div>
          <div class="result-tip-text">存在冲突任务</div>
          <div class="green-square"></div>
          <div class="result-tip-text">完成设置任务</div>
        </div>
        <el-tooltip
          effect="dark"
          content="保存结果"
          placement="top"
          popper-class="tool-box-tooltip"
        >
          <el-button size="small" @click="saveResult">
            <svg-icon icon="doc" />
          </el-button>
        </el-tooltip>
        <el-tooltip
          effect="dark"
          content="插入数传"
          placement="top"
          popper-class="tool-box-tooltip"
          v-if="currentStep === 2"
        >
          <el-button size="small" @click="showTaskPlanningDialog">
            <svg-icon icon="folder" />
          </el-button>
        </el-tooltip>
        <el-tooltip
          effect="dark"
          content="向下收起"
          placement="top"
          popper-class="tool-box-tooltip"
          v-if="currentStep === 2"
        >
          <el-button size="small" @click="collapseTarget">
            <svg-icon icon="collapse" />
          </el-button>
        </el-tooltip>
      </div>
    </div>
    <div class="target-analysis-body">
      <TargetSelectTable ref="targetSelect" v-if="currentStep === 1" />
      <TargetAnalysisTable ref="targetAnalysis" v-if="currentStep === 2" />
    </div>

    <TaskPlanningDialog ref="taskPlanningDialog" />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import SwitchButton from './SwitchButton.vue'
import TargetSelectTable from './TargetSelectTable.vue'
import TargetAnalysisTable from './TargetAnalysisTable.vue'
import DefCascader from '@/components/DefCascader.vue'
import TaskPlanningDialog from './TaskPlanningDialog.vue'

import store from 'store/store'
import { calculatePolygonCoordinates, cartesianToDegrees } from 'utils/cesiumUtil'
import OrekitModel from 'api/sat-space-dynamics/OrekitModel'
import UserModel from 'api/sat-basic/UserModel'
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'
import ImagingTaskModel from 'api/sat-basic/ImagingTaskModel'
import { cloneDeep } from 'lodash'
import { kinks, rewind } from '@turf/turf'

export default {
  components: {
    SwitchButton,
    TargetSelectTable,
    TargetAnalysisTable,
    DefCascader,
    TaskPlanningDialog,
  },
  data() {
    return {
      satelliteSelect: [],
      currentStep: 1,
      satelliteoptions: [],
      pickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', -2, true),
          this.$fun.generateShortcut('近2天', 'day', -3, true),
          this.$fun.generateShortcut('近3天', 'day', -4, true),
          this.$fun.generateShortcut('近4天', 'day', -5, true),
          this.$fun.generateShortcut('近5天', 'day', -6, true),
          this.$fun.generateShortcut('近6天', 'day', -7, true),
          this.$fun.generateShortcut('近1周', 'day', -8, true),
          this.$fun.generateShortcut('近2周', 'day', -15, true),
        ],
      },
      timeRange: [],
      popoverVisible: false,
      loading: false,
      loadingText: '正在进行初步分析...',
      cacheTargetSelectCheckboxKeys: [],
    }
  },
  watch: {
    popoverVisible(visible) {
      if (visible) {
        this.$nextTick(() => {
          // 强制触发 date-picker 的面板显示
          this.$refs.timeRangePicker.handleFocus()
        })
      }
    },
    satellite() {
      if (this.currentStep === 2) {
        this.changeToTargetSelect()
      }
    },
  },
  computed: {
    ...mapState({
      featureList: (state) => state.imagingPlanning.featureList,
      isCollapse: (state) => state.imagingPlanning.isCollapse,
      satellite: (state) => state.commonState.satellite,
      roughList: (state) => state.imagingPlanning.roughList,
    }),
  },
  mounted() {
    this.queryAuthedSatelliteGroup()
  },
  methods: {
    /**
     * 保存结果
     */
    async saveResult() {
      if (this.currentStep === 1) {
        // 步骤一的保存行为是进入详细分析
        const flag = await this.analysisBatch()
        if (!flag) return
        store.commit('imagingPlanning/SET_CURRENT_STEP', this.currentStep)
        this.currentStep = 2
        this.paintRoughVisibleAreas()
      } else {
        // 步骤二的保存行为是存入数据库
        await this.saveResultBatch()
      }
    },
    /**
     * 成像任务和数传任务的详细设计结果入库
     */
    async saveResultBatch() {
      let selectedResults =
        this.$refs.targetAnalysis.$refs.xTable.getCheckboxRecords(true)
      const keys = selectedResults.map((e) => e.key)
      // 避免表格勾选不及时，数据获取
      selectedResults = this.roughList.filter((e) => keys.includes(e.key))
      if (keys.length === 0) {
        this.$toastUtil.showErrorMessage('请选择待保存结果！')
        return
      }

      /* 校验结果是否正常 */
      for (let result of selectedResults) {
        if (keys.includes(result.key) && !result.taskDetail?.settings) {
          console.log(result.taskDetail)
          this.$toastUtil.showErrorMessage(`任务“${result.name}”未进行详细设置`)
          return
        }
      }
      /* 数传任务归类入库 */
      let dataTransmissionTaskParams = []
      selectedResults
        .filter((e) => e.taskType === '数传任务')
        .forEach((result) => {
          let taskDetail = result.taskDetail
          let settings = taskDetail?.settings
          let task = {
            satelliteId: this.satellite.id,
            description: '成像任务规划创建的数传任务',
            taskType: 2,
            stationId: taskDetail.targetId,
            scheduledStartTime: taskDetail.startTime,
            scheduledEndTime: taskDetail.endTime,
            telemetryPlanId: settings?.telemetryPlanId,
            imagingTaskIds: result.associatedTasks.map((e) => e.key).join(','),
            minElevation: taskDetail.minElevation,
            maxElevation: taskDetail.maxElevation,
            codeRate: result.visibleDetail.codeRate,
          }
          dataTransmissionTaskParams.push({
            presetId: taskDetail.id,
            isNeedInstruction: !!settings?.instructionTemplate,
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            dataTransmissionTask: task,
          })
        })
      if (dataTransmissionTaskParams.length > 0) {
        let dataTransmissionPromise = await DataTransmissionTaskModel.saveBatch(
          dataTransmissionTaskParams
        )
        if (dataTransmissionPromise?.data.status) {
          this.$toastUtil.showSuccessMessage('数传任务添加成功！')
          this.$EventBus.$emit('checkConflictBatch', '成像任务')
        }
      }

      /* 成像任务归类入库 */
      let imagingTaskParams = []
      selectedResults
        .filter((e) => e.taskType !== '数传任务')
        .forEach((result) => {
          let visibleDetail = result.visibleDetail
          let settings = result.taskDetail?.settings
          let task = {
            satelliteId: this.satellite.id,
            type: 1,
            taskType: 3,
            scheduledStartTime: visibleDetail.startTime,
            scheduledEndTime: visibleDetail.endTime,
            description: result.description,
            telemetryPlanId: settings?.telemetryPlanId,
            rollAngle: settings?.taskRow.yawAngle,
            headingAngle: settings?.taskRow.headingAngle,
            pitchAngle: settings?.taskRow.pitchAngle,
            dataTransmissionTaskIds: result.dataTransmissionTaskIds
              ? Array.from(result.dataTransmissionTaskIds).join(',')
              : undefined,
            demandId: result.demandDetail?.id,
          }
          imagingTaskParams.push({
            presetId: result.key,
            isNeedInstruction: !!settings?.instructionTemplate,
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            imagingTask: task,
          })
        })
      if (imagingTaskParams.length > 0) {
        let imagingPromise = await ImagingTaskModel.saveBatch(imagingTaskParams)
        if (imagingPromise?.data.status) {
          this.$toastUtil.showSuccessMessage('成像任务添加成功！')
          this.$EventBus.$emit('checkConflictBatch', '数传任务')
        }
      }
    },
    /**
     * 向finalList某数据之后插入新数据
     * @param data 新插入的数据
     */
    insertData(data) {
      let roughList = cloneDeep(this.roughList)

      /* 将数传任务关联的成像任务对象中赋值上关联的数传任务id */
      if (data.taskType === '数传任务') {
        data.associatedTasks.forEach((task) => {
          let imagingTask = roughList.find((e) => e.key === task.key)
          if (imagingTask.dataTransmissionTaskIds) {
            imagingTask.dataTransmissionTaskIds.add(data.taskDetail.id)
          } else {
            let idSet = new Set()
            idSet.add(data.taskDetail.id)
            imagingTask.dataTransmissionTaskIds = idSet
          }
        })
      }
      roughList.splice(0, 0, data) // 随便插入一个地方，会自动根据任务时间排序
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    mouseenter() {
      console.log('mouseenter')
      this.$nextTick(() => {
        this.$refs.timeRangePicker.handleFocus()
      })
    },
    mouseleave() {
      console.log('mouseleave')
      this.$nextTick(() => {
        console.log(this.$refs.timeRangePicker)
        // this.$refs.timeRangePicker.handleBlur()
      })
    },
    /**
     * 通过satelliteSelect寻找卫星
     */
    findSatellite(satelliteSelect) {
      if (satelliteSelect.length === 2) {
        const group = this.satelliteoptions.find(
          (item) => item.value === satelliteSelect[0]
        )
        if (group) {
          const findSatellite = group.children.find(
            (item) => item.value === satelliteSelect[1]
          )
          return findSatellite?.satellite || null
        }
      }
      return null
    },

    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      this.satelliteoptions = this.formatOptions(res.data.info)
      this.initSatelliteSelect()
    },
    /**
     * 设置satelliteSelect初始值
     */
    initSatelliteSelect() {
      let isValid = false

      if (this.satellite) {
        const group = this.satelliteoptions.find(
          (item) => item.value === this.satellite.constellation
        )
        if (group) {
          const satellite = group.children.find(
            (item) => item.value === this.satellite.id
          )
          if (satellite) {
            isValid = true
          }
        }
      }
      if (
        !isValid &&
        this.satelliteoptions?.length &&
        this.satelliteoptions[0].children?.length
      ) {
        // 卫星无效时，选择第一个星座的第一个卫星
        this.satelliteSelect = [
          this.satelliteoptions[0].value,
          this.satelliteoptions[0].children[0].value,
        ]
        store.dispatch(
          'commonState/setSatellite',
          this.satelliteoptions[0].children[0].satellite
        )
      } else {
        this.satelliteSelect = [this.satellite.constellation, this.satellite.id]
      }
    },
    /**
     * 格式化卫星选择器数据
     */
    formatOptions(obj) {
      let options = []
      Object.keys(obj).forEach((key) => {
        if (obj[key].length > 0) {
          options.push({
            value: key,
            label: key,
            children: obj[key].map((item) => {
              return {
                value: item.id,
                label: item.cnName,
                satellite: item,
              }
            }),
          })
        }
      })
      return options
    },
    /**
     * 卫星选择
     */
    satelliteChange(e) {
      this.satelliteSelect = e
      const satellite = this.findSatellite(e)
      store.dispatch('commonState/setSatellite', satellite)
    },
    /**
     * 步骤切换
     */
    async switchStep(val) {
      if (this.currentStep === val) return
      if (val === 1) {
        this.changeToTargetSelect()
      } else if (val === 2) {
        await this.changeToTargetAnalysis()
      }
    },
    /**
     * 切到目标选择
     */
    changeToTargetSelect() {
      // 删除目标分析所有数据
      this.removeTargetAnalysis()
      // 回显目标选择勾选
      const checkRows = this.featureList.filter((e) =>
        this.cacheTargetSelectCheckboxKeys.includes(e.key)
      )
      this.currentStep = 1
      store.commit('imagingPlanning/SET_CURRENT_STEP', this.currentStep)
      this.$nextTick(() => {
        this.$refs.targetSelect.$refs.xTable.setCheckboxRow(checkRows, true)
        this.cacheTargetSelectCheckboxKeys = []
      })
    },
    /**
     * 切到目标分析
     */
    async changeToTargetAnalysis() {
      const flag = await this.analysisBatch()
      if (!flag) {
        return
      }
      this.currentStep = 2
      store.commit('imagingPlanning/SET_CURRENT_STEP', this.currentStep)
      this.paintRoughVisibleAreas()
    },
    /**
     * 删除目标分析所有数据
     */
    removeTargetAnalysis() {
      const roughList = this.$refs.targetAnalysis.$refs.xTable.getCheckboxRecords(true)
      const keys = roughList.map((e) => e.key)
      this.$EventBus.$emit('removeAllTargetAnalysis', keys)
    },
    /**
     * 分析结果
     */
    async analysisBatch() {
      if (!this.satelliteSelect || this.satelliteSelect.length !== 2) {
        this.$message.error('请先选择卫星')
        return
      }
      const targetList = this.$refs.targetSelect.$refs.xTable.getCheckboxRecords()
      if (targetList.length === 0) {
        this.$message.error('请先选择目标')
        return
      }
      /* 校验分析时间 */
      if (!this.timeRange || this.timeRange.length !== 2) {
        this.$message.error(`未选择规划时间！`)
        return
      }
      this.loadingText = '正在进行初步分析...'
      const params = targetList.map((target) => ({
        key: target.key,
        type: target.type,
        satelliteId: this.satelliteSelect[1],
        target: this.getGeoJson(target),
        scheduledStartTime: this.$dateUtil.formatByDefault(this.timeRange[0]),
        scheduledEndTime: this.$dateUtil.formatByDefault(this.timeRange[1]),
      }))
      /* 判断多边形是否存在交叉点，存在的话直接返回 */
      const selfIntersectionIndexs = this.selfIntersections(params)
      if (selfIntersectionIndexs.length > 0) {
        this.$message.error(
          `第${selfIntersectionIndexs.join(', ')}个图形存在交叉点，请修改之后继续分析`
        )
        return
      }
      /* 启用顺时针 */
      params.forEach((e) => {
        e.target = rewind(e.target, {
          reverse: false,
        })
      })
      this.loading = true
      const promise = await OrekitModel.analyseAllYawAngleVisibilityBatch(params)
      if (!promise.data.status) {
        this.loading = false
        return
      }
      /* 成功结果处理 */
      const targetSatVisibleDetailMap = promise.data.info
      const roughList = [] // 初步分析结果
      for (let i = 0, len = targetList.length; i < len; i++) {
        const target = targetList[i]
        const visibleDetails = targetSatVisibleDetailMap[target.key]
        if (!visibleDetails) {
          continue
        }

        visibleDetails.forEach((visibleDetail, index) => {
          let cloneTarget = cloneDeep(target)
          cloneTarget.key = this.$fun.getSnowFlakeId()
          cloneTarget.targetKey = target.key
          cloneTarget.targetName = target.name
          cloneTarget.name = `${target.name}_结果${index + 1}`
          cloneTarget.visibleDetail = visibleDetail
          cloneTarget.taskType = '成像任务'
          roughList.push(cloneTarget)
        })
      }
      /* 精细分析 */
      this.loadingText = '正在进行精细分析...'
      await this.fineAnalysis(roughList)
      this.loading = false
      if (roughList.length === 0) {
        this.$toastUtil.showErrorMessage('所有目标区域不可见！')
        return
      }
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      this.$message.success('分析完成！')
      /* 分析完成之后存储目标选择的keys，用于切回第一步时，回显checkbox */
      this.cacheTargetSelectCheckboxKeys = targetList.map((e) => e.key)
      return true
    },
    /* 绘制区域 */
    paintRoughVisibleAreas() {
      this.$nextTick(() => {
        if (this.currentStep === 1) return
        if (this.$refs.targetAnalysis?.$refs?.xTable) {
          this.$refs.targetAnalysis.$refs.xTable.setAllCheckboxRow(true)
          const keys = this.roughList.map((e) => e.key)
          this.$EventBus.$emit('paintRoughVisibleAreas', keys)
        } else {
          setTimeout(() => {
            this.paintRoughVisibleAreas()
          }, 500)
        }
      })
    },
    /**
     * 精细分析
     */
    async fineAnalysis(roughList) {
      for (let i = 0, len = roughList.length; i < len; i++) {
        let result = roughList[i]
        let promise = await this.analyseYawAngleRange(result)
        if (promise.data.status) {
          let angle = promise.data.info[0] || ''
          result.lateralSwingAngleRange = angle.replace(/[\[\]]/g, '').replace(/,/g, '，')
        }
      }
    },
    /**
     * 分析卫星侧摆角范围
     */
    async analyseYawAngleRange(result) {
      /* 生成 satelliteIdTleMap和satelliteIdYawAngleMap */
      /* 组装接口入参 */
      const scheduledStartTime = result.visibleDetail.startTime
      const scheduledEndTime = result.visibleDetail.endTime
      const geoJson = this.getGeoJson(result)
      /* 接口调用 */
      return await OrekitModel.analyseYawAngleRange(
        this.satellite.id,
        geoJson,
        scheduledStartTime,
        scheduledEndTime
      )
    },
    /**
     * 判断多边形自身是否存在交叉点, 存在时，返回第几个图形
     */
    selfIntersections(list) {
      const indexs = []
      list.forEach((e, i) => {
        if (e.type === 'point') return false
        const flag = kinks(e.target)
        if (flag.features.length > 0) {
          indexs.push(i + 1)
          return true
        }
      })
      return indexs
    },
    getGeoJson(target) {
      let positions = []
      if (target.type === 'point') {
        const { longitude, latitude } = cartesianToDegrees(target.positions)
        positions = calculatePolygonCoordinates(longitude, latitude, 10, true)
      } else {
        target.positions.forEach((cartesian3) => {
          const { longitude, latitude } = cartesianToDegrees(cartesian3)
          positions.push([longitude, latitude])
        })
      }
      const geoJson = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [positions],
        },
      }
      return geoJson
    },
    collapseTarget() {
      store.commit('imagingPlanning/SET_IS_COLLAPSE', !this.isCollapse)
    },
    /**
     * 显示数传任务规划页面
     */
    showTaskPlanningDialog() {
      const roughList = this.$refs.targetAnalysis.$refs.xTable.getCheckboxRecords(true)
      if (roughList.length === 0) {
        this.$toastUtil.showErrorMessage('未选择数传任务对应的成像任务！')
        return
      }
      this.$refs.taskPlanningDialog.showDialog(
        roughList.filter((e) => e.dataType !== '数传任务')
      )
    },
  },
}
</script>

<style lang="scss" scoped>
.target-analysis {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  height: 300px;
  transition: all 0.3s;
  z-index: 9;
  :deep(.el-loading-mask) {
    background-color: rgba($color: #fff, $alpha: 0.3) !important;
    .circular .path {
      stroke: #6dffe9;
    }
    .el-loading-text {
      color: #6dffe9;
    }
  }
  &-header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    height: 48px;
    background-color: rgba($color: #262627, $alpha: 0.7);
    backdrop-filter: blur(8px);
    .collapse-button {
      position: absolute;
      margin-left: 50%;
      transform: translateX(-50%);
      top: -18px;
      .el-button {
        height: 14px;
        padding: 0 18px;
        margin: 0;
        background: #4f4f4f;
        border: none;
        border-radius: 8px;
        .svg-icon {
          position: relative;
          top: -2px;
          width: 11px !important;
          height: 6px !important;
        }
      }
    }

    .header-label {
      display: inline-flex;
      align-items: center;
      height: 100%;
      color: #fff;
      .header-label-item {
        display: inline-flex;
        align-items: center;
        padding: 0 12px;
        .svg-icon {
          margin-right: 6px;
        }
        :deep(.el-date-editor) {
          max-width: 0;
          padding: 0;
          border: 0;
          opacity: 0;
        }
      }
    }
    .right-header {
      position: relative;
      display: flex;
      flex-wrap: nowrap;
      justify-content: flex-end;
      .result-tip {
        position: absolute;
        left: 0;
        bottom: -4px;
        transform: translateX(-100%);
        width: 210px;
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        .red-square {
          width: 10px;
          height: 10px;
          background: rgba($color: #ffa2a2, $alpha: 0.5) !important;
          margin-right: 5px;
        }
        .green-square {
          width: 10px;
          height: 10px;
          background: rgba($color: #8fbc8f, $alpha: 0.5) !important;
          margin-left: 10px;
          margin-right: 5px;
        }
        .result-tip-text {
          font-size: 12px;
          margin-right: 4px;
          color: #ccc;
        }
      }
      .el-button {
        padding: 6px 14px;
        background: #4f4f4f;
        border: none;
        .svg-icon {
          fill: #262627 !important;
          width: 20px !important;
          height: 20px !important;
        }
      }
    }
  }
  &-body {
    height: 252px;
    background-color: rgba($color: #1c1c1d, $alpha: 0.7);
    backdrop-filter: blur(8px);
    :deep(.vxe-table) {
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: #fff !important;
      }
    }
  }
}
.target-analysis-collapse {
  height: 0;
  transition: all 0.3s;
}
.info-item {
  cursor: pointer;
}
</style>

<style lang="scss">
.target-analysis-satellite-popover {
  padding: 0;
  border: none;
  background: transparent !important;
  .el-popper {
    margin: 0;
    border: none;
    background: transparent !important;
  }
  .slot-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
