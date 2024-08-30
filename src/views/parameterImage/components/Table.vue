<template>
  <div class="parameter-image-table">
    <vxe-table :align="allAlign" :data="tableData" :height="tableHeight">
      <vxe-column type="seq" width="60"></vxe-column>
      <vxe-column field="imageId" title="图片ID"></vxe-column>
      <vxe-column field="imagePkgTotal" title="图像总包数"></vxe-column>
      <vxe-column field="imageUrl" title="图像信息">
        <template #default="{ row }">
          <div class="download-img">
            <el-image :src="row.imageUrl" :preview-src-list="[row.imageUrl]"> </el-image>
            <a :href="row.imageUrl" download="logo.png">下载</a>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="sateName" title="所属卫星"></vxe-column>
      <vxe-column field="imageTime" title="图像时间"></vxe-column>
      <vxe-column field="sateName" title="接收时间【起始】">
        <template #default="{ row }">
          <div>
            <div>{{ row.startTime }}</div>
            <div>{{ row.endTime }}</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="planCode" title="关联圈次"></vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import ParameterImageApi from 'api/sat-telemetry/ParameterImage'

export default {
  data() {
    return {
      allAlign: 'center',
      tableData: [],
      tableHeight: 0,
      search: {},
    }
  },
  methods: {
    getHeight() {
      const appMain = document.querySelector('.app__main').clientHeight
      const search = document.querySelector('.parameter-image-search').clientHeight

      this.tableHeight = appMain - search - 20
    },
    async getList() {
      const query = {
        unique: this.search.isUnique,
        satelliteId: this.search.satelliteId,
        startTime: this.search.time[0],
        endTime: this.search.time[1],
      }
      const res = await ParameterImageApi.getParamImageList(query)
      this.tableData = res.data.info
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
