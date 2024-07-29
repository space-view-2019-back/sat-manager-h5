<template>
  <div class="parameter-image-table">
    <vxe-table
      :align="allAlign"
      :data="tableData"
      :height="tableHeight"
      :loading="loading"
    >
      <vxe-column type="seq" width="50" title="序号"></vxe-column>
      <vxe-column field="sateName" title="卫星名称"></vxe-column>
      <vxe-column field="startTime" title="开始时间">
        <template #default="{ row }">
          <div>{{ getTime(row.startTime) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="endTime" title="结束时间">
        <template #default="{ row }">
          <div>{{ getTime(row.endTime) }}</div>
        </template>
      </vxe-column>

      <vxe-column field="fileName" title="文件名"></vxe-column>
      <vxe-column field="fileSize" title="文件大小">
        <template #default="{ row }">
          <div v-if="row.fileSize">{{ (row.fileSize / 1024 / 1024).toFixed(2) }}m</div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="申请描述"></vxe-column>
      <vxe-column field="insertTime" title="插入时间">
        <template #default="{ row }">
          <div>{{ getTime(row.insertTime) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="handleDescription" title="处理描述"></vxe-column>

      <vxe-column field="handleUser" title="处理人"></vxe-column>
      <vxe-column field="handleTime" title="处理时间">
        <template #default="{ row }">
          <div>{{ getTime(row.handleTime) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="status" title="执行状态">
        <template #default="{ row }">
          <el-tag v-if="row.status == '1'">{{ getHandleLabel(row.status) }}</el-tag>
          <el-tag type="success" v-if="row.status == '1'">{{
            getHandleLabel(row.status)
          }}</el-tag>
          <el-tag type="danger" v-if="row.status == '2'">{{
            getHandleLabel(row.status)
          }}</el-tag>
          <!-- 处理中 -->
          <el-tag v-if="row.status == '3'">{{ getHandleLabel(row.status) }}</el-tag>
          <el-tag type="danger" v-if="row.status == '4'">{{
            getHandleLabel(row.status)
          }}</el-tag>
          <el-tag type="success" v-if="row.status == '5'">{{
            getHandleLabel(row.status)
          }}</el-tag>
          <el-tag type="warning" v-if="row.status == '6'">{{
            getHandleLabel(row.status)
          }}</el-tag>
        </template>
      </vxe-column>
      <vxe-column field="-" title="操作">
        <template #default="{ row }">
          <div v-if="!row.handleUser && row.status == '3'">
            <el-button type="text" @click="showHandleDialog(row)">处理</el-button>
          </div>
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

    <HandleDialog @submitSuccess="getList" />
  </div>
</template>

<script>
import rapidlyTopPouring from 'api/sat-instruction/rapidlyTopPouring'
import HandleDialog from './HandleDialog.vue'
import { handleOptions } from '../config'

export default {
  data() {
    return {
      allAlign: 'center',
      tableData: [],
      tableHeight: 0,
      search: {},
      loading: false,
      handleOptions,
      pages: {
        current: 1,
        total: 0,
        size: 10,
      },
    }
  },
  components: {
    HandleDialog,
  },
  methods: {
    getHandleLabel(status) {
      return this.handleOptions.find((i) => i.value == status)?.label
    },
    showHandleDialog(row) {
      this.$EventBus.$emit('openHandleDialog', row)
    },
    getTime(time) {
      if (!time) return ''
      return time.replaceAll(' ', '\n')
    },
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
      const search = document.querySelector('.parameter-image-search').clientHeight
      this.tableHeight = appMain - search - 60
    },
    async getList() {
      this.tableData = []
      this.loading = true
      const query = {
        startTime: this.search.time[0].split(' ')[0] + ' 00:00:00',
        endTime: this.search.time[1].split(' ')[0] + ' 23:59:59',
        current: this.pages.current,
        size: this.pages.size,
      }
      if (Array.isArray(this.search.satelliteId) && this.search.satelliteId.length > 1) {
        query.satelliteId = this.search.satelliteId[this.search.satelliteId.length - 1]
      }
      const res = await rapidlyTopPouring.getHighSpeedList(query)
      if (res.data.status) {
        this.tableData = res.data.info.records
        this.pages.total = res.data.info.total
      }
      this.loading = false
    },
    downloadImg() {},
  },
  mounted() {
    this.getHeight()
  },
  created() {
    this.$EventBus.$on('getHighSpeedList', (data) => {
      this.search = data
      this.getList()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('getHighSpeedList')
  },
}
</script>

<style lang="scss" scoped>
.parameter-image-table {
  margin-top: 10px;

  .vxe-table {
    background-color: #fff;
  }

  .pagination {
    padding: 10px;
    text-align: center;
    background-color: #fff;
  }

  :deep(.download-img) {
    display: flex;
    align-items: center;
    a {
      display: inline-block;
      width: 50px;
      min-width: 30px;
      padding: 0 10px;
      color: #409eff;
      cursor: pointer;
      &:hover {
        color: #97cbff;
      }
    }
  }
}
</style>
