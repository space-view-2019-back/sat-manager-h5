<template>
  <div id="function-menu-card">
    <!-- 菜单选项-->
    <div class="menu-header">
      <el-row type="flex" align="middle">
        <el-col style="margin: 10px 0;" :span="5">
          <svg style="margin-right: 0.5rem" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconRectangleCopy"></use>
          </svg>
          <span>选择卫星：</span>
        </el-col>
        <el-col :span="5">
          <el-row>
            <el-col :span="5">
              <svg style="cursor: pointer" @click="satOptionDialogVisible=true" class="icon demand-view-icon"
                   aria-hidden="true">
                <use xlink:href="#iconjia"></use>
              </svg>
            </el-col>
            <el-col :span="14">
              <div class="selected-sat-container">
                <span v-if="selectedSats.length===0">暂未选择</span>
                <span v-for="(item, key) in selectedSats" :key="key">
                  {{ item.cnName }}
                </span>
              </div>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="5">
          <svg style="margin:0 10px" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconhuabanfuben"></use>
          </svg>
          <span>云量要求：</span>
        </el-col>
        <el-col :span="5">
          <el-input v-model.number="demandForm.cloudPercent" size="mini" placeholder="≤ 0-100"></el-input>
        </el-col>
        <el-col class="header-item" :span="1">
          <span>%</span>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between" align="middle">
        <el-col :span="5">
          <svg style="margin-right: 0.5rem" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconquyu"></use>
          </svg>
          <span>空间位置：</span>
        </el-col>
        <el-col :span="5">
          <el-input placeholder="快速定位" size="mini"></el-input>
        </el-col>
        <el-col class="header-item" :span="3">
          <span>点：</span>
          <svg style="cursor: pointer" @click="point" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#icondot-circle"></use>
          </svg>
        </el-col>
        <el-col class="header-item" :span="3">
          <span>矩形：</span>
          <svg style="cursor: pointer" @click="rectangle" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconjuxing"></use>
          </svg>
        </el-col>
        <el-col class="header-item" :span="4">
          <span>多边形：</span>
          <svg style="cursor: pointer" @click="polygon" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconduobianxing"></use>
          </svg>
        </el-col>
        <el-col class="header-item" :span="4">
          <el-button size="mini" type="primary" plain>手动录入</el-button>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between" align="middle">
        <el-col :span="5">
          <svg style="margin-right: 0.5rem" class="icon demand-view-icon" aria-hidden="true">
            <use xlink:href="#iconriqifanwei"></use>
          </svg>
          <span>时间范围：</span>
        </el-col>
        <el-col class="header-item" :span="13">
          <el-date-picker
            size="mini"
            v-model="demandForm.timeRange"
            type="daterange"
            align="center"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期">
          </el-date-picker>
        </el-col>
        <el-col class="header-item" :span="6">
          <el-button size="mini" type="primary" @click="preSubmitDemand">提 交</el-button>
          <el-button size="mini">检 索</el-button>
        </el-col>
      </el-row>
    </div>
    <!--需求内容列表-->
    <DemandTable ref="demandTable"></DemandTable>
    <!-- 以下为弹出框-->
    <!-- 卫星选择弹出框-->
    <el-dialog title="选择卫星" :visible.sync="satOptionDialogVisible" :modal="false" width="35%">
      <el-table :data="subscribedSatellites" highlight-current-row max-height="50%" ref="satSelectTable"
                @selection-change="handleSatSelectionChange">
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
        <el-table-column property="alias" label="代号"></el-table-column>
        <el-table-column property="cnName" label="卫星"></el-table-column>
        <el-table-column label="是否可用">
          <template slot-scope="scope">{{ scope.row.status ? '可用' : '不可用' }}</template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelSatSelect()">取 消</el-button>
        <el-button type="primary" @click="satOptionDialogVisible = false">确 定</el-button>
      </span>
    </el-dialog>

    <!--需求提交确认弹出框-->
    <el-dialog title="需求提交" :visible.sync="demandConfirmDialogVisible" :modal="false" width="35%">
      <el-form :rules="formRules" :model="demandForm">
        <el-form-item label="任务命名" :label-width="formLabelWidth">
          <el-input style="width: 90%" placeholder="请输入自定义任务名称" v-model="demandForm.name">
          </el-input>
        </el-form-item>
        <el-form-item label="所选卫星" :label-width="formLabelWidth">
          <el-select style="width: 90%" v-model="demandForm.selectedSatIds" multiple>
            <el-option
              v-for="(item, index) in subscribedSatellites"
              :key="index"
              :label="item.cnName"
              :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="侧摆角要求" :label-width="formLabelWidth" prop="lateralSwingAngle">
          <el-input style="width: 90%" v-model.number="demandForm.lateralSwingAngle"
                    :placeholder="'侧摆角要求'"></el-input>
        </el-form-item>
        <el-form-item label="云量限制" :label-width="formLabelWidth" prop="cloudPercent">
          <el-input style="width: 90%" v-model.number="demandForm.cloudPercent"
                    :placeholder="'云量百分比，0-100，默认为' + defaultCloudPercent"></el-input>
        </el-form-item>
        <el-form-item label="需求时间" :label-width="formLabelWidth">
          <el-date-picker
            style="width: 90%"
            v-model="demandForm.timeRange"
            type="daterange"
            align="center"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="拍摄频次" :label-width="formLabelWidth">
          <el-input style="width: 90%" placeholder="请输入内容" v-model="demandForm.frequency">
            <template slot="append">小时一次</template>
          </el-input>
        </el-form-item>
        <el-form-item label="任务优先级" :label-width="formLabelWidth" prop="priority">
          <el-input style="width: 90%" :placeholder="'0-100，数值越小优先级越高，默认为' + defaultPriority"
                    v-model.number="demandForm.priority">
          </el-input>
        </el-form-item>
        <el-form-item label="任务描述" :label-width="formLabelWidth">
          <el-input type="textarea" :autosize="{ minRows: 2, maxRows: 4}" style="width: 90%;"
                    v-model="demandForm.demandDesc"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelDemandSubmit">取 消</el-button>
        <el-button type="primary" @click="submitDemand">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import dateUtil from 'utils/dateUtil'
import DemandModel from 'api/platform-demand/DemandModel'
import DemandTable from './DemandTable'

export default {
  name: 'FunctionMenuCard.vue',
  props: {
    geoJSONObj: {
      type: Object,
      default: null
    }
  },
  components: {
    DemandTable
  },
  data () {
    let checkInputNumber = (rule, value, callback) => {
      if (value) {
        setTimeout(() => {
          if (!Number.isInteger(value)) {
            callback(new Error('请输入数字值'))
          } else {
            if (value < 0 || value > 100) {
              callback(new Error('请输入0-100范围内的数值'))
            } else {
              callback()
            }
          }
        }, 1000)
      }
    }
    return {
      activeTool: '',
      satOptionDialogVisible: false,
      demandConfirmDialogVisible: false,
      selectedSats: [], // 用来存储显示已选择卫星
      defaultPriority: '100', // 默认的任务优先级，如用户不填写，则取默认值
      defaultCloudPercent: '25', // 默认的云量百分比，如用户不填写，则取默认值
      demandForm: {
        name: '',
        selectedSatIds: [],
        timeRange: [new Date(2020, 1, 1), new Date(2021, 1, 1)],
        priority: '',
        frequency: '',
        geom: '',
        cloudPercent: '',
        demandDesc: '',
        lateralSwingAngle: ''
      },
      formLabelWidth: '90px',
      // 需求表单校验规则
      formRules: {
        priority: [{
          validator: checkInputNumber,
          trigger: 'blur'
        }],
        cloudPercent: [{
          validator: checkInputNumber,
          trigger: 'blur'
        }]
      }
    }
  },
  methods: {
    point () {
      this.$emit('point')
      if (this.activeTool !== 'point') {
        this.activeTool = 'point'
      }
    },
    rectangle () {
      this.$emit('rectangle')
      if (this.activeTool !== 'rectangle') {
        this.activeTool = 'rectangle'
      }
    },
    polygon () {
      this.$emit('polygon')
      if (this.activeTool !== 'polygon') {
        this.activeTool = 'polygon'
      }
    },
    handleSatSelectionChange (val) {
      this.selectedSats = val
      if (val.length > 0) {
        val.forEach((satellite) => {
          this.demandForm.selectedSatIds.push(satellite.id)
        })
      }
    },
    cancelSatSelect (rows) {
      if (rows) {
        rows.forEach(row => {
          this.$refs.satSelectTable.toggleRowSelection(row)
        })
      } else {
        this.$refs.satSelectTable.clearSelection()
      }
      this.satOptionDialogVisible = false
      this.demandForm.selectedSatIds = []
      this.selectedSats = []
    },
    preSubmitDemand () {
      if (!this.geoJSONObj) {
        this.$toastUtil.showNotification('提示', '请先选择需求区域！'
          , 'error', '2000')
      } else {
        this.demandConfirmDialogVisible = true
        this.demandForm.geom = JSON.stringify(this.geoJSONObj.geometry)
      }
    },
    async submitDemand () {
      this.demandConfirmDialogVisible = false
      let demand = {}
      let queryParam = {}
      demand.name = this.demandForm.name
      demand.startTime = dateUtil.formatByDefault(this.demandForm.timeRange[0])
      demand.endTime = dateUtil.formatByDefault(this.demandForm.timeRange[1])
      demand.priority = this.demandForm.priority !== '' ? this.demandForm.priority : this.defaultPriority // 未填写则取默认值
      demand.lateralSwingAngle = this.demandForm.lateralSwingAngle
      demand.cloudPercent = this.demandForm.cloudPercent !== '' ? this.demandForm.cloudPercent : this.defaultCloudPercent // 未填写则取默认值
      demand.frequency = this.demandForm.frequency
      demand.geom = this.demandForm.geom
      demand.demandDesc = this.demandForm.demandDesc
      queryParam.demand = demand
      queryParam.satelliteIds = this.demandForm.selectedSatIds
      await DemandModel.saveOrUpdate(queryParam)
      await this.$refs.demandTable.queryDemandList()
    },
    cancelDemandSubmit () {
      this.demandConfirmDialogVisible = false
    }
  },
  computed: {
    ...mapState({
      subscribedSatellites: state => state.subscribeInfo.subscribedSatellites
    })
  }
}
</script>

<style scoped>
#function-menu-card {
  background: rgba(15, 77, 128, 0.8);
  position: absolute;
  color: white;
  right: 15px;
  top: 65px;
  z-index: 999;
  padding: 10px;
  box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.35);
}

.demand-view-icon {
  margin-right: 0;
  vertical-align: -0.25em;
}

.header-item {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

.selected-sat-container {
  width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.el-date-editor /deep/ .el-range-separator {
  width: auto;
}

</style>
