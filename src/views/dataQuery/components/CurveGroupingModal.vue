<template>
  <el-dialog title="分组管理" :visible.sync="dialogVisible" width="60%">
    <div class="swapper">
      <div div class="item">
        <div class="select">
          <el-select
            v-model="currentGrouping"
            filterable
            allow-create
            default-first-option
            placeholder="请选择分组"
          >
            <el-option
              v-for="item in groupingData"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
          <el-button type="text" @click="addQuery">添加参数</el-button>
        </div>

        <!-- 节点过滤 -->
        <!-- <Tree /> -->
        <el-input placeholder="输入关键字进行过滤" v-model="filterText"></el-input>
        <div class="tree">
          <OrderTree
            title="参数"
            name="指令"
            :rightHide="true"
            checkBoxText="遥测参数"
            lazyLoadingApi="getParamsList"
            tabName="指令"
            ref="TelemeterTree"
          />
        </div>
      </div>
      <div div class="item" v-for="(item, index) in groupingData" :key="index">
        <EditText :text="item.label" @change="setOptions($event, item)" />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import EditText from 'components/EditText'
import OrderTree from './OrderTree'
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    const groupingData = JSON.parse(localStorage.getItem('groupingData'))
    return {
      dialogVisible: false,
      currentGrouping: '',
      groupingData: [
        {
          value: '分组1',
          label: '分组1',
        },
        {
          value: '分组二',
          label: '分组二',
        },
        {
          value: '分组三',
          label: '分组三',
        },
      ],
      value: [],
      filterText: '',
      data: [
        {
          id: 1,
          label: '一级 1',
          children: [
            {
              id: 4,
              label: '二级 1-1',
              children: [
                {
                  id: 9,
                  label: '三级 1-1-1',
                },
                {
                  id: 10,
                  label: '三级 1-1-2',
                },
              ],
            },
          ],
        },
        {
          id: 2,
          label: '一级 2',
          children: [
            {
              id: 5,
              label: '二级 2-1',
            },
            {
              id: 6,
              label: '二级 2-2',
            },
          ],
        },
        {
          id: 3,
          label: '一级 3',
          children: [
            {
              id: 7,
              label: '二级 3-1',
            },
            {
              id: 8,
              label: '二级 3-2',
            },
          ],
        },
      ],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
    }
  },
  methods: {
    setOptions(value, data) {
      data.label = value
      data.value = value
    },
    addQuery() {
      if (!this.currentGrouping) {
        this.$toastUtil.showMessage('请选择分组!', 'warning')
        return
      }
      const checkData = this.$refs.TelemeterTree.getCheckData()
      this.groupingData.forEach((item) => {
        if (item.value === this.currentGrouping) {
          item.data = checkData
        }
      })
      this.saveOptions()
    },
    saveOptions() {
      localStorage.setItem('groupingData', JSON.stringify(this.groupingData))
    },
    handleNodeClick(data) {
      console.log(data)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
  },
  watch: {
    visible() {
      this.dialogVisible = this.visible
    },
    dialogVisible() {
      this.$emit('update:visible', this.dialogVisible)
    },
    filterText(val) {
      this.$refs.tree.filter(val)
    },
  },
  components: {
    EditText,
    OrderTree,
  },
}
</script>

<style scoped lang="scss">
::v-deep(.el-dialog__body) {
  padding-top: 0;
  padding-bottom: 0;
}
.swapper {
  display: flex;
  flex-wrap: wrap;
  height: 600px;
  overflow-y: auto;
  border: 1px solid #ebeced;
  border-radius: 6px;

  .item {
    padding: 8px 0;
    width: 33.3333%;
    height: 630px;
    border: 1px solid #ebeced;
    border-radius: 6px;
    box-sizing: border-box;

    ::v-deep(.satellite-select__main-container) {
      padding-left: 0;
      .el-table-scroll {
        width: 15.125rem;
      }
    }

    .edit {
      display: inline-block;
      padding: 0 3px;
      cursor: pointer;
      border-radius: 4px;
      border: 1px solid #b7b7b7;
    }
  }
  .tree {
    width: 100%;
    height: 530px;
    overflow: scroll;
  }
  .select {
    display: flex;
    margin-bottom: 10px;
    button {
      margin: 0 10px;
    }
  }
}
</style>
