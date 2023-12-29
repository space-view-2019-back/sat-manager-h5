<template>
  <div class="cost-table">
    <vxe-table
      :align="allAlign"
      :scroll-y="{ enabled: true }"
      :data="tableData"
      :height="height"
      stripe
    >
      <vxe-column type="seq" width="80" align="center" title="序号"></vxe-column>
      <vxe-column field="unitType" title="类型"></vxe-column>
      <vxe-column title="分系统">
        <template #default="{ row }">
          <div>{{ getSysName(row) }}</div>
        </template>
      </vxe-column>
      <vxe-column field="unitGroup" title="部件统称"></vxe-column>
      <vxe-column field="unitStyle" title="部件型号"></vxe-column>
      <vxe-column field="providerName" title="厂家名称"></vxe-column>
      <vxe-column field="device" title="所属设备"></vxe-column>
      <vxe-column title="卫星星座" min-width="450">
        <template #default="{ row }">
          <div v-if="row.unitPersonList">
            <div
              class="satellite-item"
              v-for="(key, index) in Object.keys(row.showList)"
              :key="index"
            >
              <div class="title">{{ key }}</div>
              <div class="info">
                <div
                  class="item"
                  v-for="(info, info_index) in row.showList[key]"
                  :key="info_index"
                >
                  <span class="satellite-name">{{ info.satelliteName }}</span>
                  <el-tag
                    size="small"
                    style="margin-left: 5px"
                    color="#dbeafe"
                    v-if="info.userName"
                  >
                    {{ info.userName }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="操作" width="150">
        <template #default="{ row }">
          <div>
            <el-button type="text" @click="edit(row)">编辑</el-button>

            <el-button type="text" @click="showRuleInterpretation(row)">
              规则判读
            </el-button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page.sync="current"
      :page-size="10"
      layout="total, sizes, prev, pager, next"
      :total="total"
    ></el-pagination>
  </div>
</template>

<script>
import { systemOptions } from '../config/index.js'
import cotsComponentApi from 'api/sat-basic/cotsComponent.js'

export default {
  props: {
    SatelliteGroup: {
      type: Array,
      default: () => [],
    },
    satelliteGroupList: {
      type: Object,
      default: () => ({}),
    },
    userList: {
      type: Array,
      default: () => [],
    },
    unitGroupList: {
      type: Array,
      default: () => [],
    },
    providerConfig: {
      type: Array,
      default: () => [],
    },
    componentList: {
      type: Array,
      default: () => [],
    },
    unitGroupVoList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      height: 60,
      current: 1,
      size: '10',
      total: 0,
      allAlign: 'center',
      tableData: [],
    }
  },
  methods: {
    /**
     * 获取用户名称
     */
    getUserName(userId) {
      return this.userList.find((i) => i.value == userId)?.label || ''
    },
    /**
     * 获取卫星名称
     */
    /**
     * 获取厂家名称
     */
    getSysName(row) {
      return systemOptions.find((i) => i.value == row.sysCode)?.label || ''
    },
    handleSizeChange(val) {
      console.log(val)
      this.$EventBus.$emit('handleSizeChange', { current: this.current, size: val })
    },
    handleCurrentChange(val) {
      this.current = String(val)
      this.$EventBus.$emit('handleCurrentChange', {
        current: this.current,
        size: this.size,
      })
    },
    edit(data) {
      this.$EventBus.$emit('editCost', data)
    },
    async showRuleInterpretation(data) {
      // /getAssignRuleList
      const { unitGroup, providerName, device } = data
      const res = await cotsComponentApi.getAssignRuleList(data.id)
      this.$EventBus.$emit('showRuleInterpretation', {
        table: res.data.info,
        unitGroup,
        providerName,
        device,
      })
    },
    /**
     * 根据卫星Id返回星座卫星
     */
    getConstellationSatellite(data) {
      let obj = {}
      let keys = Object.keys(this.satelliteGroupList)
      data.forEach((element) => {
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i]
          let satelliteName = this.satelliteGroupList[key].find(
            (i) => i.id == element.satId
          )?.cnName

          if (satelliteName) {
            if (obj[key]) {
              obj[key].push({
                ...element,
                satelliteName,
                userName: this.getUserName(element.userId),
              })
            } else {
              obj[key] = [
                { ...element, satelliteName, userName: this.getUserName(element.userId) },
              ]
            }
            break
          }
        }
      })
      return obj
    },
    setShowList(data) {
      for (let i = 0; i < data.length; i++) {
        const row = data[i]
        row['showList'] = this.getConstellationSatellite(row.unitPersonList)
      }
    },
    getHeight() {
      const height = document.querySelector('.cots-components')?.clientHeight
      const searchHeight = document.querySelector(
        '.cots-components .search'
      )?.clientHeight

      if (!height && !searchHeight) {
        setTimeout(() => {
          this.getHeight()
        }, 20)
      }
      this.height = height - searchHeight - 30
    },
  },
  mounted() {
    this.getHeight()
    const initTableData = (data) => {
      if (!Object.keys(this.satelliteGroupList).length) {
        setTimeout(() => {
          initTableData(data)
        }, 30)
        return
      }
      this.setShowList(data.records)
      this.tableData = data.records
      this.total = data.total
    }
    this.$EventBus.$on('tableList', (data) => {
      initTableData(data)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('tableList')
  },
}
</script>

<style lang="scss" scoped>
.cost-table {
  background-color: #fff;

  .el-pagination {
    text-align: center;
  }

  :deep(.satellite-item) {
    text-align: left;
    .title {
      font-weight: bold;
      margin-bottom: 5px;
    }
    .info {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }
    .item {
      width: calc(33.333% - 10px);
      margin-bottom: 10px;
      margin-right: 10px;
      display: flex;
      align-content: center;
      justify-content: space-between;

      .satellite-name {
        display: inline-block;
        min-width: 90px;
        max-width: calc(100% - 60px);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .el-tag--small {
      height: 20px;
      line-height: 18px !important;
      width: 60px;
      text-align: center;
      padding: 0 10px;
      border-radius: 0;
    }
  }
}
</style>
