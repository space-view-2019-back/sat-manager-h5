<template>
  <div class="user-list">
    <vxe-toolbar>
      <template #buttons>
        <span>昵称：</span>
        <vxe-input
          v-model="filterValue"
          type="search"
          @keyup="searchEvent"
        ></vxe-input>
        <span>状态：</span>
        <vxe-select v-model="statusValue" @change="searchEvent">
          <vxe-option
            v-for="item in statusOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          ></vxe-option>
        </vxe-select>
      </template>
    </vxe-toolbar>
    <vxe-table
      show-overflow
      ref="userListTableRef"
      stripe
      align="center"
      :row-class-name="getRowClassName"
      :height="getHeight"
      :filter-config="{ showIcon: false }"
      :row-config="{ isHover: true, height: 80 }"
      :data="list"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq"></vxe-column>
      <vxe-column title="头像">
        <template #default="{ row }">
          <el-avatar
            class="user-management-user-table__avatar"
            shape="square"
            :size="60"
            v-text="row.nickname"
          />
        </template>
      </vxe-column>
      <vxe-column field="username" title="用户名"></vxe-column>
      <vxe-column field="nickname" title="昵称"></vxe-column>
      <vxe-column field="department" title="部门"></vxe-column>
      <vxe-column field="position" title="职位"></vxe-column>
      <vxe-column field="mobile" title="手机号"></vxe-column>
      <vxe-column field="telephone" title="座机号"></vxe-column>
      <vxe-column
        title="角色"
        :filters="[
          { label: '管理员', value: '1' },
          { label: '运管人员', value: '4' },
        ]"
        :filter-method="filterRoleMethod"
        min-width="90"
      >
        <template #default="{ row }">
          <el-tag
            v-for="role in row.roleList"
            v-text="role.roleName"
            :key="role.id"
            type="primary"
            style="margin-left: 3px"
          >
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="管理" min-width="120">
        <template #default="{ row }">
          <el-button type="primary" @click="showModifyDialog('modify', row)"
            >修改</el-button
          >
          <!-- 切换用户状态 -->
          <el-button :type="getType(row)" @click="toggleUserStatus(row)">
            {{ getButtonStatus(row) }}
          </el-button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import UserModel from "api/sat-user/UserModel";
import XEUtils from "xe-utils";

export default {
  data() {
    return {
      list: [],
      //防抖计时器
      filterValue: "",
      statusValue: "5",
      timer: null,
      statusOptions: [
        {
          value: "5",
          label: "所有用户",
        },
        {
          value: "1",
          label: "正常",
        },
        {
          value: "0",
          label: "禁用",
        },
        {
          value: "2",
          label: "审核中",
        },
        {
          value: "3",
          label: "风险",
        },
      ],
      tableData: [],
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.getAllUserInfos();
      this.searchEvent();
    });
  },
  methods: {
    /* 表格筛选防抖 */
    searchEvent() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.searchByNicknameOrStatus()
      }, 300);
    },
    /* 表格筛选 */
    searchByNicknameOrStatus(){
      const filterName = XEUtils.toValueString(this.filterValue)
        .trim()
        .toLowerCase();
      const status = XEUtils.toValueString(this.statusValue);
      if (filterName || status !== "5") {
        const rest = this.tableData.filter((item) => {
          if (status === "5") {
            return item["nickname"].toLowerCase().includes(filterName);
          } else {
            return (
              item["nickname"].toLowerCase().includes(filterName) &&
              item["status"] == status
            );
          }
        });
        this.list = rest;
      } else {
        this.list = this.tableData;
      }
    },
    /* 行样式 */
    getRowClassName({ row }) {
      switch (row.status) {
        case 0:
          return "row-yellow";
        case 2:
          return "info-green";
        case 3:
          return "row-red";
        default:
          return "";
      }
    },
    /* 获取按钮风格 */
    getType(row) {
      switch (row.status) {
        case 0:
          return "success";
        case 1:
          return "warning";
        case 2:
          return "info";
        case 3:
          return "danger";
        default:
          return "";
      }
    },
    /* 获取按钮状态 */
    getButtonStatus(row) {
      switch (row.status) {
        case 0:
          return "启用";
        case 1:
          return "禁用";
        case 2:
          return "审批";
        case 3:
          return "详情";
        default:
          return "";
      }
    },
    /* 切换用户状态 */
    toggleUserStatus(row) {
      console.log(row);
    },
    /* 获取所有的用户信息 */
    async getAllUserInfos() {
      let {
        data: {
          info: { records },
        },
      } = await UserModel.getAllUserInfos();
      this.tableData = records || [];
      this.$refs.userListTableRef.loadData(records || []);
    },
    /* 角色筛选 */
    filterRoleMethod({ value, row }) {
      console.log({ value, row });
      return row.roleIdList.indexOf(value) > -1;
      //  return XEUtils.toValueString(row.name).toLowerCase().indexOf(value) > -1
    },
    /* 显示用户编辑框 */
    showModifyDialog(mode, userInfo) {
      console.log(mode, userInfo);
      this.$EventBus.$emit("showModifyDialog", mode, userInfo);
    },
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 112;
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.user-list {
  /deep/.vxe-buttons--wrapper {
    display: flex;
    align-items: center;
    padding: 0 50px;
    .vxe-input {
      width: 230px;
      margin-right: 100px;
    }
  }

  /deep/.row-green {
    background-color: #0f06 !important;
  }

  /deep/.row-red {
    background-color: #f006 !important;
  }

  /deep/.row-yellow {
    background-color: #ff08 !important;
  }
}
</style>
