<template>
  <div class="orbit-control-search">
    <el-form :inline="true" :model="searchForm" class="demo-form-inline">
      <el-form-item label="卫星选择">
        <el-cascader
          v-model="searchForm.satelliteId"
          :options="satelliteOptions"
          clearable
          filterable
          placeholder="请选择卫星"
        ></el-cascader>
      </el-form-item>
      <el-form-item label="时间范围">
        <el-date-picker
          v-model="searchForm.timeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH:mm:ss"
          :default-time="['00:00:00', '23:59:59']"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="规划状态">
        <el-select v-model="searchForm.status" placeholder="请选择规划状态" clearable>
          <el-option label="规划中" :value="0"></el-option>
          <el-option label="规划成功" :value="1"></el-option>
          <el-option label="规划失败" :value="2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearch">查询</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
      <el-form-item style="margin-left: auto; float: right;">
        <el-button type="success" @click="manualCalc">手动规划</el-button>
      </el-form-item>
    </el-form>

    <!-- 手动规划对话框 -->
    <el-dialog title="手动轨道控制规划" :visible.sync="dialogVisible" width="650px" :before-close="handleClose">
      <el-form :model="manualForm" :rules="rules" ref="manualForm" label-width="150px">
        <el-form-item label="卫星选择" prop="satelliteIds">
          <el-select
            v-model="manualForm.satelliteIds"
            multiple
            filterable
            placeholder="请选择卫星"
            style="width: 100%"
          >
            <el-option-group
              v-for="group in satelliteOptions"
              :key="group.value"
              :label="group.label"
            >
              <el-option
                v-for="item in group.children"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围" prop="timeRange">
          <el-date-picker
            v-model="manualForm.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            :default-time="['00:00:00', '23:59:59']"
            style="width: 100%"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="电推工作时长(s)" prop="electricThrusterDuration">
          <el-input-number
            v-model="manualForm.electricThrusterDuration"
            :min="0"
            :step="1"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="轨控圈数(圈)" prop="controlOrbitCount">
          <el-input-number
            v-model="manualForm.controlOrbitCount"
            :min="1"
            :step="1"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="首控圈号" prop="firstControlOrbitNumber">
          <el-input-number
            v-model="manualForm.firstControlOrbitNumber"
            :min="1"
            :step="1"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitManualCalc">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import OrbitCtlPlanModel from 'api/sat-space-dynamics/OrbitCtlPlanModel'
import moment from 'moment'

export default {
  data() {
    return {
      searchForm: {
        satelliteId: [],
        timeRange: [
          moment().subtract(7, 'days').format('YYYY-MM-DD HH:mm:ss'),
          moment().format('YYYY-MM-DD HH:mm:ss'),
        ],
        status: null,
      },
      satelliteOptions: [],
      // 手动规划相关数据
      dialogVisible: false,
      manualForm: {
        satelliteIds: [],
        timeRange: [
          moment().format('YYYY-MM-DD HH:mm:ss'),
          moment().add(7, 'days').format('YYYY-MM-DD HH:mm:ss'),
        ],
        electricThrusterDuration: 1800,
        controlOrbitCount: 10,
        firstControlOrbitNumber: 2,
      },
      refreshTimer: null, // 添加定时器ID存储
      rules: {
        satelliteIds: [
          { required: true, message: '请选择卫星', trigger: 'change' },
        ],
        timeRange: [
          { required: true, message: '请选择时间范围', trigger: 'change' },
        ],
        electricThrusterDuration: [
          { required: true, message: '请输入电推工作时长', trigger: 'blur' },
        ],
        controlOrbitCount: [
          { required: true, message: '请输入轨控圈数', trigger: 'blur' },
        ],
        firstControlOrbitNumber: [
          { required: true, message: '请输入首控圈号', trigger: 'blur' },
        ],
      },
    }
  },
  created() {
    this.getSatelliteOptions()
    this.startAutoRefresh()
  },
   beforeDestroy() {
    // 组件销毁前清除定时器
    this.stopAutoRefresh()
  },
  methods: {
    async getSatelliteOptions() {
      try {
        const res = await SatelliteModel.querySatelliteGroup(9)
        if (res.data.status) {
          this.satelliteOptions = Object.keys(res.data.info).map((key, index) => ({
            label: key,
            value: index,
            children: res.data.info[key].map((i) => {
              return { label: i.cnName, value: i.id }
            }),
          }))
        }
      } catch (error) {
        console.error('获取卫星列表失败', error)
      }
    },
   // 开始自动刷新
    startAutoRefresh() {
      // 先清除可能存在的定时器
      this.stopAutoRefresh()

      // 设置新的定时器，每10秒刷新一次
      this.refreshTimer = setInterval(() => {
        this.onSearch()
      }, 10000)
    },
    // 停止自动刷新
    stopAutoRefresh() {
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer)
        this.refreshTimer = null
      }
    },
    handleClose() {
      // 直接关闭对话框，通过@closed事件处理表单重置
      this.dialogVisible = false
      // 对话框完全关闭后重置表单
      // 重置选择器
      this.satelliteIdCascader = []
      this.timeRange = []
      // 重置表单数据为默认值
      this.manualForm = {
        satelliteIds: [],
        timeRange: [
          moment().format('YYYY-MM-DD HH:mm:ss'),
          moment().add(7, 'days').format('YYYY-MM-DD HH:mm:ss'),
        ],
        electricThrusterDuration: 1800,
        controlOrbitCount: 10,
        firstControlOrbitNumber: 2,
      }
    },
    onSearch() {
      const params = {
        satelliteId: this.searchForm.satelliteId.length > 0 ? this.searchForm.satelliteId[this.searchForm.satelliteId.length - 1] : null,
        startTime: this.searchForm.timeRange != null ? this.searchForm.timeRange[0] : null,
        endTime: this.searchForm.timeRange != null ? this.searchForm.timeRange[1] : null,
        status: this.searchForm.status,
      }
      this.$EventBus.$emit('orbitControlSearch', params)
    },
    resetForm() {
      this.searchForm = {
        satelliteId: [],
        timeRange: [
          moment().subtract(7, 'days').format('YYYY-MM-DD HH:mm:ss'),
          moment().format('YYYY-MM-DD HH:mm:ss'),
        ],
        status: null,
      }
    },
    // 打开手动规划对话框
    manualCalc() {
      this.dialogVisible = true
    },
    // 提交手动规划
    submitManualCalc() {
      this.$refs.manualForm.validate(async (valid) => {
        if (valid) {
          try {
            const loading = this.$loading({
              lock: true,
              text: '正在提交...',
              spinner: 'el-icon-loading',
              background: 'rgba(0, 0, 0, 0.7)',
            })

            const params = {
              satelliteIds: this.manualForm.satelliteIds,
              startTime: this.manualForm.timeRange[0],
              endTime: this.manualForm.timeRange[1],
              electricThrusterDuration: this.manualForm.electricThrusterDuration,
              controlOrbitCount: this.manualForm.controlOrbitCount,
              firstControlOrbitNumber: this.manualForm.firstControlOrbitNumber,
            }

            const res = await OrbitCtlPlanModel.manualCalc(params)

            loading.close()

            if (res.data.status) {
              this.$message.success('手动规划提交成功')
              this.dialogVisible = false
              this.onSearch() // 刷新列表
            } else {
              this.$message.error(res.data.message || '手动规划提交失败')
            }
          } catch (error) {
            this.$message.error('手动规划提交失败: ' + (error.message || error))
          }
        } else {
          return false
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.orbit-control-search {
  background-color: #fff;
  padding: 20px;
  margin-bottom: 10px;
}
</style>
