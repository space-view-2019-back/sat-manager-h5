<template>
  <div class="region-select-dialog">
    <el-dialog
      :visible.sync="visible"
      append-to-body
      custom-class="region-select-custom-dialog"
      :modal="false"
    >
      <template slot="title">
        <div class="title">行政区域选择</div>
      </template>
      <div>
        <el-input
          size="small"
          class="el-input-address"
          v-model="searchValue"
          placeholder="点击选择或搜索行政区域"
          @focus="focus"
          @blur="blur"
          clearable
        ></el-input>
        <div class="hot-region">
          <div class="title">热点区域</div>
          <div class="hot-region-content">
            <el-button
              type="text"
              v-for="item in hotRegionList"
              :key="item.id"
              @click="clickHotRegion(item)"
              >{{ item.name }}</el-button
            >
          </div>
        </div>
        <div class="detail-region">
          <div class="current-region">
            <span>当前区域：</span>
            <el-breadcrumb separator-class="el-icon-arrow-right">
              <el-breadcrumb-item
                v-for="item in breadcrumbList"
                :key="item.level"
                @click.native="clickBreadcrumb(item)"
                >{{ item.name }}</el-breadcrumb-item
              >
            </el-breadcrumb>
          </div>
          <!-- breadcrumbList > 1 时flex布局，否则grid布局 -->
          <div :class="currentLevel > 0 ? 'detail-region-flex' : 'detail-region-grid'">
            <div class="item">全部</div>
            <div
              v-for="item in currentDetailList"
              :key="item.id"
              class="item"
              @click="selectRegion(item)"
            >
              {{ item.name }}
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      visible: false,
      openDetail: false,
      searchValue: '',
      currentLevel: 0,
      breadcrumbList: [
        { id: 0, level: 0, name: '世界' },
        // { id: 1, level: 1, name: '中国' },
        // { id: 2, level: 2, name: '广东省' },
        // { id: 3, level: 3, name: '深圳市' },
      ],
      hotRegionList: [
        { id: 1, level: 1, name: '中国' },
        // { id: 2, level: 2, name: '广东省' },
        { id: 3, level: 3, name: '深圳市' },
        { id: 4, level: 2, name: '北京市' },
        { id: 5, level: 2, name: '河北省' },
        { id: 6, level: 2, name: '湖南省' },
        { id: 7, level: 2, name: '宁夏回族自治区' },
      ],
      currentDetailList: [],
      nameMaps: {
        1: '国家',
        2: '省',
        3: '市',
        4: '区/县',
      },
    }
  },
  computed: {
    getName() {
      return this.nameMaps[this.currentLevel + 1]
    },
    getBreadcrumbList() {
      return this.breadcrumbList.slice(0, this.currentLevel + 1)
    },
  },
  mounted() {
    this.createRegion()
    this.$EventBus.$on('openRegionSelectDialog', this.openRegionSelectDialog)
  },
  beforeDestroy() {
    this.$EventBus.$off('openRegionSelectDialog')
  },
  methods: {
    createRegion() {
      this.currentDetailList = Array.from({ length: 50 }).map((_, index) => ({
        level: this.currentLevel + 1,
        id: index,
        name: this.nameMaps[this.currentLevel + 1] + index,
      }))
    },
    focus() {
      this.openDetail = true
    },
    blur() {
      this.openDetail = false
    },
    openRegionSelectDialog() {
      this.visible = true
    },
    clickBreadcrumb(item) {
      if (item.level === this.currentLevel) return
      this.currentLevel = item.level
      this.createRegion()
      this.breadcrumbList = this.breadcrumbList.slice(0, item.level + 1)
    },
    /**
     * 点击热门区域
     */
    clickHotRegion(item) {
      this.currentLevel = item.level
      this.createRegion()
      this.breadcrumbList = this.breadcrumbList.slice(0, item.level)
      this.breadcrumbList.push(item)
    },
    selectRegion(item) {
      if (item.level >= 4) return
      this.currentLevel = item.level
      this.createRegion()
      this.breadcrumbList.push(item)
    },
  },
}
</script>

<style lang="scss">
.region-select-custom-dialog {
  width: 390px;
  margin: 130px auto auto 66px !important;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  padding: 8px;
  border-radius: 10px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 12px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .el-input-address {
      .el-input__inner {
        border: none;
        color: #fff;
        background-color: #203737;
        &::placeholder {
          text-align: center;
        }
      }
    }
    .hot-region {
      font-size: 12px;
      border-bottom: 1px solid #203737;
      color: #fff;
      padding: 8px 0;
      .hot-region-content {
        display: flex;
        flex-wrap: wrap;
        .el-button {
          color: #fff;
          margin: 2px;
          padding: 2px 4px;
          font-size: 12px;
        }
      }
    }
    .detail-region {
      font-size: 12px;
      color: #fff;
      padding: 8px 0;
      .current-region {
        display: flex;
        align-items: center;
        margin-bottom: 4px;
        .el-breadcrumb {
          font-size: 12px;
          .el-breadcrumb__item {
            cursor: pointer;
            .el-breadcrumb__inner {
              color: #fff;
            }
          }

          .el-breadcrumb__separator {
            color: #fff;
          }
        }
      }
      .detail-region-grid {
        display: grid;
        grid-template-columns: repeat(3, 110px);
        gap: 5px 10px;
        margin-top: 4px;
        max-height: 136px;
        overflow: scroll;
        transition: max-height 0.3s ease;
        .item {
          cursor: pointer;
          &:hover {
            color: #6dffe9;
          }
        }
      }
      .detail-region-flex {
        display: flex;
        flex-wrap: wrap;
        max-height: 136px;
        overflow: scroll;
        .item {
          cursor: pointer;
          margin: 2px 6px;
          &:hover {
            color: #6dffe9;
          }
        }
      }
    }
  }
}
</style>
