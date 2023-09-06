<template>
  <div>
    <el-card :body-style="{ padding: '0px' }" shadow="never">
      <div class="chose-container">
        <div class="left-label">
          <p>查询分类:</p>
        </div>

        <div class="right-choices">
          <el-radio-group
            v-for="item in classOptions"
            :key="item"
            v-model="classSelect.selected"
            @change="oClassChange($event, true)"
          >
            <el-radio-button :label="item" />
          </el-radio-group>
        </div>
      </div>
    </el-card>

    <el-card :body-style="{ padding: '0px' }" shadow="never">
      <div class="chose-container">
        <div class="left-label">
          <p>查询名称:</p>
        </div>

        <div class="right-choices">
          <el-radio-group
            v-for="item in nameSelect.options"
            :key="item.id"
            v-model="nameSelect.selected"
            @change="onNameChange($event, true)"
          >
            <el-radio-button :label="item" />
          </el-radio-group>
        </div>
      </div>
    </el-card>
    <slot name="extend"></slot>
  </div>
</template>
<script>
import UserModel from 'api/sat-basic/UserModel'

export default {
  props: {
    tabNamesMaps: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      classOptions: [],
      /**
       * key-分类名称 value-分类下包含的查询名称
       */
      classNamesMap: {},
      /**
       * 分类选择
       */
      classSelect: {
        options: [],
        selected: '',
      },
      /**
       * 名称选择
       */
      nameSelect: {
        options: [],
        selected: '',
      },
    }
  },
  watch: {
    tabNamesMaps: {
      handler: function (value) {
        this.classNamesMap = value
        this.classOptions = Object.keys(value || {})
        this.oClassChange()
      },
       immediate: true,
    },
  },
  methods: {
    /**
     * 获取查询分类options与默认选择项
     * @param className 当前选择的星座label
     */
    oClassChange(className) {
      const names = Object.keys(this.classNamesMap)
      const defaultClassName = className || names[0]
      if (!defaultClassName) return
      this.classSelect = {
        options: names,
        selected: defaultClassName,
      }
      this.onNameChange()
    },
    /**
     * 获取查询名称options与默认选择项
     * @param name 当前选择的名称
     * @param isChangeManually 是否通过手动点击改变名称
     *
     */
    onNameChange(name, isChangeManually) {
      if (!isChangeManually) {
        this.nameSelect.options = this.classNamesMap[this.classSelect.selected]
        this.nameSelect.selected = name || this.nameSelect.options[0]
      }
      const selectedRes = {
        className: this.classSelect.selected,
        name: this.nameSelect.selected,
      }
      this.$emit('onNameChange', selectedRes)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.chose-container {
  display: flex;

  /* 左侧标签 */
  .left-label {
    background-color: rgb(248, 248, 248);
    width: 5vw;
    min-width: 60px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    p {
      color: #515a6e;
      margin-left: 10%;
      font-size: 13px;
      font-weight: 600;
    }
  }

  /* 右侧选项 */
  ::v-deep  .right-choices {
    display: flex;
    flex-wrap: wrap;
    padding: 10px 30px 10px 30px;

    span {
      font-size: 11px;
      border: none !important;
      width: 200px;
    }
  }
}
</style>
