<template>
  <el-dialog
    :title="isEdit ? '编辑轨道控制计划' : '新增轨道控制计划'"
    :visible.sync="dialogVisible"
    width="60%"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      :rules="rules"
      ref="planForm"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="卫星" prop="satelliteId">
        <el-cascader
          v-model="satelliteIdCascader"
          :options="satelliteOptions"
          :props="{ checkStrictly: true, emitPath: true, expandTrigger: 'hover' }"
          clearable
          filterable
          placeholder="请选择卫星"
          @change="handleSatelliteChange"
        ></el-cascader>
      </el-form-item>
      <el-form-item label="规划类型" prop="type">
        <el-radio-group v-model="form.type">
          <el-radio :label="0">自动规划</el-radio>
          <el-radio :label="1">手动规划</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="规划条件" prop="condition">
        <el-input
          type="textarea"
          v-model="form.condition"
          rows="3"
          placeholder="请输入规划条件"
        ></el-input>
      </el-form-item>
      <el-form-item label="时间范围" prop="timeRange">
        <el-date-picker
          v-model="timeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH:mm:ss"
          @change="handleTimeRangeChange"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input
          type="textarea"
          v-model="form.description"
          rows="3"
          placeholder="请输入描述"
        ></el-input>
      </el-form-item>
      
      <el-divider content-position="left">规划详情</el-divider>
      
      <div v-for="(plan, index) in form.planList" :key="index" class="plan-item">
        <el-divider content-position="left">规划项 {{ index + 1 }}</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="'电推启动时刻'" :prop="'planList.' + index + '.electricStartTime'" :rules="{ required: true, message: '请选择电推启动时刻', trigger: 'change' }">
              <el-date-picker
                v-model="plan.electricStartTime"
                type="datetime"
                placeholder="选择日期时间"
                value-format="yyyy-MM-dd HH:mm:ss"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="'点火开始时刻'" :prop="'planList.' + index + '.ignitionStartTime'" :rules="{ required: true, message: '请选择点火开始时刻', trigger: 'change' }">
              <el-date-picker
                v-model="plan.ignitionStartTime"
                type="datetime"
                placeholder="选择日期时间"
                value-format="yyyy-MM-dd HH:mm:ss"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="'点火结束时刻'" :prop="'planList.' + index + '.ignitionEndTime'" :rules="{ required: true, message: '请选择点火结束时刻', trigger: 'change' }">
              <el-date-picker
                v-model="plan.ignitionEndTime"
                type="datetime"
                placeholder="选择日期时间"
                value-format="yyyy-MM-dd HH:mm:ss"
              ></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="'文件名称'" :prop="'planList.' + index + '.fileName'" :rules="{ required: true, message: '请输入文件名称', trigger: 'blur' }">
              <el-input v-model="plan.fileName" placeholder="请输入文件名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="'卫星名称'" :prop="'planList.' + index + '.satName'" :rules="{ required: true, message: '请输入卫星名称', trigger: 'blur' }">
              <el-input v-model="plan.satName" placeholder="请输入卫星名称"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-button 
          type="danger" 
          icon="el-icon-delete" 
          circle 
          size="mini" 
          class="delete-btn" 
          @click="removePlanItem(index)" 
          v-if="form.planList.length > 1"
        ></el-button>
      </div>
      
      <div class="add-plan-btn">
        <el-button type="primary" icon="el-icon-plus" @click="addPlanItem">添加规划项</el-button>
      </div>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submitForm" :loading="loading">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import OrbitCtlPlanModel from 'api/sat-space-dynamics/OrbitCtlPlanModel'
import { cloneDeep } from 'lodash'

export default {
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      loading: false,
      satelliteOptions: [],
      satelliteIdCascader: [],
      timeRange: [],
      form: {
        id: null,
        satelliteId: null,
        type: 0,
        condition: '',
        telemetryPlanId: null,
        status: 0,
        description: '',
        planDetail: '',
        startTime: '',
        endTime: '',
        planList: [
          {
            electricStartTime: '',
            ignitionStartTime: '',
            ignitionEndTime: '',
            fileName: '',
            satName: ''
          }
        ]
      },
      rules: {
        satelliteId: [{ required: true, message: '请选择卫星', trigger: 'change' }],
        type: [{ required: true, message: '请选择规划类型', trigger: 'change' }],
        timeRange: [{ required: true, message: '请选择时间范围', trigger: 'change' }]
      },
      originalForm: null
    }
  },
  created() {
    this.getSatelliteOptions()
    this.$EventBus.$on('addOrbitCtlPlan', this.showAddDialog)
    this.$EventBus.$on('editOrbitCtlPlan', this.showEditDialog)
  },
  beforeDestroy() {
    this.$EventBus.$off('addOrbitCtlPlan')
    this.$EventBus.$off('editOrbitCtlPlan')
  },
  methods: {
    async getSatelliteOptions() {
      try {
        const res = await SatelliteModel.getSatelliteTree()
        if (res.data.status) {
          this.satelliteOptions = res.data.info
        }
      } catch (error) {
        console.error('获取卫星列表失败', error)
      }
    },
    showAddDialog() {
      this.isEdit = false
      this.resetForm()
      this.dialogVisible = true
    },
    async showEditDialog(row) {
      this.isEdit = true
      this.resetForm()
      
      try {
        const res = await OrbitCtlPlanModel.getOrbitCtlPlanDetail(row.id)
        if (res.data.status) {
          const planData = res.data.info
          
          // 设置表单数据
          this.form = cloneDeep(planData)
          
          // 设置级联选择器的值
          if (planData.satelliteId) {
            // 这里需要根据实际情况处理级联选择器的值
            // 如果后端返回的是完整路径，可以直接使用
            // 否则需要通过satelliteId查找完整路径
            this.satelliteIdCascader = [planData.satelliteId]
          }
          
          // 设置时间范围
          if (planData.startTime && planData.endTime) {
            this.timeRange = [planData.startTime, planData.endTime]
          }
          
          // 确保planList存在
          if (!this.form.planList || this.form.planList.length === 0) {
            this.form.planList = [
              {
                electricStartTime: '',
                ignitionStartTime: '',
                ignitionEndTime: '',
                fileName: '',
                satName: ''
              }
            ]
          }
          
          this.originalForm = cloneDeep(this.form)
          this.dialogVisible = true
        }
      } catch (error) {
        console.error('获取轨道控制计划详情失败', error)
        this.$message.error('获取轨道控制计划详情失败')
      }
    },
    resetForm() {
      this.form = {
        id: null,
        satelliteId: null,
        type: 0,
        condition: '',
        telemetryPlanId: null,
        status: 0,
        description: '',
        planDetail: '',
        startTime: '',
        endTime: '',
        planList: [
          {
            electricStartTime: '',
            ignitionStartTime: '',
            ignitionEndTime: '',
            fileName: '',
            satName: ''
          }
        ]
      }
      this.satelliteIdCascader = []
      this.timeRange = []
      
      // 重置表单校验
      if (this.$refs.planForm) {
        this.$refs.planForm.resetFields()
      }
    },
    handleClose() {
      this.$confirm('确认关闭？未保存的数据将会丢失', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.dialogVisible = false
        this.resetForm()
      }).catch(() => {})
    },
    handleSatelliteChange(value) {
      if (value && value.length > 0) {
        // 取最后一个值作为卫星ID
        this.form.satelliteId = value[value.length - 1]
      } else {
        this.form.satelliteId = null
      }
    },
    handleTimeRangeChange(value) {
      if (value && value.length === 2) {
        this.form.startTime = value[0]
        this.form.endTime = value[1]
      } else {
        this.form.startTime = ''
        this.form.endTime = ''
      }
    },
    addPlanItem() {
      this.form.planList.push({
        electricStartTime: '',
        ignitionStartTime: '',
        ignitionEndTime: '',
        fileName: '',
        satName: ''
      })
    },
    removePlanItem(index) {
      this.form.planList.splice(index, 1)
    },
    submitForm() {
      this.$refs.planForm.validate(async (valid) => {
        if (valid) {
          this.loading = true
          
          try {
            // 将planList转为JSON字符串
            const formData = cloneDeep(this.form)
            formData.planDetail = JSON.stringify(formData.planList)
            
            let res
            if (this.isEdit) {
              res = await OrbitCtlPlanModel.updateOrbitCtlPlan(formData)
            } else {
              res = await OrbitCtlPlanModel.addOrbitCtlPlan(formData)
            }
            
            if (res.data.status) {
              this.$message.success(this.isEdit ? '更新成功' : '添加成功')
              this.dialogVisible = false
              this.$EventBus.$emit('refreshOrbitCtlPlanList')
            } else {
              this.$message.error(res.data.message || (this.isEdit ? '更新失败' : '添加失败'))
            }
          } catch (error) {
            console.error(this.isEdit ? '更新轨道控制计划失败' : '添加轨道控制计划失败', error)
            this.$message.error(this.isEdit ? '更新轨道控制计划失败' : '添加轨道控制计划失败')
          } finally {
            this.loading = false
          }
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.plan-item {
  position: relative;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 20px;
  background-color: #f9f9f9;
  
  .delete-btn {
    position: absolute;
    top: 10px;
    right: 10px;
  }
}

.add-plan-btn {
  text-align: center;
  margin: 20px 0;
}
</style> 