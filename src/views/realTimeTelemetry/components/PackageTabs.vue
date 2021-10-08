<template>
  <div class="real-tab-main">
    <el-row>
      <el-col :span="24">
        <el-tabs
          v-model="currentActive"
          type="card"
          @tab-remove="removeTab"
          :class="{'is-fixed': isFixed}"
          @tab-click="onTabChange">
          <el-tab-pane
            v-for="item in getTabs()"
            :key="item.name"
            :label="item.title"
            :name="item.name.toString()"
            closable
            lazy>
            <slot :packageName="item.title"></slot>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { cloneDeep, isInteger } from 'lodash'

export default {
  name: 'PackageTabs',
  props: ['selectedPkgNamesInTab', 'value', 'isFixed'],
  data () {
    return {
      currentActive: this.value || 0,
      editableTabs: []
    }
  },
  computed: {
    getTabs () {
      return () => this.selectedPkgNamesInTab
    }
  },
  methods: {
    removeTab (targetName) {
      let currentActive = cloneDeep(this.currentActive)
      const data = cloneDeep(this.selectedPkgNamesInTab)
      if (currentActive === targetName) {
        this.selectedPkgNamesInTab.forEach((tab, index) => {
          if (tab.name.toString() === targetName) {
            let nextTab = this.selectedPkgNamesInTab[index + 1] || this.selectedPkgNamesInTab[index - 1]
            if (nextTab) {
              this.currentActive = nextTab.name.toString()
            }
          }
        })
      } else {
        let index = 0
        let activeIndex = 0
        for (let i = 0; i < data.length; i++) {
          if (data[i].name.toString() === targetName) {
            index = i
            break
          }
        }
        for (let i = 0; i < data.length; i++) {
          if (data[i].name.toString() === currentActive) {
            activeIndex = i
            break
          }
        }
        if (index < activeIndex) {
          // 删除当前选项卡后面项
          if (isInteger(data[activeIndex].name)) {
            this.currentActive = (activeIndex - 1).toString()
          } else {
            this.currentActive = data[activeIndex].name.toString()
          }
        }
        // if (index >= data.length && data.length > 0) {
        //   this.currentActive = (data.length - 1).name.toString()
        // }
        // if (targetName < this.currentActive && this.currentActive !== '0') {
        //   console.log(targetName)
        //   this.currentActive = (+this.currentActive - 1).name.toString()
        // }
      }

      let index = 0
      let title
      for (let i = 0; i <= data.length; i++) {
        if (data[i].name.toString() === targetName) {
          index = i
          title = data[i].title
          break
        }
      }
      data.splice(index, 1)
      this.$emit('removeTab', data, title)
    },
    onTabChange (newTab) {
      this.$emit('onTabChange', newTab)
    }
  }
}
</script>

<style lang="scss" scoped>
/deep/ .el-tabs__item.is-active {
  background-color: #FFFFFF;
}

/deep/ .el-tabs__header {
  margin: 0;
  border-bottom: none !important;
}

/deep/ .el-tabs__item.is-active.is-closable {
  border-radius: 4px !important;
}
.el-tabs.is-fixed {
  position: relative;
  /deep/ .el-tabs__header {
    position: fixed;
    width: calc(25vw - 20px);
    z-index: 999;
  }
  /deep/ .el-tab-pane {
    margin-top: 40px;
  }
  /deep/ .el-tabs__nav-scroll {
    background-color: #f2f2f2;
  }
}
</style>
