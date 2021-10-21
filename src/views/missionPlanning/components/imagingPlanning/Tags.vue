<template>
  <div class="imaging-tabs">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="新建目标" name="first">
        <common-header>
          <template #title>
            当前选中了<span class="color">{{ addTargetLength }}</span>项
            <span class="color" @click="clearTableSelection('targetRef')">清除选择</span>
            <span class="color">添加需求</span>
          </template>
        </common-header>
        <common-table
          ref="targetRef"
          :config-width="160"
          :is-show-index="true"
          :is-show-selection="true"
          :table-column="targetColumn"
          :table-config="targetConfig"
          :table-data="targetTable"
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
            当前选中了<span class="color">{{ addTargetLength }}</span>项
            <span class="color" @click="clearTableSelection('demandRef')">清除选择</span>
            <span class="color">添加需求</span>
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
          @selectionChangeFun="targetSelectChange"
        >
        </common-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button">开始分析</el-button>
          <el-button>删除需求</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="分析结果" name="third">
        <el-table
          :data="resultList"
          header-cell-class-name="table-header-style"
          stripe
          style="width: 100%"
          @selection-change="resultSelectChange">
          <el-table-column type="selection" width="55"></el-table-column>
          <el-table-column label="序号" type="index" width="55"></el-table-column>
          <el-table-column label="目标名称" prop="selection">
            <template slot-scope="scope">
              <span> 目标 {{ scope.$index }} </span>
            </template>
          </el-table-column>
          <el-table-column label="需求类型">
            <template>
              <span> 可见范围需求 </span>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="createTime"></el-table-column>
        </el-table>
        <div class="imaging-btn-list">
          <el-button class="tab-active-button">添加任务</el-button>
          <el-button @click="deleteResult">删除结果</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-dialog
      :modal-append-to-body="false"
      :visible.sync="dialogVisible"
      title="分析条件设置"
      width="60%">
      <el-table
        :data="setData"
        header-cell-class-name="table-header-style"
        stripe
        style="width: 100%"
        @selectionChangeFun="startSelectChange">
        <el-table-column label="目标区域" prop="targetArea"></el-table-column>
        <el-table-column label="侧仰角(°)" prop="selection">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="俯仰角(°)" prop="selection">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="偏转角(°)" prop="selection">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="分析时间" prop="selection">
          <template>
            <span>默认</span>
          </template>
        </el-table-column>
        <el-table-column label="选择轨道" prop="selection">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-button @click="changeTrack">选择轨道</el-button>
            </template>
            <template v-else>
              <span>默认</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="{row}">
            <template v-if="row.set">
              <el-button type="text">保存</el-button>
              <el-button type="text" @click="setChange(row, false)">取消</el-button>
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
          <el-input v-model="targetFrom.name" placeholder="请输入自定义任务名称"></el-input>
        </el-form-item>
        <el-form-item label="所选卫星">
          <el-select v-model="targetFrom.selectedSatIds" placeholder="请选择卫星">
            <el-option
              v-for="(item, index) in satellitesList"
              :key="index"
              :label="item.cnName"
              :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="云量限制">
          <el-input v-model.number="targetFrom.cloudPercent" placeholder="云量百分百,0-100,默认25"></el-input>
        </el-form-item>
        <el-form-item label="需求时间">
          <el-date-picker
            v-model="targetFrom.timeRange"
            align="center"
            end-placeholder="结束日期"
            range-separator="至"
            start-placeholder="开始日期"
            style="width: 100%"
            type="daterange">
          </el-date-picker>
        </el-form-item>

        <el-form-item label="拍摄频次">
          <el-input v-model="targetFrom.frequency" placeholder="云量百分百,0-100,默认25">
            <template slot="append">小时一次</template>
          </el-input>
        </el-form-item>
        <el-form-item label="任务优先级">
          <el-input v-model="targetFrom.priority" placeholder="0-100,数值越小优先级越高,默认为100">
          </el-input>
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input v-model="targetFrom.demandDesc" type="textarea">
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="submitVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitVisible = false">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import CommonHeader from './CommonHeader'
import CommonTable from './CommonTable'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import { mapGetters, mapState } from 'vuex'
import store from 'store/store'
import moment from 'moment'
import SubscribeModel from 'api/sat-user/SubscribeModel'

export default {
  name: 'Tags',
  data () {
    return {
      activeName: 'first', // 新建目标数据
      addData: [],
      dialogVisible: false,
      submitVisible: false,
      targetFrom: {},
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
          label: '目标名称',
          prop: ''
        }, {
          label: '需求类型',
          prop: ''
        }, {
          label: '创建时间',
          prop: ''
        }],
      demandConfig: [{
        label: '删除目标',
        type: 'text'
      }, {
        label: '添加需求',
        type: 'text'
      }],
      demandTable: [],
      satellitesList: [],
      resultIds: []
    }
  },
  components: {
    CommonHeader,
    CommonTable
  },
  computed: {
    ...mapGetters(['targetTable', 'manualList', 'geoJsonList', 'resultList', 'resultListAuto']),
    ...mapState({
      orbit: state => state.missionPlanning.orbit,
      satellite: state => state.missionPlanning.satellite,
      taskTime: state => state.missionPlanning.taskTime
    })
  },
  created () {
    this.getUserSubscribeList()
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
    // 保存开始分析
    async saveStart () {
      if (!this.orbit.data) {
        this.$message.warning('请先选择轨道')
        return
      }
      const { id } = this.satellite
      const satelliteIdTleMap = {}
      satelliteIdTleMap[id] = this.orbit.data
      const satelliteIdYawAngleMap = {}
      satelliteIdYawAngleMap[id] = 0
      const features = []
      console.log(this.setData)
      this.setData.forEach(v => {
        console.log(v)
        features.push(v?.data)
      })
      console.log(features)
      // this.setData.forEach(v => {
      //   features.push(v.geoJson)
      // })
      // 取前后12小时
      const date1 = moment().subtract(12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const date2 = moment().subtract(-12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const data = {
        satelliteIds: [id],
        satelliteIdTleMap,
        satelliteIdYawAngleMap,
        target: {
          type: 'FeatureCollection',
          features
        },
        scheduledStartTime: this.taskTime[0] || date1,
        scheduledEndTime: this.taskTime[1] || date2
      }
      console.log(data)
      this.$message.info('分析中,分析完成后将在地图上显示')
      this.dialogVisible = false
      try {
        const res = await OrekitModel.analyseAreaVisibility(data)
        const { data: { info = [] } } = res
        if (info.length > 0 && info[0].length > 0) {
          this.$message.success('分析成功')
          await store.dispatch('imagingPlanning/setGeoJson', [...info[0]])
        } else {
          this.$message.info('当前区域不可见')
        }
      } catch (err) {
        console.log(err)
        this.$message.error('分析失败')
      }
    },
    // 开始分析多选
    startSelectChange (e) {
      console.log(e)
    },
    // 需求列表多选事件
    targetSelectChange (e) {
      this.setData = e
      this.addTargetLength = e.length
    },
    // 添加需求按钮事件
    addTargetFun () {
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
      e.forEach(v => {
        arr.push(v.id)
      })
      this.resultIds = arr
    },
    deleteResult () {
      if (this.resultIds.length > 0) {
        this.$emit('deleteResult', this.resultIds)
        // store.dispatch('imagingPlanning/delResultItem', this.resultIds)
        this.resultIds = []
      }
    },
    // 设置行编辑
    setChange (row, status) {
      this.$set(row, 'set', status)
    },
    // 选择轨道
    changeTrack () {
      if (this.taskTime.length < 1) {
        this.$message.warning('请先选择规划时间')
        return
      }
      this.$EventBus.$emit('showOrbitSelectPage')
    }
  }
}
</script>

<style lang="scss">
.imaging-tabs {
  .imaging-btn-list {
    margin-top: 10px;
    text-align: right;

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
}
</style>
