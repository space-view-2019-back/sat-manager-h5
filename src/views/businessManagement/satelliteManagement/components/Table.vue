<template>
  <div class="satellite-table">
    <vxe-table
      ref="satelliteTable"
      show-overflow
      :height="getTableHeight"
      :loading="loading"
      :row-config="{ height: 40, isHover: true }"
      stripe
      align="center"
    >
      <vxe-column type="seq" title="序号" width="55" />
      <vxe-column title="所属星座">
        <template #default="{ row }">
          <span>{{ getConstellation(row.constellationId) }}</span>
        </template>
      </vxe-column>
      <vxe-column field="cnName" title="卫星名称" width="150" />
      <vxe-column field="enName" title="卫星代号" />
      <vxe-column title="在轨时长(年)">
        <template #default="{ row }">
          <span>{{ getYearDiff(row.launchTime) }}</span>
        </template>
      </vxe-column>
      <!-- <vxe-column field="missionLife" title="任务寿命(年)" /> -->
      <vxe-column field="orbitHeight" title="轨道高度(千米)" />
      <vxe-column field="orbitDip" title="轨道倾角(度)" />
      <vxe-column field="catalogNumber" title="两行数编号" />
      <vxe-column title="钉钉机器人">
        <template #default="{ row }">
          <span>{{ row.robotCount > 0 ? '已配置' : '未配置' }}</span>
        </template>
      </vxe-column>
      <vxe-column field="stationCount" title="可用站点数" />
      <!-- <vxe-column field="healthDesc" title="健康状态" /> -->
      <vxe-column field="launchTime" title="发射时间" width="180" />
      <vxe-column title="操作" width="120">
        <template #default="{ row }">
          <el-button type="text" @click="$emit('sonEvent', 'edit', row)">编辑</el-button>
          <el-popconfirm
            :title="`确认${row.status ? '禁用' : '禁用'}吗？`"
            @confirm="$emit('sonEvent', 'change', row)"
          >
            <el-button class="confirm-button" slot="reference" type="text">
              {{ row.status ? '禁用' : '启用' }}
            </el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  name: 'Table',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    options: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  computed: {
    getTableHeight() {
      // 54-nav 90-conditionBar 6-gap
      return this.innerHeight - 54 - 90 - 6
    },
  },
  data() {
    return {
      checked: true,
      height: 400,
      rowHeight: 50,
    }
  },
  methods: {
    // 获取卫星 constellationName
    getConstellation(constellationId) {
      const data = this.options.find((v) => {
        return constellationId === v.id
      })
      return data?.constellationName
    },
    getYearDiff(launchTime) {
      if (!launchTime) return ''
      const now = new Date() // 获取当前时间
      const targetDate = new Date(launchTime) // 指定时间
      const formattedYearDiff = (now - targetDate) / (1000 * 60 * 60 * 24 * 365.25)
      return formattedYearDiff.toFixed(2)
    },
  },
}
</script>

<style scoped lang="scss">
.satellite-table {
  padding: 0 12px;
  .confirm-button {
    margin-left: 12px;
  }
}
</style>
