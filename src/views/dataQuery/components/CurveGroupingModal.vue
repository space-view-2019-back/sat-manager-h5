<template>
  <el-dialog title="提示" :visible.sync="dialogVisible" width="60%">
    <div class="swapper">
      <div div class="item">
        <div class="select">
          <el-select
            v-model="value"
            filterable
            allow-create
            default-first-option
            placeholder="请选择文章标签"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-button type="text" @click="addGrouping">添加分组</el-button>
        </div>

        <!-- 节点过滤 -->
        <!-- <Tree /> -->
        <el-input placeholder="输入关键字进行过滤" v-model="filterText">
        </el-input>

        <el-tree
          class="filter-tree"
          show-checkbox
          :data="data"
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          ref="tree"
        >
        </el-tree>
      </div>
      <div div class="item" v-for="(item, index) in options" :key="index">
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
import CommonThreeTree from "components/CommonThreeTree";
import EditText from "components/EditText";
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialogVisible: false,

      options: [
        {
          value: "分组1",
          label: "分组1",
        },
        {
          value: "分组二",
          label: "分组二",
        },
        {
          value: "分组三",
          label: "分组三",
        },
      ],
      value: [],
      filterText: "",
      data: [
        {
          id: 1,
          label: "一级 1",
          children: [
            {
              id: 4,
              label: "二级 1-1",
              children: [
                {
                  id: 9,
                  label: "三级 1-1-1",
                },
                {
                  id: 10,
                  label: "三级 1-1-2",
                },
              ],
            },
          ],
        },
        {
          id: 2,
          label: "一级 2",
          children: [
            {
              id: 5,
              label: "二级 2-1",
            },
            {
              id: 6,
              label: "二级 2-2",
            },
          ],
        },
        {
          id: 3,
          label: "一级 3",
          children: [
            {
              id: 7,
              label: "二级 3-1",
            },
            {
              id: 8,
              label: "二级 3-2",
            },
          ],
        },
      ],
      defaultProps: {
        children: "children",
        label: "label",
      },
    };
  },
  methods: {
    setOptions(value, data) {
      data.label = value;
      data.value = value;
    },
    addGrouping() {
      if (
        this.options.filter((item) => item.label === this.value).length ||
        !this.value
      ) {
        return;
      }

      this.options.push({
        label: this.value,
        value: this.value,
      });
    },
    handleNodeClick(data) {
      console.log(data);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
  },
  watch: {
    visible() {
      this.dialogVisible = this.visible;
    },
    dialogVisible() {
      this.$emit("update:visible", this.dialogVisible);
    },
    filterText(val) {
      this.$refs.tree.filter(val);
    },
  },
  components: {
    EditText,
  },
};
</script>

<style scoped lang="scss">
.swapper {
  display: flex;
  flex-wrap: wrap;
  height: 600px;
  overflow-y: auto;
  border: 1px solid #ebeced;
  border-radius: 6px;

  .item {
    padding: 8px 16px;
    width: 33.3333%;
    height: 600px;
    border: 1px solid #ebeced;
    border-radius: 6px;
    box-sizing: border-box;

    .edit {
      display: inline-block;
      padding: 0 3px;
      cursor: pointer;
      border-radius: 4px;
      border: 1px solid #b7b7b7;
    }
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
