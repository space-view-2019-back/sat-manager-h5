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
      <vxe-column field="qc" title="圈次" width="50"></vxe-column>
     
      <vxe-column field="dataTime" title="数据时间">
        <template #default="{ row }">
          <div>{{ getTime(row.dataTime) }}</div>
        </template>
      </vxe-column>

      <vxe-column field="t" title="工作时间" width="80"></vxe-column>
      <vxe-column field="v" title="速度增量"></vxe-column>
      <vxe-column field="rh" title="燃料消耗"></vxe-column>
      <vxe-column field="axis" title="半长轴"></vxe-column>
      <vxe-column field="eccentricity" title="偏心率"></vxe-column>
      <vxe-column field="inclination" title="倾角"></vxe-column>
      <vxe-column field="raan" title="升交点赤经"></vxe-column>
      <vxe-column field="argOfPer" title="近地点幅角"></vxe-column>
      <vxe-column field="meanAn" title="平近点角"></vxe-column>
      <vxe-column field="createTime" title="创建时间">
        <template #default="{ row }">
          <div>{{ getTime(row.createTime) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="importUser" title="导入人" width="80"></vxe-column>
      <vxe-column field="sourceFile" title="来源文件"></vxe-column>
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
  </div>
</template>

<script>
import trackControlApi from 'api/sat-basic/trackControl'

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
    }
  },
  methods: {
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
        fileName: this.search.fileName,
        startTime: this.search.time[0].split(' ')[0] + ' 00:00:00',
        endTime: this.search.time[1].split(' ')[0] + ' 23:59:59',
        current: this.pages.current,
        size: this.pages.size,
      }
      if (Array.isArray(this.search.satelliteId) && this.search.satelliteId.length > 1) {
        query.satelliteId = this.search.satelliteId[this.search.satelliteId.length - 1]
      }
      const res = await trackControlApi.htqgkclParamListPage(query)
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
    this.$EventBus.$on('parameterImageQuery', (data) => {
      this.search = data
      this.getList()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('parameterImageQuery')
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
