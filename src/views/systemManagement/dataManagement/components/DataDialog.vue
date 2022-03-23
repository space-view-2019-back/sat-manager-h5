<template>
  <el-dialog
    :title="title"
    :visible.sync="visible"
    :before-close="handleClose"
    width="50%">
    <el-steps :active="getNum()" align-center>
      <el-step title="数据接收" v-if="getNum() >= 0" :description="form.actualStartTime + '接收成功' ">
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <el-step title="数据接收" v-else description="等待接收">
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <el-step title="数据处理" description="处理完成" v-if="form.datFileParseFlag >= 1">
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <el-step title="数据处理" description="等待处理中" v-else>
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <el-step title="数据解析" description="分包处理完成" v-if="form.datFileParseFlag >= 2">
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <el-step title="数据解析" description="等待分包处理中" v-else>
        <template slot="icon">
          <svg class="icon icon-big" aria-hidden="true">
            <use xlink:href="#icondian1"></use>
          </svg>
        </template>
      </el-step>
      <template v-if="form.datFileParseFlag >= 2">
        <el-step title="解析失败" description="处理失败" v-if="form.datFileParseFlag === 3">
          <template slot="icon">
            <svg class="icon icon-big" aria-hidden="true">
              <use xlink:href="#icondian1"></use>
            </svg>
          </template>
        </el-step>
        <el-step title="解析成功" description="处理成功" v-else>
          <template slot="icon">
            <svg class="icon icon-big" aria-hidden="true">
              <use xlink:href="#icondian1"></use>
            </svg>
          </template>
        </el-step>
      </template>
      <template v-else>
        <el-step title="等待结果" description="等待处理">
          <template slot="icon">
            <svg class="icon icon-big" aria-hidden="true">
              <use xlink:href="#icondian1"></use>
            </svg>
          </template>
        </el-step>
      </template>
    </el-steps>
    <span slot="footer" class="dialog-footer">
    <el-button type="primary" @click="handleClose">确 定</el-button>
  </span>
  </el-dialog>
</template>

<script>
import { typeOpt } from '../config'

export default {
  name: 'dataDialog',
  props: {
    visible: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      title: '数据处理'
    }
  },
  watch: {
    form () {
      this.getTypes()
    }
  },
  methods: {
    getNum () {
      if (this.form.datFileParseFlag === 0 && this.form.datFilePath.length > 3) {
        return 0
      } else if (this.form.datFileParseFlag > 0 && this.form.datFileParseFlag <= 2) {
        return (this.form.datFileParseFlag + 2)
      } else if (this.form.datFileParseFlag >= 3) return 4
      return -1
    },
    handleClose (done) {
      this.$emit('update:visible', false)
    },
    getTypes () {
      this.title = typeOpt.filter(v => v.value === this.form?.missiontype)[0].label + '数据处理'
    }
  },
  components: {}
}
</script>

<style scoped lang="scss">
/deep/ .el-step__icon.is-text {
  border: none;
  width: auto;
}

/deep/ .icon {
  margin-right: 0;
  width: 32px;
  height: 32px;
}

.icon-big {
  font-size: 32px;
}
</style>
