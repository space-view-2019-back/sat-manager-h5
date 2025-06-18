<template>
  <div class="orbit-control-table">
    <vxe-table
      :align="allAlign"
      :data="tableData"
      :height="tableHeight"
      :loading="loading"
    >
      <vxe-column type="seq" width="50" title="序号"></vxe-column>
      <vxe-column field="satelliteName" title="卫星名称"></vxe-column>
      <vxe-column field="type" title="类型">
        <template #default="{ row }">
          {{ row.type === 0 ? '自动规划' : '手动规划' }}
        </template>
      </vxe-column>
      <!-- 电推持续时间 -->
      <vxe-column title="电推工作时长 (s)" width="140">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'electricThrusterDuration') }}
        </template>
      </vxe-column>
      <!-- 控制轨道数 -->
      <vxe-column title="轨控圈数 (圈)" width="120">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'controlOrbitCount') }}
        </template>
      </vxe-column>
      <!-- 第一个控制轨道序号 -->
      <vxe-column title="首控圈号" width="160">
        <template #default="{ row }">
          {{ getConditionValue(row.condition, 'firstControlOrbitNumber') }}
        </template>
      </vxe-column>
      <vxe-column field="startTime" title="开始时间"></vxe-column>
      <vxe-column field="endTime" title="结束时间"></vxe-column>
      <vxe-column field="status" title="状态">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="warning">规划中</el-tag>
          <el-tag v-else-if="row.status === 1" type="success">规划成功</el-tag>
          <el-tooltip v-else-if="row.status === 2" :content="row.description || '无详细信息'" placement="top" effect="light">
            <el-tag type="danger">规划失败</el-tag>
          </el-tooltip>
          <span v-else>-</span>
        </template>
      </vxe-column>
      <vxe-column field="createBy" title="创建人"></vxe-column>
      <vxe-column field="createAt" title="创建时间"></vxe-column>
      <vxe-column title="操作" width="200">
        <template #default="{ row }">
          <el-button type="text" @click="viewDetail(row)">查看</el-button>
          <el-button type="text" v-if="row.status === 1"  @click="downloadFile(row.id)">下载</el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pages.current"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pages.size"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pages.total"
      >
      </el-pagination>
    </div>

    <!-- 查看详情对话框 -->
    <el-dialog
      title="轨道控制计划详情"
      :visible.sync="detailDialogVisible"
      width="80%"
      :before-close="handleDialogClose"
    >
      <div v-if="currentPlan">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="卫星名称">{{ currentPlan.satelliteName }}</el-descriptions-item>
          <el-descriptions-item label="规划类型">{{ currentPlan.type === 0 ? '自动规划' : '手动规划' }}</el-descriptions-item>
          <el-descriptions-item label="规划状态">
            <el-tag v-if="currentPlan.status === 0" type="warning">规划中</el-tag>
            <el-tag v-else-if="currentPlan.status === 1" type="success">规划成功</el-tag>
            <el-tag v-else-if="currentPlan.status === 2" type="danger">规划失败</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="规划条件" :span="1">
            <el-descriptions :column="1" border size="mini" v-if="currentPlan.condition">
              <el-descriptions-item label="电推工作时长 (s)">
                {{ getConditionValue(currentPlan.condition, 'electricThrusterDuration') }}
              </el-descriptions-item>
              <el-descriptions-item label="轨控圈数 (圈)">
                {{ getConditionValue(currentPlan.condition, 'controlOrbitCount') }}
              </el-descriptions-item>
              <el-descriptions-item label="首控圈号">
                {{ getConditionValue(currentPlan.condition, 'firstControlOrbitNumber') }}
              </el-descriptions-item>
            </el-descriptions>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ currentPlan.startTime }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ currentPlan.endTime }}</el-descriptions-item>
          <el-descriptions-item label="创建人">{{ currentPlan.createBy }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentPlan.createAt }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ currentPlan.description || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="sub-title">规划详情</div>
        <el-table :data="currentPlan.planList || []" border style="width: 100%">
          <el-table-column type="index" label="序号" width="50"></el-table-column>
          <el-table-column prop="electricStartTime" label="电推启动时刻" ></el-table-column>
          <el-table-column prop="ignitionStartTime" label="电推点火开始时刻" ></el-table-column>
          <el-table-column prop="ignitionEndTime" label="电推点火结束时刻"></el-table-column>
          <el-table-column prop="fileName" label="文件名称"></el-table-column>
          <el-table-column label="操作" width="100">
            <template slot-scope="scope">
              <el-button type="text" @click="downloadFile(currentPlan.id, scope.row.fileName)">下载</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import OrbitCtlPlanModel from 'api/sat-space-dynamics/OrbitCtlPlanModel'

export default {
  data() {
    return {
      allAlign: 'center',
      tableData: [],
      tableHeight: 0,
      search: {},
      loading: false,
      pages: {
        current: 1,
        total: 0,
        size: 10,
      },
      detailDialogVisible: false,
      currentPlan: null
    }
  },
  methods: {
    handleSizeChange(val) {
      this.pages.size = val
      this.getList()
    },
    handleCurrentChange(val) {
      this.pages.current = val
      this.getList()
    },
    getHeight() {
      const appMain = document.querySelector('.app__main').clientHeight
      const search = document.querySelector('.orbit-control-search').clientHeight
      this.tableHeight = appMain - search - 60
    },
    async getList() {
      this.tableData = []
      this.loading = true
      const query = {
        satelliteId: this.search.satelliteId,
        startTime: this.search.startTime,
        endTime: this.search.endTime,
        status: this.search.status,
        current: this.pages.current,
        size: this.pages.size
      }

      try {
        const res = await OrbitCtlPlanModel.getOrbitCtlPlanList(query)
        if (res.data.status) {
          this.tableData = res.data.info.records
          this.pages.total = res.data.info.total
        }
      } catch (error) {
        console.error('获取轨道控制计划列表失败', error)
        this.$message.error('获取轨道控制计划列表失败')
      } finally {
        this.loading = false
      }
    },
    viewDetail(row) {
      this.currentPlan = row
      this.detailDialogVisible = true
    },
    async downloadFile(id, key) {
      try {
        const data = {
          dataId: id,
          key:key // 使用id作为key，如果实际情况不同，请修改
        }

        const res = await OrbitCtlPlanModel.downloadOrbitCtlPlanFile(data)

        // 获取文件名
        const fileName = res.headers['file-name'] || '轨道控制计划.txt'
        const decodedFileName = decodeURIComponent(fileName)

        // 创建下载链接
        const blob = new Blob([res.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', decodedFileName)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('文件下载成功')
      } catch (error) {
        console.error('下载文件失败', error)
        this.$message.error('下载文件失败')
      }
    },

    async deletePlan(row) {
      try {
        const res = await OrbitCtlPlanModel.deleteOrbitCtlPlan(row.id)
        if (res.data.status) {
          this.$message.success('删除成功')
          this.getList()
        } else {
          this.$message.error(res.data.message || '删除失败')
        }
      } catch (error) {
        console.error('删除轨道控制计划失败', error)
        this.$message.error('删除轨道控制计划失败')
      }
    },
    handleDialogClose() {
      this.detailDialogVisible = false
      this.currentPlan = null
    },
    getConditionValue(conditionStr, field) {
      try {
        if (!conditionStr) return '-';
        const condition = typeof conditionStr === 'object' ? conditionStr : JSON.parse(conditionStr);
        return condition[field] || '-';
      } catch (error) {
        console.error('解析规划条件失败', error);
        return '-';
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getHeight()
      window.addEventListener('resize', this.getHeight)
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.getHeight)
    this.$EventBus.$off('orbitControlSearch')
  },
  created() {
    this.$EventBus.$on('orbitControlSearch', (data) => {
      this.search = data
      this.pages.current = 1
      this.getList()
    })

    // 初始加载
    this.getList()
  }
}
</script>

<style lang="scss" scoped>
.orbit-control-table {
  margin-top: 10px;

  .vxe-table {
    background-color: #fff;
  }

  .pagination {
    padding: 10px;
    text-align: center;
    background-color: #fff;
  }

  .sub-title {
    font-size: 16px;
    font-weight: bold;
    margin: 20px 0 10px;
    padding-left: 10px;
    border-left: 4px solid #409EFF;
  }
}
</style>
