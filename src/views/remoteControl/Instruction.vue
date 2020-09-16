<template>
  <div>
    <div class="telemetry-plan__operation-container">
      <!-- 仅做占位用途 -->
      <div></div>
      <!-- 圈次筛选 -->
      <el-switch v-model="includeExpired" active-text="仅显示未过境圈次" @change="onIncludeExpiredChange"></el-switch>
    </div>

    <!-- 全部圈次信息显示 -->
    <pl-table :data="tableData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
              border fit highlight-current-row stripe>
      <pl-table-column align="center" label="序号" type="index" width="70"/>
      <pl-table-column align="center" label="站点" prop="station" min-width="130"/>
      <pl-table-column align="center" label="开始时间" prop="startTime" min-width="160" sortable/>
      <pl-table-column align="center" label="结束时间" prop="endTime" min-width="160" sortable/>
      <pl-table-column align="center" label="时长(min)" prop="duration" min-width="160" sortable/>
      <pl-table-column align="center" label="最高仰角(°)" prop="angle" min-width="160" sortable/>
      <pl-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="160"/>
      <pl-table-column align="center" label="更新时间" prop="updateTime" min-width="160" sortable/>
      <pl-table-column align="center" label="指令" width="180">
        <template slot-scope="scope">
          <el-button type="success" :disabled="!scope.row.instructionList.length"
                     @click="showQuery(scope.$index)">查看
          </el-button>
          <el-button type="primary" v-if="!scope.row.instructionList.length"
                     @click="showCreate(scope.$index)">添加
          </el-button>
          <el-button type="primary" v-else @click="showUpdate(scope.$index)">编辑</el-button>
        </template>
      </pl-table-column>
    </pl-table>

    <!-- 新建/编辑指令dialog -->
    <el-dialog class="telemetry-plan__edit-dialog" :title="textMap[dialog.status]"
               :visible.sync="dialog.createOrUpdateVisible" :close-on-click-modal=false>
      <el-form :model="tempInstruction" label-position="right" label-width="80px" style='width: 90%; margin-left:50px;'>
        <el-form-item label="上注指令" required>
          <el-input type="textarea" v-model="tempInstruction.content" :autosize="{ minRows: 8, maxRows:14}"
                    @input="onInstructionContentInput"/>
        </el-form-item>
        <el-form-item label="解析指令" required v-if="tempInstruction.instructions">
          <pl-table :data="tempInstruction.instructions" element-loading-text="拼命加载中" border fit highlight-current-row
                    stripe>
            <pl-table-column align="center" label="序号" type="index" width="55" sortable/>
            <pl-table-column align="center" label="描述" prop="description" min-width="45"/>
            <pl-table-column align="center" label="指令内容" prop="rawContent" min-width="150"/>
          </pl-table>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialog.createOrUpdateVisible=false">取 消</el-button>
        <el-button type="success" @click="createInstructionBatch">创 建</el-button>
      </div>
    </el-dialog>

    <!-- 查看指令详情dialog -->
    <el-dialog class="telemetry-plan__edit-dialog" :title="textMap[dialog.status]"
               :visible.sync="dialog.queryVisible" @close="onQueryDialogClose"
               :close-on-click-modal=false fullscreen>
      <pl-table :data="tempInstruction.instructions" element-loading-text="拼命加载中" border fit highlight-current-row
                stripe>
        <pl-table-column align="center" label="序号" type="index" width="55" sortable/>
        <pl-table-column align="center" label="描述" prop="description" width="450"/>
        <pl-table-column align="center" label="指令内容" prop="rawContent" min-width="150"/>
        <pl-table-column label="状态" min-width="150">
          <template slot-scope="scope">
            <el-steps v-if="scope.row.stepInfo" align-center
                      :active="scope.row.stepInfo.active">
              <el-step v-for="(item,index) in scope.row.stepInfo.steps"
                       :title=item.title :description=item.description
                       :key="index" :status="item.status">
              </el-step>
            </el-steps>
          </template>
        </pl-table-column>
      </pl-table>
    </el-dialog>
  </div>
</template>

<script>
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import PlanInstructionModel from 'api/PlanInstructionModel'

export default {
  data () {
    return {
      tableData: [], // 表格的数据
      isTableLoading: false, // 数据加载等待动画
      includeExpired: false, // 是否显示已过的圈次
      dialog: {
        status: 'create',
        createOrUpdateVisible: false,
        queryVisible: false
      },
      textMap: {
        update: '编辑指令',
        create: '新建指令',
        query: '查看指令'
      },
      tempInstruction: {
        planId: null, // 指令对应的圈次id
        content: '', // 要上注的程控指令内容
        instructions: [], // 指令,
        stepInfo: {
          steps: [],
          active: null,
          processStatus: 'process'
        },
        stepUpdateInterval: null
      },
      steps: [
        {
          title: '等待处理',
          description: '指令等待上注中',
          status: 'wait'
        },
        {
          title: '指令前判',
          description: '判断指令是否符合上注条件',
          status: 'wait'
        },
        {
          title: '指令发送',
          description: '发送指令到地面站',
          status: 'wait'
        },
        {
          title: '指令后判',
          description: '判断指令星上是否反应正确',
          status: 'wait'
        },
        {
          title: '上注成功',
          description: '指令上注完成',
          status: 'wait'
        }
      ]
    }
  },
  mounted () {
    this.getTelemetryPlansWithInstructions()
  },
  methods: {
    async getTelemetryPlansWithInstructions () {
      let promise = await TelemetryPlanModel.getTelemetryPlansWithInstructions(!this.includeExpired)
      this.tableData = promise.data.info
    },
    showQuery ($index) {
      /* 赋值 */
      this.tempInstruction.instructions = this.tableData[$index].instructionList
      /* 显示dialog */
      this.dialog.status = 'query'
      this.dialog.queryVisible = true
      /* 定时刷新指令状态 */
      this.tempInstruction.stepUpdateInterval = setInterval(async () => {
        await this.getTelemetryPlansWithInstructions()
        this.tempInstruction.instructions = this.tableData[$index].instructionList
        let processStatusMap = {
          1: 'finish', // 只是用finish的样式，实际上为wait
          2: 'finish', // 只是用finish的样式，实际上为process
          3: 'success',
          4: 'error'
        }
        this.tempInstruction.instructions.forEach((item, index) => {
              let status = item.status
              if (status === 0) {
                this.setInstructionStepInfo(index, 0, 'process')
              } else {
                let active = item.status.toString().substr(0, 1)
                let status = item.status.toString().substr(1, 2)
                let processStatus = processStatusMap[status]
                this.setInstructionStepInfo(index, active, processStatus, item.statusDesc)
              }
            }
        )
      }, 300)
    },
    setInstructionStepInfo (instructionIndex, active, processStatus, desc = '') {
      active = parseInt(active)
      let steps = JSON.parse(JSON.stringify(this.steps))
      /* 将已经历的step状态设为success */
      for (let i = 0; i <= active; i++) {
        let currentStep = steps[i]
        if (i !== active) {
          currentStep.status = 'success'
        } else {
          currentStep.status = processStatus
        }
      }
      this.tempInstruction.instructions[instructionIndex].stepInfo = {
        active: active,
        steps: steps
      }
      if (desc) {
        this.tempInstruction.instructions[instructionIndex].stepInfo.steps[active].description = desc
      }

      /* 这里将激活的active加1，从而跳转到下一步 */
      this.tempInstruction.instructions[instructionIndex].stepInfo.active = active + 1
    },
    showCreate ($index) {
      /* 清空temp信息 */
      this.$fun.emptyObj(this.tempInstruction)
      /* 赋值 */
      let data = this.tableData[$index]
      this.tempInstruction.planId = data.id
      /* 显示dialog */
      this.dialog.status = 'create'
      this.dialog.createOrUpdateVisible = true
    },
    showUpdate ($index) {
      /* 清空temp信息 */
      this.$fun.emptyObj(this.tempInstruction)
      /* 赋值 */
      let data = this.tableData[$index]
      this.tempInstruction.planId = data.id
      this.tempInstruction.instructions = data.instructionList
      let content = ''
      data.instructionList.forEach(item => {
        content += `${item.description}\n${item.rawContent}\n\n`
      })
      this.tempInstruction.content = content
      /* 显示dialog */
      this.dialog.status = 'update'
      this.dialog.createOrUpdateVisible = true
    },
    async createInstructionBatch () {
      let { planId, instructions } = this.tempInstruction
      let promise = await PlanInstructionModel.createInstructionBatch(planId, instructions)
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`${this.textMap[this.dialog.status]}${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.dialog.createOrUpdateVisible = false
        this.$fun.emptyObj(this.tempInstruction)
      }
      await this.getTelemetryPlansWithInstructions()
    },
    async createOrUpdatePlan () {
      // let { id, station, startTime, endTime, duration, angle, status, satelliteId } = this.tempPlan
      // if (!this.checkTempPlan()) {
      //   return
      // }
      // let promise = await TelemetryPlanModel.createOrUpdate(id, station, startTime, endTime, duration, angle, status, satelliteId)
      // let data = promise.data
      // let promiseStatus = data.status
      // this.$toast.showMessage(`${this.textMap[this.dialog.status]}${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')
      //
      // if (promiseStatus) {
      //   this.dialog.createOrUpdateVisible = false
      //   this.$fun.emptyObj(this.tempPlan)
      // }
      // await this.getTelemetryPlansWithInstructions()
    },
    onQueryDialogClose () {
      clearInterval(this.tempInstruction.stepUpdateInterval)
    },
    onIncludeExpiredChange (status) {
      this.getTelemetryPlansWithInstructions()
    },
    onInstructionContentInput () {
      this.tempInstruction.instructions = []
      /* 校验圈次信息是否符合格式 */
      let instructions = []
      let contents = this.tempInstruction.content.split('\n\n')
      let reg = /(.*程控.*\n)(.*)/
      for (let i = 0, len = contents.length; i < len; i++) {
        let content = contents[i]
        let isValid = reg.test(content)
        if (!isValid) {
          continue
        }
        let { $1, $2 } = RegExp
        let instruction = {
          description: $1.trim(),
          rawContent: $2.replace(/\s*/g, '')
        }
        instructions.push(instruction)
      }
      this.tempInstruction.instructions = instructions
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.telemetry-plan {
  &__operation-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__edit-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }
  }
}
</style>
