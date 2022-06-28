<template>
  <el-dialog
    :title="modeDescMap[mode]"
    :visible.sync="visible"
    :close-on-click-modal="false"
    class="menu-modify-dialog__main-container"
  >
    <el-form
      ref="menuFormRef"
      :rules="rules"
      :model="currentMenuInfo"
      label-position="left"
      label-width="90px"
      class="menu-info-form"
    >
      <el-form-item :label="getTypeLabel + '类型'">
        <el-radio-group v-model="menuType" size="medium">
          <el-radio-button
            :label="1"
            :disabled="mode === 'modify' && menuType !== 1"
          >目录
          </el-radio-button
          >
          <el-radio-button
            :label="2"
            :disabled="mode === 'modify' && menuType !== 2"
          >菜单
          </el-radio-button
          >
          <el-radio-button
            :label="3"
            :disabled="mode === 'modify' && menuType !== 3"
          >资源
          </el-radio-button
          >
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="getTypeLabel + '名称'" prop="name">
        <el-input type="text" v-model.trim="currentMenuInfo.name"/>
      </el-form-item>
      <el-form-item label="上级目录" v-if="menuType !== 3">
        <el-cascader
          placeholder="请选择上级目录"
          v-model="currentMenuInfo.parentId"
          :options="parentCatalogueOptions"
          clearable
          style="width: 100%"
        ></el-cascader>
      </el-form-item>
      <el-form-item
        label="上级菜单"
        v-else
        :prop="menuType === 3 ? 'menuId' : ''"
      >
        <el-cascader
          :props="{ value: 'id', label: 'name' }"
          placeholder="请选择上级菜单"
          v-model="currentMenuInfo.menuId"
          :options="parentMenuOptions"
          clearable
          style="width: 100%"
        ></el-cascader>
      </el-form-item>
      <el-form-item :label="getTypeLabel + '排序'" prop="sort">
        <el-input type="text" v-model.trim="currentMenuInfo.sort"/>
      </el-form-item>
      <el-form-item
        label="资源标识"
        v-if="menuType === 3"
        :prop="menuType === 3 ? 'code' : ''"
      >
        <el-input type="text" v-model.trim="currentMenuInfo.code"/>
      </el-form-item>
      <el-form-item
        label="资源接口"
        v-if="menuType === 3"
        :prop="menuType === 3 ? 'interfaceUrlArr' : ''"
      >
        <el-button
          icon="el-icon-plus"
          type="success"
          size="mini"
          @click="addUrlNode"
        >添加
        </el-button
        >
        <el-table
          :data="currentMenuInfo.interfaceUrlArr"
          align="center"
          style="width: 100%"
        >
          <el-table-column label="资源列表" width="280">
            <template slot-scope="scope">
              <el-form-item
                :prop="`interfaceUrlArr.${scope.$index}.interfaceUrl`"
                :rules="rules.interfaceUrl"
              >
                <el-input v-model.trim="scope.row.interfaceUrl"/>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column width="30">
            <template slot-scope="scope">
              <el-form-item
                :prop="`interfaceUrlArr.${scope.$index}.interfaceUrl`"
                v-if="scope.$index !== 0"
              >
                <el-button
                  type="text"
                  icon="el-icon-delete"
                  @click="delUrlNode(scope.$index)"
                ></el-button>
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
      <el-form-item
        :label="getTypeLabel + '图标'"
        v-else
        :prop="menuType !== 3 ? 'icon' : ''"
      >
        <el-input type="text" v-model.trim="currentMenuInfo.icon">
          <template slot="append">
            <span v-show="!currentMenuInfo.icon">图标预览</span>
            <svg
              v-show="currentMenuInfo.icon"
              class="append-icon"
              aria-hidden="true"
            >
              <use :xlink:href="currentMenuInfo.icon"/>
            </svg>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item
        label="菜单地址"
        v-if="menuType === 2"
        :prop="menuType === 2 ? 'url' : ''"
      >
        <el-input type="text" v-model.trim="currentMenuInfo.url"/>
      </el-form-item>
      <el-form-item
        label="组件"
        v-if="menuType === 2"
        :prop="menuType === 2 ? 'component' : ''"
        :key="menuType"
      >
        <el-input type="text" v-model.trim="currentMenuInfo.component"/>
      </el-form-item>
      <el-form-item label="是否外链" v-if="menuType === 2">
        <el-radio-group v-model="currentMenuInfo.external" size="medium">
          <el-radio-button :label="true">是</el-radio-button>
          <el-radio-button :label="false">否</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否隐藏" v-if="menuType === 2">
        <el-radio-group v-model="currentMenuInfo.hidden" size="medium">
          <el-radio-button :label="true">是</el-radio-button>
          <el-radio-button :label="false">否</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否启用" v-if="menuType !== 3">
        <el-radio-group v-model="currentMenuInfo.status" size="medium">
          <el-radio-button :label="true">是</el-radio-button>
          <el-radio-button :label="false">否</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="与卫星关联" v-if="menuType === 2">
        <el-radio-group
          v-model="currentMenuInfo.satelliteRelated"
          size="medium"
        >
          <el-radio-button :label="true">是</el-radio-button>
          <el-radio-button :label="false">否</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        v-if="mode === 'create'"
        type="success"
        :disabled="isOperating"
        @click="createOrModifyMenu"
      >
        创 建
      </el-button>
      <el-button
        v-else
        type="primary"
        :disabled="isOperating"
        @click="createOrModifyMenu"
      >
        修 改
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import MenuModel from 'api/sat-user/MenuModel'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import { mapState } from 'vuex'

export default {
  data () {
    return {
      visible: false,
      mode: 'create',
      modeDescMap: {
        create: '菜单添加',
        modify: '菜单编辑'
      },
      // 菜单类型
      menuType: 1,
      rules: {
        name: [{
          required: true,
          trigger: 'blur',
          message: '名称不能为空'
        }],
        menuId: [
          {
            required: true,
            trigger: 'change',
            message: '上级菜单不能为空'
          }
        ],
        sort: [{
          required: true,
          trigger: 'blur',
          message: '排序不能为空'
        }],
        code: [{
          required: true,
          trigger: 'blur',
          message: '标识不能为空'
        }],
        interfaceUrlArr: [
          {
            type: 'array',
            required: true,
            trigger: 'change',
            message: '资源接口不能为空'
          }
        ],
        interfaceUrl: [
          {
            required: true,
            trigger: 'blur',
            message: 'url不能为空'
          }
        ],
        icon: [{
          required: true,
          trigger: 'blur',
          message: '图标不能为空'
        }],
        url: [{
          required: true,
          trigger: 'blur',
          message: '地址不能为空'
        }],
        component: [
          {
            required: true,
            trigger: 'blur',
            message: '组件不能为空'
          }
        ]
      },
      // 上级目录可选
      parentCatalogueOptions: [],
      // 上级菜单可选
      parentMenuOptions: [],
      // 当前编辑的菜单
      currentMenuInfo: {
        interfaceUrlArr: [
          {
            interfaceUrl: ''
          }
        ],
        menuId: [],
        parentId: [],
        url: '',
        hidden: false,
        external: false,
        status: true,
        satelliteRelated: false
      },
      // 是否正在执行操作
      isOperating: false
    }
  },
  mounted () {
    this.$EventBus.$on('showModifyDialog', (mode, menuInfo) => {
      this.showModifyDialog(mode, menuInfo)
    })
    this.$EventBus.$on('showCreateDialog', (mode) => {
      this.showCreateDialog(mode)
    })
  },
  computed: {
    getTypeLabel () {
      switch (this.menuType) {
        case 1:
          return '目录'
        case 2:
          return '菜单'
        case 3:
          return '资源'
        default:
          break
      }
    },
    ...mapState({
      menus: (state) => state.permission.menus
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('showModifyDialog')
    this.$EventBus.$off('showCreateDialog')
  },
  methods: {
    /* 编辑菜单对话框 */
    showModifyDialog (mode, menuInfo) {
      this.mode = mode
      this.visible = true
      let info = cloneDeep(menuInfo)
      info.parentId = info.parentId ? [info.parentId] : []
      this.menuType = info.type
      if (this.menuType === 3 && info.url) {
        info.interfaceUrlArr = info.url.split(',').map((url) => {
          return { interfaceUrl: url }
        })
        info.menuId = info.parentIds
      }
      this.currentMenuInfo = info
      this.getCatalogueList()
      this.getSelectMenuList()
    },
    /* 创建菜单对话框 */
    showCreateDialog (mode) {
      this.mode = mode
      this.visible = true
      this.currentMenuInfo = this.$options.data().currentMenuInfo
      this.getCatalogueList()
      this.getSelectMenuList()
    },
    /* 移除空children */
    removeNullChildren (list) {
      list.forEach((item) => {
        if (item.children && item.children.length === 0) {
          delete item.children
        } else {
          this.removeNullChildren(item.children)
        }
      })
      return list
    },
    /* 获取目录列表 */
    async getCatalogueList () {
      const {
        data: { info }
      } = await MenuModel.getCatalogueList()
      this.parentCatalogueOptions = this.removeNullChildren(
        cloneDeep(info) || []
      )
    },
    /* 获取菜单选择列表 */
    async getSelectMenuList () {
      const {
        data: { info }
      } = await MenuModel.getSelectMenuList()
      this.parentMenuOptions = this.removeNullChildren(cloneDeep(info) || [])
    },
    /* 添加资源接口 */
    addUrlNode () {
      this.currentMenuInfo.interfaceUrlArr.push({ interfaceUrl: '' })
    },
    /* 删除指定资源接口 */
    delUrlNode (index) {
      this.currentMenuInfo.interfaceUrlArr.splice(index, 1)
    },
    /* 保存或更新目录 */
    async saveOrUpdateCatalogue () {
      this.currentMenuInfo.parentId = this.currentMenuInfo?.parentId[0]
      const {
        data: { status }
      } = await MenuModel.saveOrUpdateCatalogue(this.currentMenuInfo)
      if (status) {
        this.$toastUtil.showMessage(
          `${this.modeDescMap[this.mode]}成功`,
          'success'
        )
        this.visible = false
        await store.dispatch('user/getMenus')
      }
    },
    /* 保存或更新菜单 */
    async saveOrUpdateMenu () {
      this.currentMenuInfo.parentId = this.currentMenuInfo?.parentId[0]
      const {
        data: { status }
      } = await MenuModel.saveOrUpdateMenu(this.currentMenuInfo)
      if (status) {
        this.$toastUtil.showMessage(
          `${this.modeDescMap[this.mode]}成功`,
          'success'
        )
        this.visible = false
        await store.dispatch('user/getMenus')
      }
    },
    /* 保存或更新资源 */
    async saveOrUpdateResource () {
      const params = cloneDeep(this.currentMenuInfo)
      params.interfaceUrl = []
      params.interfaceUrlArr.forEach((item) => {
        item.interfaceUrl && params.interfaceUrl.push(item.interfaceUrl)
      })
      params.interfaceUrl = params.interfaceUrl.join(',')
      params.menuId = params.menuId[params.menuId.length - 1]
      const {
        data: { status }
      } = await MenuModel.saveOrUpdateResource(params)
      if (status) {
        this.$toastUtil.showMessage(
          `${this.modeDescMap[this.mode]}成功`,
          'success'
        )
        this.visible = false
        await store.dispatch('user/getMenus')
      }
    },
    /* 保存或更新事件 */
    createOrModifyMenu () {
      this.$refs.menuFormRef.validate((value) => {
        if (value) {
          switch (this.menuType) {
            case 1:
              this.saveOrUpdateCatalogue()
              break
            case 2:
              this.saveOrUpdateMenu()
              break
            case 3:
              this.saveOrUpdateResource()
              break
            default:
              break
          }
        }
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.menu-modify-dialog__main-container {
  margin: 0 auto;
  width: 80%;

  .menu-info-form {
    width: 80%;
    max-width: 560px;
    margin-top: 1%;
    margin-left: 5%;
    height: 45vh;
    overflow: scroll;

    .append-icon {
      width: 20px;
      height: 20px;
      vertical-align: middle;
    }
  }
}
</style>
