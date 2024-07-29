<template>
  <div class="target-select-table">
    <vxe-table
      ref="xTable"
      :data="tableData"
      align="center"
      :max-height="252"
      show-overflow
      border="none"
      highlight-hover-row
      :row-config="{ height: 48, isHover: true, useKey: true, keyField: 'key' }"
      @cell-mouseenter="cellMouseenterEvent"
      @cell-mouseleave="cellMouseleaveEvent"
      @cell-dblclick="cellDBLClickEvent"
      @edit-closed="editClosedEvent"
      :tooltip-config="{}"
      :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }"
    >
      <vxe-column type="checkbox" width="80"></vxe-column>
      <vxe-column type="seq" title="序号" width="80"></vxe-column>
      <vxe-column
        field="name"
        min-width="120"
        :edit-render="{ autofocus: '.vxe-input--inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">目标名称</span>
          <svg-icon icon="pencil" :width="12" :height="12" />
        </template>
        <template #edit="{ row }">
          <vxe-input v-model="row.name" type="text"></vxe-input>
        </template>
      </vxe-column>
      <vxe-column
        field="description"
        min-width="120"
        :edit-render="{ autofocus: '.vxe-input--inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">描述</span>
          <svg-icon icon="pencil" :width="12" :height="12" />
        </template>
        <template #edit="{ row }">
          <vxe-input v-model="row.description" type="text"></vxe-input>
        </template>
      </vxe-column>
      <vxe-column field="priority" title="优先级" min-width="80"></vxe-column>
      <vxe-column field="frequency" title="频次要求" min-width="80"></vxe-column>
      <vxe-column field="lateralSwingAngle" title="侧摆要求" min-width="80"></vxe-column>
      <vxe-column field="cloudPercent" title="云量要求" min-width="80"></vxe-column>
      <vxe-column field="userName" title="用户" min-width="100"></vxe-column>
      <vxe-column title="操作" min-width="120">
        <template #default="{ row }">
          <el-button
            type="text"
            size="small"
            class="def-primary"
            @click="exportFeature(row)"
            >导出</el-button
          >
          <el-button
            type="text"
            size="small"
            class="def-primary"
            @click="toggleCollection(row)"
            :loading="loadings[row.key]"
            >{{ row.id ? '已收藏' : '收藏' }}</el-button
          >
          <el-popconfirm
            icon="el-icon-info"
            icon-color="red"
            title="确定删除吗？"
            @confirm="removeFeature(row)"
          >
            <el-button slot="reference" size="mini" type="text" class="def-default">
              删除
            </el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 导出dialog -->
    <ExportDialog />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import { cartesianToDegrees } from 'utils/cesiumUtil'
import targetRegion from 'api/sat-basic/targetRegion'
import ExportDialog from './ExportDialog.vue'

export default {
  components: {
    ExportDialog,
  },
  data() {
    return {
      tableData: [],
      loadings: {},
    }
  },
  computed: {
    ...mapState({
      featureList: (state) => state.imagingPlanning.featureList,
    }),
  },
  watch: {
    featureList: {
      handler(val) {
        this.tableData = cloneDeep(val)
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    async toggleCollection(row) {
      this.$set(this.loadings, row.key, true)
      if (row.id) {
        await this.removeCollection(row)
      } else {
        await this.addFeatureToCollection(row)
      }
      this.$set(this.loadings, row.key, false)
    },
    /**
     * 删除收藏
     */
    async removeCollection(row, isTip = true) {
      const promise = await targetRegion.removeTarget(row.id)
      if (promise.data.status) {
        this.featureList.find((e) => {
          if (e.id === row.id) {
            this.$set(e, 'id', '')
            return true
          }
        })
        store.commit('imagingPlanning/SET_FEATURE_LIST', this.featureList)
        isTip && this.$message.success('取消收藏成功')
        this.$EventBus.$emit('getTargetRegionList')
      }
    },
    /**
     * 收藏目标
     */
    async addFeatureToCollection(row, isTip = true) {
      const params = {
        ...row,
        regionInfo: this.getGeoJson(row),
      }
      const promise = await targetRegion.saveTarget(params)
      if (promise.data.status) {
        const id = promise.data.info
        this.featureList.find((e) => {
          if (e.key === row.key) {
            this.$set(e, 'id', id)
            return true
          }
        })
        store.commit('imagingPlanning/SET_FEATURE_LIST', this.featureList)
        isTip && this.$message.success('收藏成功')
        this.$EventBus.$emit('getTargetRegionList')
      }
    },
    getGeoJson(target) {
      if (target.type === 'point') {
        return JSON.stringify([target.positions])
      } else {
        return JSON.stringify(target.positions)
      }
    },
    cellMouseenterEvent({ row }) {
      this.$EventBus.$emit('enterTarget', row.key)
    },
    cellMouseleaveEvent({ row }) {
      this.$EventBus.$emit('leaveTarget', row.key)
    },
    cellDBLClickEvent({ row, column }) {
      if (column.field === 'name' || column.field === 'description') return
      this.$EventBus.$emit('doubleClickTarget', row.key)
    },
    async editClosedEvent({ row, column }) {
      const field = column.field
      const cellValue = row[field]
      const oldCell = this.featureList.find((e) => e.key === row.key)
      if (cellValue === oldCell[field]) return
      oldCell[field] = cellValue
      const featureList = cloneDeep(this.featureList)
      this.$EventBus.$emit('changeLabelName', row.key, cellValue)
      if (row.id) {
        this.addFeatureToCollection(row, false)
      } else {
        store.commit('imagingPlanning/SET_FEATURE_LIST', featureList)
      }
    },
    removeFeature(row) {
      const featureList = cloneDeep(this.featureList)
      const index = featureList.findIndex((item) => item.key === row.key)
      featureList.splice(index, 1)
      store.commit('imagingPlanning/SET_FEATURE_LIST', featureList)
      this.$EventBus.$emit('removeEntityByRow', row)
    },
    exportFeature(row) {
      const coordinates = []
      if (row.type === 'point') {
        const { longitude, latitude } = cartesianToDegrees(row.positions)
        coordinates.push({
          id: this.$fun.getSnowFlakeId(),
          longitude: longitude.toFixed(8),
          latitude: latitude.toFixed(8),
        })
      } else {
        row.positions.forEach((e) => {
          const { longitude, latitude } = cartesianToDegrees(e)
          coordinates.push({
            id: this.$fun.getSnowFlakeId(),
            longitude: longitude.toFixed(8),
            latitude: latitude.toFixed(8),
          })
        })
      }
      this.$EventBus.$emit('exportCoordinates', coordinates)
    },
  },
  mounted() {
    this.$EventBus.$on('scrollBottom', () => {
      this.$nextTick(() => {
        setTimeout(() => {
          const lastRow = this.featureList[this.featureList.length - 1]
          this.$refs.xTable.scrollToRow(lastRow)
        }, 200)
      })
    })
    this.$EventBus.$on('removeCollection', (id) => {
      const featureList = cloneDeep(this.featureList)
      featureList.find((e) => {
        if (e.id === id) {
          this.$set(e, 'id', '')
          return true
        }
      })
      store.commit('imagingPlanning/SET_FEATURE_LIST', featureList)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('scrollBottom')
  },
}
</script>

<style lang="scss" scoped>
:deep(.vxe-cell--title),
:deep(.vxe-cell--label) {
  font-size: 12px;
  color: #c7c5c5;
}
.def-primary {
  margin: 0 8px 0 0;
}
</style>
