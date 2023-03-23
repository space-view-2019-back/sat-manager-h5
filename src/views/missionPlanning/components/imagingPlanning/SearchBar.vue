<template>
  <!-- 地点搜索框 -->
  <div class="search-container">
    <div class="input-container">
      <!-- 地点输入 -->
      <el-input
        v-model="address"
        class="search-input"
        placeholder="请输入待搜索地点"
        prefix-icon="el-icon-search"
        @input="queryAddressDebounce"
      />

      <!-- 分析Box按钮 -->
      <i
        class="el-icon-set-up analysis-button"
        @click="toggleAnalysisBox()"
      />
    </div>

    <!-- 地点提示 -->
    <div class="tip-list">
      <template v-for="(item, index) in tips">
        <div :key="index" class="map-item" @click="changeAddress(item)">
          <i class="el-icon-location"/>
          <div class="map-item-text">
            <span class="map-item-info map-item-name">{{ item.name }}</span>
            <span class="map-item-last-info map-item-name">
                {{ concatLocationDetail(item) }}
            </span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
/* 高德经纬度转化 */
import gcoord from 'gcoord'
import store from 'store/store'
import globalFunction from 'utils/globalFunction'
import TargetModel from '@/api/sat-basic/TargetModel'

export default {
  name: 'SearchBar',
  data () {
    return {
      address: null, // 搜索地点
      tips: [] // 地点输入提示返回的结果,
    }
  },
  computed: {
    concatLocationDetail () {
      return function (location) {
        const {
          pname = '未知省份',
          cityname = '未知市',
          adname = '未知区',
          address = '未知街道'
        } = location
        if (!address || !address.length) {
          return `${pname}-${cityname}-${adname}`
        }
        return `${pname}-${cityname}-${adname}-${address}`
      }
    }
  },
  methods: {
    /**
     * 地点搜索
     */
    changeAddress (tip) {
      this.tips = []
      this.address = null
      // 将高德地图返回的GCJ-02加密经纬度转换为WSG84坐标系下GPS标准经纬度
      let { location } = tip
      if (!location.length) {
        this.$message.warning('无所选位置经纬度信息！')
        return
      }
      let splitArr = location.split(',')
      let latitude = splitArr[1]
      let longitude = splitArr[0]
      tip.location = gcoord.transform(
        [longitude, latitude], // 经纬度坐标
        gcoord.GCJ02, // 当前坐标系
        gcoord.WGS84 // 目标坐标系
      )

      /* 调用地图组件调转到目标地点 */
      this.$parent.onClickLocation(tip)
    },
    /**
     * 对地点查询进行防抖处理
     */
    queryAddressDebounce: globalFunction.debounce(
      async function () {
        await this.queryAddress()
      }, 500),
    /**
     * 调用高德API对目标地点搜索
     */
    async queryAddress () {
      const params = {
        key: this.$var.key.amapWebApiKey,
        keywords: this.address,
        city: '0755',
        citylimit: true,
        datatype: 'all',
        output: 'JSON'
      }
      const data = await TargetModel.getAddressSearch(params)
      const {
        data: { pois = [] }
      } = data
      if (!pois.length) {
        this.$message.warning('要搜索的地址不存在')
        this.tips = []
        return
      }
      this.tips = pois.slice(0, 5)
    },
    /**
     * 切换AnalysisBox显隐状态
     */
    toggleAnalysisBox (status = null) {
      store.commit('taskManagement/TOGGLE_ANALYSIS_BOX_COLLAPSE', status)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$containerWidth: 100%;
$containerHeight: 42px;
$searchInputWidth: 330px;
$searchInputHeight: 32px;
$searchInputML: 18px;

.search-container {
  width: $containerWidth;
  height: $containerHeight;
  background-color: #4C4C4CBA;
  border-radius: 4px;
  user-select: none;
}

.input-container {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  margin-left: $searchInputML;

  ::v-deep .el-input, ::v-deep .el-input__inner {
    width: $searchInputWidth;
    height: $searchInputHeight;
  }

  ::v-deep .el-input__inner {
    border-radius: 25px;
  }

  ::v-deep .el-input__icon {
    line-height: 32px;
  }

  .analysis-button {
    color: white;
    font-size: 26px;
    margin-left: 5px;
    padding: 3px;
    cursor: pointer;
    transition: background-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,
    box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,
    border 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms;

    &:hover {
      background-color: #33323160;
    }
  }
}

.tip-list {
  margin-left: $searchInputML;
  margin-top: 6px;
  padding: 0 10px;
  width: 310px;
  border-radius: 14px;
  background-color: #ffffff;

  .map-item {
    display: flex;
    align-items: center;
    overflow: hidden;
    padding: 10px 0;

    .el-icon-location {
      font-size: 18px;
      margin-right: 10px;
    }

    .map-item-text {
      .map-item-name {
        display: block;
        font-size: 16px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: bold;
        width: 100%;
      }

      .map-item-last-info {
        font-size: 12px;
        opacity: 0.8;
        font-weight: 400;
      }
    }
  }
}
</style>
