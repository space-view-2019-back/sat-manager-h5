<template>
  <div class="imaging-tabs">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="新建目标" name="first">
        <common-header>
          <template #title>
            当前选中了<span class="color">{{ addTargetLength }}</span>项
            <span class="color" @click="clearTableSelection('targetRef')">清除选择</span>
            <span class="color" @click="addDemands">添加需求</span>
          </template>
        </common-header>
        <common-table
          ref="targetRef"
          :config-width="160"
          :is-show-index="true"
          :is-show-selection="true"
          :table-column="targetColumn"
          :table-config="targetConfig"
          :table-data="tableData"
          refs="targetRef"
          @optionEvent="optionEvent"
          @selectionChangeFun="targetSelectChange"
        >
        </common-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button" @click="startAnaly">开始分析</el-button>
          <el-button @click="clearAllTarget">清空所有</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="需求列表" name="second">
        <div class="demand-put">
          <el-input placeholder="请输入内容" size="mini"/>
          <el-button type="primary">搜索</el-button>
        </div>
        <common-header>
          <template #title>
            当前选中了<span class="color">{{ demandLength }}</span>项
            <span class="color" @click="clearTableSelection('demandRef')">清除选择</span>
            <span class="color" @click="activeName = 'first'">添加需求</span>
          </template>
        </common-header>
        <common-table
          ref="demandRef"
          :config-width="160"
          :is-show-index="true"
          :is-show-selection="true"
          :table-column="demandColumn"
          :table-config="demandConfig"
          :table-data="demandTable"
          refs="demandRef"
          @optionEvent="optionEvent"
          @selectionChangeFun="demandSelectChange"
        >
        </common-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button">开始分析</el-button>
          <el-button @click="delDemandsFun">删除需求</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="分析结果" name="third">
        <el-table
          ref="resultTable"
          :data="resultList"
          header-cell-class-name="table-header-style"
          height="400"
          stripe
          @selection-change="resultSelectChange">
          <el-table-column type="selection"></el-table-column>
          <el-table-column label="序号" type="index"></el-table-column>
          <el-table-column label="目标名称" prop="targetArea">
          </el-table-column>
          <el-table-column label="需求类型">
            <template>
              <span> 可见范围需求 </span>
            </template>
          </el-table-column>
          <el-table-column label="开始时间" prop="startTime"></el-table-column>
          <el-table-column label="结束时间" prop="endTime"></el-table-column>
          <el-table-column label="持续时长">
            <template slot-scope="{row}">
              {{ row.duration || 0 }}秒
            </template>
          </el-table-column>
          <el-table-column label="云量" prop="">
            <template slot-scope="{row}">
              <el-tooltip :content="row.cloudData.time || '无'" class="item" effect="dark" placement="top">
                <span>{{ row.cloudData.cloud }}%</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="太阳高度角" prop="">
            <template>
              <span>--</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button" @click="addResult">添加任务</el-button>
          <el-button @click="deleteResult">删除结果</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="待规划任务" name="four">
        <common-table
          ref="planRef"
          :config-width="160"
          :is-show-index="true"
          :is-show-selection="true"
          :table-column="planColumn"
          :table-config="planConfig"
          :table-data="planList"
          refs="planRef"
          @optionEvent="optionEvent"
          @selectionChangeFun="planChange"
        >
        </common-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button" @click="submitPlain">提交到任务列表</el-button>
          <el-button @click="clearPlan">清空不可见目标</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-dialog
      :visible.sync="dialogVisible"
      append-to-body
      title="分析条件设置"
      width="70%"
      @closed="closedDialog">
      <el-table
        :data="setData"
        header-cell-class-name="table-header-style"
        stripe
        style="width: 100%"
        @selectionChangeFun="startSelectChange">
        <el-table-column label="目标区域" prop="targetArea" width="120">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-input v-model="row.targetArea"/>
            </template>
            <template v-else>
              <span>{{ row.targetArea || '未命名' }}</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="侧摆角范围(°)" prop="selection" width="150">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-input v-model.number="row.rollAngle"/>
            </template>
            <template v-else>
              <span>{{ row.rollAngle || 0 }}</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="俯仰角(°)" prop="selection" width="120">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="偏转角(°)" prop="selection" width="120">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="分析时间" prop="selection">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-date-picker v-model="row.taskTime" class="param-query__time-condition" end-placeholder="结束时间"
                              range-separator="至" size="small" start-placeholder="开始时间"
                              type="datetimerange"
                              value-format="yyyy-MM-dd HH:mm:ss">
              </el-date-picker>
            </template>
            <template v-else>
              <span>{{ row.taskTime || '默认前后12小时' }}</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="选择轨道" prop="selection" width="150">
          <template slot-scope="{row, $index}">
            <template v-if="row.set">
              <el-button @click="changeTrack(row, $index)">选择轨道</el-button>
            </template>
            <template v-else>
              <span v-if="row.orbitData || orbit.data">默认已选中轨道</span>
              <span v-else>未选择轨道</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-button type="text" @click="setChange(row, false)">保存</el-button>
              <!--              <el-button type="text" @click="setChange(row, false)">取消</el-button>-->
            </template>
            <template v-else>
              <el-button type="text" @click="setChange(row, true)">编辑</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div slot="footer" class="imaging-btn-list">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button class="tab-active-button" @click="saveStart">确 定</el-button>
      </div>
    </el-dialog>
    <el-dialog
      :modal-append-to-body="false"
      :visible.sync="submitVisible"
      title="需求提交"
      width="50%">
      <el-form ref="targetFrom" :model="targetFrom" label-width="100px">
        <el-form-item label="任务命名">
          <el-input v-model="targetFrom.demand.name" placeholder="请输入自定义任务名称"></el-input>
        </el-form-item>
        <el-form-item label="所选卫星">
          <el-select v-model="targetFrom.satelliteIds" multiple placeholder="请选择卫星">
            <el-option
              v-for="(item, index) in satellitesList"
              :key="index"
              :label="item.cnName"
              :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="云量限制">
          <el-input v-model.number="targetFrom.demand.cloudPercent" placeholder="云量百分百,0-100,默认25"></el-input>
        </el-form-item>
        <el-form-item label="侧摆要求">
          <el-input v-model="targetFrom.demand.sideSwing" placeholder="侧摆要求"></el-input>
        </el-form-item>
        <el-form-item label="需求时间">
          <el-date-picker
            v-model="timeRange"
            align="center"
            end-placeholder="结束日期"
            range-separator="至"
            start-placeholder="开始日期"
            style="width: 100%"
            type="daterange"
            value-format="yyyy-MM-dd HH:mm:ss">
          </el-date-picker>
        </el-form-item>

        <el-form-item label="拍摄频次">
          <el-input v-model="targetFrom.demand.frequency" placeholder="拍摄频次">
            <template slot="append">分钟一次</template>
          </el-input>
        </el-form-item>
        <el-form-item label="任务优先级">
          <el-input v-model="targetFrom.demand.priority" placeholder="0-100,数值越小优先级越高,默认为100">
          </el-input>
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input v-model="targetFrom.demand.demandDesc" type="textarea">
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="submitVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveTarget">确 定</el-button>
      </div>
    </el-dialog>
    <taskDialog @setTaskInfo="setTaskInfo"/>
  </div>
</template>

<script>
import CommonHeader from './CommonHeader'
import CommonTable from '../../../../components/CommonTable'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import { mapGetters, mapState } from 'vuex'
import store from 'store/store'
import moment from 'moment'
import SubscribeModel from 'api/sat-user/SubscribeModel'
import DemandModel from 'api/platform-demand/DemandModel'
import taskDialog from './taskDialog'
import { cloneDeep } from 'lodash'
import ImagingTaskModel from 'api/sat-task/ImagingTaskModel'

const geojsonRewind = require('geojson-rewind')

export default {
  name: 'Tags',
  data () {
    return {
      activeName: 'first', // 新建目标数据
      addData: [],
      dialogVisible: false,
      submitVisible: false,
      targetFrom: {
        demand: {}
      },
      setData: [], // 新建目标表格数据
      // 新建目标表格选中数量
      addTargetLength: 0,
      targetConfig: [
        {
          label: '删除目标',
          type: 'text',
          event: 'delTargetFun'
        }, {
          label: '添加需求',
          type: 'text',
          event: 'addTargetFun'
        }],
      targetColumn: [
        {
          label: '目标区域',
          prop: 'targetArea',
          width: 80
        }, {
          label: '区域类型',
          prop: 'type'
        }, {
          label: '创建时间',
          prop: 'createTime',
          width: 155,
          sortable: true
        }],
      demandColumn: [
        {
          label: '需求名称',
          prop: 'name'
        }, {
          label: '需求描述',
          prop: 'demandDesc'
        }, {
          label: '优先级',
          prop: 'priority'
        }, {
          label: '频次要求',
          prop: 'frequency'
        }, {
          label: '侧摆要求',
          prop: 'sideSwing'
        }, {
          label: '用户',
          prop: 'userName'
        }, {
          label: '备注',
          prop: ''
        }],
      demandConfig: [{
        label: '删除需求',
        type: 'text',
        event: 'delDemandFun'
      }, {
        label: '开始分析',
        type: 'text',
        event: 'startDemandFun'
      }],
      demandTable: [],
      satellitesList: [],
      resultIds: [],
      demandLength: 0,
      selectDemand: [],
      // 动态在图像上显示的图形
      showCesiumImage: [],
      timeRange: null,
      resultSelect: [],
      planColumn: [
        {
          label: '类型',
          prop: 'name',
          render: () => {
            return '成像'
          }
        }, {
          label: '目标',
          prop: 'demandDesc',
          render: (row, index) => {
            return '规划目标' + index
          }
        }, {
          label: '开始时间',
          prop: 'startTime'
        }, {
          label: '结束时间',
          prop: 'endTime'
        }],
      planConfig: [
        {
          label: '设置详细信息',
          type: 'text',
          event: 'setPlanFun',
          render: (row) => {
            if (row?.isSet) {
              return '已设置详细'
            } else {
              return '设置详细信息'
            }
          }
        },
        {
          label: '删除任务',
          type: 'text',
          event: 'delPlanFun'
        }
        // isSet
      ],
      // planTable: JSON.parse(localStorage.getItem('planLocal')) || [],
      // planTable: [],
      selectPlanTable: [],
      trackIndex: 0,
      saveData: [],
      tableData: [],
      isUpdate: false
    }
  },
  components: {
    CommonHeader,
    CommonTable,
    taskDialog
  },
  watch: {
    showCesiumImage: {
      deep: true,
      handler (newData) {
        // this.$emit('remove')
        console.log(newData)
      }
    },
    targetTable: {
      deep: true,
      handler (newData) {
        this.saveData = cloneDeep(newData)
        this.tableData = cloneDeep(newData)
      }
    }
  },
  computed: {
    ...mapGetters(['targetTable', 'manualList', 'resultList', 'resultListAuto', 'planList']),
    ...mapState({
      orbit: state => state.missionPlanning.orbit,
      satellite: state => state.missionPlanning.satellite
    })
  },
  mounted () {
    this.$EventBus.$on('finishOrbit', () => {
      // 设置轨道
      if (this.setData.length > 0) {
        this.setData[this.trackIndex].orbitData = this.orbit.data
      }
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('finishOrbit')
  },
  created () {
    this.getUserSubscribeList()
    this.getTargetList()
  },
  methods: {
    // 获取订阅的卫星
    async getUserSubscribeList () {
      let res = await SubscribeModel.subscribableSatList()
      const {
        data: {
          info,
          status
        }
      } = res
      if (status) {
        this.satellitesList = info
      }
    },
    // 切换tab
    handleClick (e) {
    },
    // 开始分析
    startAnaly () {
      if (this.setData.length < 1) {
        this.$message.warning('请先选择目标')
        return
      }
      // if (!this.orbit.data) {
      //   this.$message.warning('请先选择轨道')
      //   return
      // }
      this.dialogVisible = true
    },
    // 初始设置选中
    toggleSelection (rows) {
      if (rows) {
        rows.forEach(row => {
          this.$refs.resultTable.toggleRowSelection(row)
        })
      }
    },
    // 保存开始分析
    async saveStart () {
      if (!this.orbit.data) {
        this.$message.warning('请先选择轨道')
        return
      }
      const { id } = this.satellite
      // const features = []
      for (let i = 0; i < this.setData.length; i++) {
        const v = this.setData[i]
        if (!v.orbitData && !this.orbit.data) {
          this.$message.warning('所有目标都需选择轨道')
          return
        }
        const features = [v?.data]
        const satelliteIdTleMap = {}
        satelliteIdTleMap[id] = v.orbitData || this.orbit.data
        const satelliteIdYawAngleMap = {}
        satelliteIdYawAngleMap[id] = v.rollAngle || 0
        const date1 = moment().subtract(12, 'hours').format('YYYY-MM-DD HH:mm:ss')
        const date2 = moment().subtract(-12, 'hours').format('YYYY-MM-DD HH:mm:ss')
        const target = {
          type: 'FeatureCollection',
          features
        }
        const data = {
          satelliteIds: [id],
          satelliteIdTleMap,
          satelliteIdYawAngleMap,
          // 返回正确的绘制点
          target: geojsonRewind(target),
          scheduledStartTime: v.taskTime ? v.taskTime[0] : date1,
          scheduledEndTime: v.taskTime ? v.taskTime[1] : date2
        }
        this.$message.info('分析中,分析完成后将在地图上显示')
        this.dialogVisible = false
        try {
          const res = await OrekitModel.analyseAreaVisibilityWidely(data)
          const { data: { info = [] } } = res
          if (info.length > 0 && info[0].length > 0) {
            this.$message.success('分析成功')
            this.activeName = 'third'
            await store.dispatch('imagingPlanning/setGeoJson', [info[0], data, v])
            // 设置默认选择前20.
            this.toggleSelection(this.resultList)
          } else {
            this.$message.info('当前区域不可见')
          }
        } catch (err) {
          this.$message.error('分析失败')
        }
      }
    },
    // 开始分析多选
    startSelectChange (e) {
      console.log(e)
    },
    // 需求列表多选事件
    targetSelectChange (e = []) {
      this.showCesiumImage = cloneDeep(e)
      this.setData = cloneDeep(e)
      this.addTargetLength = e.length
      // 控制图形显隐
      const ids = e.map(v => v.id)
      // this.draw.viewImplicit()
      this.$parent?.viewImplicit(ids, 'draw')
    },
    // 需求多选
    demandSelectChange (e) {
      this.selectDemand = e
      this.demandLength = e.length
    },
    // 添加需求按钮事件
    addTargetFun ({
      index,
      row
    }) {
      const { data: { geometry = [] } } = row
      this.targetFrom = {
        demand: {}
      }
      this.targetFrom.demand.demandGeoms = [geometry]
      this.submitVisible = true
    },
    // 清空所有新增的需求
    clearAllTarget () {
      this.$emit('remove')
      store.dispatch('imagingPlanning/setTarget', [])
      // this.targetTable = []
      /**
       *  二维专用
       * this.manualList.forEach(v => {
       * v?.remove()
       * })
       * store.dispatch('imagingPlanning/setManual', [])
       * store.dispatch('imagingPlanning/setTarget', [])
       * localStorage.setItem('targetTable', JSON.stringify(this.targetTable))
       * */
    },
    // 删除需求按钮事件
    delTargetFun ({ row }) {
      this.$emit('removeOne', row)

      const { id = null } = row
      const index = this.targetTable.map(v => v.id).indexOf(id)
      if (index > -1) {
        this.targetTable.splice(index, 1)
        localStorage.setItem('targetTable', JSON.stringify(this.targetTable))
      }
      /*
       const { _leaflet_id: id = null } = row
       const index = this.targetTable.map(v => v._leaflet_id).indexOf(id)
       // 删除图形
       if (index > -1) {
       this.manualList[index]?.remove()
       this.targetTable.splice(index, 1)
       const data = this.manualList
       data.splice(index, 1)
       store.dispatch('imagingPlanning/setManual', data)

       localStorage.setItem('targetTable', JSON.stringify(this.targetTable))
       } **/
    },
    // 需求列表操作时事件 row当前行数据 index 当前行index列
    optionEvent ({
      event,
      row,
      index
    }) {
      this[event]({
        row,
        index
      })
    },
    // 清除表格选择
    clearTableSelection (ref) {
      this.$refs[ref]?.setCurrent(ref)
      // targetRef
    },
    resultSelectChange (e) {
      const arr = []
      const ids = []
      e.forEach(v => {
        arr.push(v.id)
        v?.ids.forEach(id => ids.push(id))
      })
      this.resultSelect = e
      this.resultIds = arr
      this.$parent?.viewImplicit(ids, 'echo')
    },
    deleteResult () {
      if (this.resultSelect.length > 0) {
        this.$emit('deleteResult', this.resultSelect)
      }
    },
    // 设置行编辑
    setChange (row, status) {
      this.$set(row, 'set', status)
      if (!status) {
        const { id } = row
        this.isUpdate = true
        const index = this.saveData.findIndex(v => v.id === id)
        if (index > -1) {
          this.saveData[index] = { ...row }
        }
      }
    },
    // 选择轨道
    changeTrack (row, index) {
      if (!row.taskTime || row.taskTime.length < 1) {
        this.$message.warning('请先选择规划时间')
        return
      }
      store.commit('missionPlanning/SET_TASK_TIME', row.taskTime)
      const that = this
      setTimeout(() => {
        that.trackIndex = index
        that.$EventBus.$emit('showOrbitSelectPage')
      }, 100)
    },
    // 保存需求
    async saveTarget () {
      if (!this.timeRange) {
        this.$message.warning('请选择时间')
        return
      }
      this.targetFrom.demand.startTime = this.timeRange[0]
      this.targetFrom.demand.endTime = this.timeRange[1]
      const res = await DemandModel.saveOrUpdate(this.targetFrom)
      const {
        data: {
          status = false,
          info = ''
        }
      } = res
      if (status) {
        this.$message.success(info)
        await this.getTargetList()
        this.submitVisible = false
      } else {
        this.$message.success('需求提交失败,请检查参数是否正常！')
      }
    },
    async getTargetList () {
      const res = await DemandModel.queryDemandList({})
      const {
        data: {
          status = false,
          info = {}
        }
      } = res
      const arr = []
      if (status) {
        Object.keys(info).forEach(v => {
          Object.keys(info[v]).forEach(key => {
            info[v][key].forEach(item => {
              arr.push(item)
            })
          })
        })
      }
      this.demandTable = arr
    },
    async delDemandFun ({
      row,
      index
    }) {
      const { id } = row
      const res = await DemandModel.deleteDemandList([id])
      const { data: { status = false } } = res
      if (status) {
        this.$message.info('删除成功')
        this.demandTable.splice(index, 1)
      }
    },
    startDemandFun ({ row }) {
      const {
        geom = {},
        startTime: scheduledStartTime,
        endTime: scheduledEndTime,
        satelliteId = ''
      } = row
      const form = {
        satelliteIds: [],
        satelliteIdYawAngleMap: {},
        satelliteIdTleMap: {},
        target: {
          type: 'FeatureCollection',
          features: [JSON.parse(geom)]
        },
        scheduledStartTime,
        scheduledEndTime
      }
      satelliteId.split(',').forEach(v => {
        form.satelliteIds.push(v)
        form.satelliteIdYawAngleMap[v] = 0
      })
      // form.satelliteIds
    },
    // 删除需求
    async delDemandsFun () {
      if (this.selectDemand.length < 1) {
        this.$message.warning('请至少选择一个需求')
        return
      }
      const ids = []
      this.selectDemand.forEach(v => ids.push(v.id))
      const res = await DemandModel.deleteDemandList(ids)
      const { data: { status = false } } = res
      if (status) {
        await this.getTargetList()
        this.$message.info('删除成功')
      }
    },
    // 添加需求（包含多个目标）.
    addDemands () {
      if (this.setData.length < 1) {
        this.$message.warning('请选择至少一个需求')
        return
      }
      this.targetFrom = {
        demand: {}
      }
      const arr = []
      this.setData.forEach(row => {
        const { data: { geometry = [] } } = row
        arr.push(geometry)
      })
      this.targetFrom.demand.demandGeoms = arr
      this.submitVisible = true
    },
    // 添加到任务
    addResult () {
      if (this.resultSelect.length < 1) {
        this.$message.warning('请选择至少一个任务')
        return
      }
      // this.resultSelect.
      const planTable = [...this.planList, ...this.resultSelect]
      this.$store.dispatch('imagingPlanning/setPlan', planTable)
      const ids = []
      this.resultSelect.forEach(v => {
        ids.push(v.id)
      })
      ids.forEach(v => {
        const index = this.resultList.findIndex(item => item.id === v)
        this.resultList.splice(index, 1)
      })
      // resultList
      store.dispatch('imagingPlanning/setResultList', this.resultList)
      this.deleteResult()
      // this.savePlanToLocal(this.planTable)
      this.activeName = 'four'
    },
    // 保存到本地 待规划任务
    savePlanToLocal (data) {
      localStorage.setItem('planLocal', JSON.stringify(data))
    },
    // 设置详细信息
    setPlanFun ({ row }) {
      // if (row?.isSet) return
      this.$EventBus.$emit('imagingTaskEditDialog', row)
    },
    closedDialog () {
      if (this.isUpdate) {
        this.tableData = cloneDeep(this.saveData)
        // store.dispatch('imagingPlanning/setTarget', this.saveData)
        store.dispatch('imagingPlanning/setTarget', cloneDeep(this.saveData))
        // this.$set(this.targetTable)
        this.isUpdate = false
      }
      this.setData = cloneDeep(this.showCesiumImage)
    },
    // 清空不可见目标
    clearPlan () {
      const data = cloneDeep(this.planList)
      const ids = []
      for (let i = 0; i < data.length; i++) {
        if (data[i].disabled) {
          ids.push(data[i].id)
        }
      }
      const newData = data.filter(v => {
        return ids.indexOf(v.id) < 0
      })
      this.$store.dispatch('imagingPlanning/setPlan', newData)
      // this.savePlanToLocal(this.planTable)
    },
    // 设置任务信息
    async setTaskInfo ({
      params,
      planRow
    }) {
      const {
        id,
        startTime,
        endTime
      } = planRow
      const start = moment(startTime)
      const end = moment(endTime)
      // 取时间前后十分钟

      const planTable = cloneDeep(this.planList)
      // this.$store.dispatch('imagingPlanning/setPlan', newData)
      const scheduledStartTime = moment(start).subtract(10, 'm').format('YYYY-MM-DD HH:mm:ss')
      const scheduledEndTime = moment(end).subtract(-10, 'm').format('YYYY-MM-DD HH:mm:ss')
      const { rollAngle } = params
      const index = planTable.findIndex(v => v.id === id)
      planTable[index].isSet = true
      planTable[index].params = params
      await this.$store.dispatch('imagingPlanning/setPlan', planTable)
      // this.$set(this.planList[index])
      // this.savePlanToLocal(this.planTable)
      const { feature } = cloneDeep(planRow)
      feature.scheduledEndTime = scheduledEndTime
      feature.scheduledStartTime = scheduledStartTime
      Object.keys(feature.satelliteIdYawAngleMap).forEach(v => {
        feature.satelliteIdYawAngleMap[v] = rollAngle
      })
      this.$message.info('分析中,分析完成后将在地图上显示')
      try {
        const res = await OrekitModel.analyseAreaVisibility(feature)
        const { data: { info = [] } } = res
        if (info.length > 0 && info[0].length > 0) {
          const {
            startTime,
            endTime
          } = info[0][0]
          this.$parent.resultGeo(info, id)
          this.$message.success('分析成功')
          planTable[index].disabled = false
          planTable[index].startTime = startTime
          planTable[index].endTime = endTime
          await this.$store.dispatch('imagingPlanning/setPlan', planTable)
          // this.savePlanToLocal(this.planTable)
        } else {
          this.$message.info('当前区域不可见')
          this.clearTableSelection('planRef')
          planTable[index].disabled = true
          // this.planList[index].disabled = true
          // this.$set(this.planList[index], 'disabled', true)
          // this.$set(this.planList)
          await this.$store.dispatch('imagingPlanning/setPlan', planTable)
          // this.savePlanToLocal(this.planTable)
        }
      } catch (err) {
        this.$message.error('分析失败')
      }
    },
    // 任务多选
    planChange (row) {
      this.selectPlanTable = row
      const arr = []
      const ids = []
      row.forEach(v => {
        arr.push(v.id)
        v?.ids.forEach(id => ids.push(id))
      })
      this.$parent?.viewImplicit(ids, 'echo')
    },
    // 提交到成像任务列表
    async submitPlain () {
      if (this.selectPlanTable.length < 1) return
      const params = []
      for (let i = 0; i < this.selectPlanTable.length; i++) {
        params.push(this.selectPlanTable[i].params)
        if (!this.selectPlanTable[i].isSet) {
          this.$message.warning('选中任务中存在未设置详细信息项！')
          return
        }
      }

      let tasks = []
      params.forEach(param => {
        let task = {
          isNeedInstruction: param.isNeedInstruction,
          instructionTemplate: param.instructionTemplate,
          templateOptions: param.templateOptions,
          imagingTask: param
        }
        tasks.push(task)
      })
      let promise = await ImagingTaskModel.saveBatch(tasks)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('成像任务新增成功')
        // await this.$router.push('/taskManagement')
      }
    },
    // 删除任务
    delPlanFun ({ index }) {
      const planTable = cloneDeep(this.planList)
      planTable.splice(index, 1)
      this.$store.dispatch('imagingPlanning/setPlan', planTable)
      // this.savePlanToLocal(this.planTable)
    }
  }
}
</script>

<style lang="scss">
.imaging-tabs {
  .imaging-btn-list {
    margin-top: 10px;
    text-align: right;
    padding-right: 20px;

    .tab-active-button {
      background-color: #2b9ad2;
      color: #FFFFFF;
      margin-right: 10px;
    }
  }

  .el-select, .el-range-editor.el-input__inner {
    width: 100%;
  }

  .demand-put {
    display: flex;
    margin-bottom: 10px;

    .el-input {
      margin-right: 10px;
    }

    .el-button {
      height: 28px;
      line-height: 28px;
      padding: 0 20px;
    }
  }

  .el-table__body-wrapper::-webkit-scrollbar {
    display: block !important;
    height: 8px;
    width: 5px;
    background: #F5F5F5;
  }

  .el-table__body-wrapper::-webkit-scrollbar-thumb {
    background-color: #AAA;
    border-radius: 10px;
    background-image: -webkit-linear-gradient(
        90deg, rgba(0, 0, 0, .2) 25%, transparent 25%, transparent 50%, rgba(0, 0, 0, .2) 50%, rgba(0, 0, 0, .2) 75%, transparent 75%, transparent);
  }
}
</style>
