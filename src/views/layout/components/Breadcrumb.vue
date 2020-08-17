<template>
  <el-breadcrumb class="breadcrumb__main" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item v-for="item in menuTree" :key="item.id" :to="{path:item.url}">{{item.name}}
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script>
  import MenuModel from 'api/MenuModel'

  export default {
    created () {
      this.getBreadcrumb()
    },
    data () {
      return {
        menuTree: null
      }
    },
    watch: {
      $route () {
        this.getBreadcrumb()
      }
    },
    methods: {
      async getBreadcrumb () {
        let path = this.$route.path
        let promise = await MenuModel.getMenuListByUrl(path)
        this.menuTree = promise.data.info
      }
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
  .breadcrumb__main.el-breadcrumb {
    display: inline-block;
    font-size: 14px;
    line-height: 50px;
    margin-left: 10px;
  }

  /* 动画 */
  .breadcrumb-enter-active,
  .breadcrumb-leave-active {
    transition: all .5s;
  }

  .breadcrumb-enter,
  .breadcrumb-leave-active {
    opacity: 0;
    transform: translateX(20px);
  }

  .breadcrumb-move {
    transition: all .5s;
  }

  .breadcrumb-leave-active {
    position: absolute;
  }
</style>
