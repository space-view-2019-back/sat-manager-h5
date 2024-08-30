<template>
  <div class="address-search-bar">
    <div class="input-container">
      <el-button type="text" size="small" @click="showRegionSelect">
        <svg-icon icon="command" />
      </el-button>
      <el-input
        class="address-input"
        size="small"
        v-model="address"
        placeholder="点击搜索收藏点"
        @input="handleSearch"
        clearable
      >
        <svg-icon slot="suffix" icon="search" />
      </el-input>
    </div>

    <!-- 地点提示 -->
    <div class="tip-list">
      <template v-for="(item, index) in tips">
        <div :key="index" class="map-item" @click="changeAddress(item)">
          <i class="el-icon-location" />
          <div class="map-item-text">
            <span class="map-item-info map-item-name">{{ item.name }}</span>
            <span class="map-item-last-info map-item-name">
              {{ concatLocationDetail(item) }}
            </span>
          </div>
        </div>
      </template>
    </div>

    <!-- 区域搜索diallog -->
    <RegionSelect />
  </div>
</template>

<script>
/* 高德经纬度转化 */
import gcoord from 'gcoord'
import store from 'store/store'
import globalFunction from 'utils/globalFunction'
import TargetModel from '@/api/sat-basic/TargetModel'
import RegionSelect from './RegionSelect.vue'

export default {
  components: { RegionSelect },
  data() {
    return {
      address: '',
      tips: [], // 地点输入提示返回的结果,
    }
  },
  methods: {
    handleSearch: globalFunction.debounce(async function () {
      await this.queryAddress()
    }, 500),
    async queryAddress() {
      if (!this.address) {
        this.tips = []
        return
      }
      const params = {
        key: this.$var.key.amapWebApiKey,
        keywords: this.address,
        output: 'JSON',
      }
      const data = await TargetModel.getAddressSearch(params)
      const {
        data: { pois = [] },
      } = data
      if (!pois.length) {
        this.$message.warning('要搜索的地址不存在')
        this.tips = []
        return
      }
      this.tips = pois.slice(0, 5)
    },
    concatLocationDetail(location) {
      const {
        pname = '未知省份',
        cityname = '未知市',
        adname = '未知区',
        address = '未知街道',
      } = location
      if (!address || !address.length) {
        return `${pname}-${cityname}-${adname}`
      }
      return `${pname}-${cityname}-${adname}-${address}`
    },
    /**
     * 地点搜索
     */
    changeAddress(tip) {
      this.tips = []
      this.address = ''
      // 将高德地图返回的GCJ-02加密经纬度转换为WSG84坐标系下GPS标准经纬度
      const { location } = tip
      if (!location.length) {
        this.$message.warning('无所选位置经纬度信息！')
        return
      }
      const [longitude, latitude] = location.split(',')
      const transformLocation = gcoord.transform(
        [longitude, latitude], // 经纬度坐标
        gcoord.GCJ02, // 当前坐标系
        gcoord.WGS84 // 目标坐标系
      )
      this.$parent.flyTo(transformLocation[0], transformLocation[1])
    },
    /**
     * 显示区域搜索
     */
    showRegionSelect() {
      this.$message.info('敬请期待！')
      return
      this.$EventBus.$emit('openRegionSelectDialog')
    },
  },
}
</script>

<style lang="scss" scoped>
.address-search-bar {
  position: absolute;
  top: 24px;
  left: 24px;
  width: 390px;
  height: 42px;
  border-radius: 12px;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  z-index: 1;
  .input-container {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    .el-button {
      margin-left: 6px;
      padding: 4px 6px;
      &:hover {
        background: #1c1c1c;
      }
    }
    .address-input {
      :deep(.el-input__inner) {
        color: #c7c5c5;
        font-size: 12px;
        background-color: transparent;
        border: none;
        border-radius: 12px;
      }
      .svg-icon {
        position: relative;
        top: 2px;
        width: 28px !important;
        height: 28px !important;
      }
    }
  }
  .tip-list {
    margin-left: 48px;
    margin-top: 6px;
    width: 310px;
    border-radius: 14px;
    overflow: hidden;
    color: #fff;
    background-color: #222;

    .map-item {
      display: flex;
      align-items: center;
      overflow: hidden;
      padding: 10px;
      cursor: pointer;
      &:hover {
        background-color: #333;
      }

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
}
</style>
