<template>
  <div class="page-header__main-container">
    <div>
      <!-- Menu Collapse Icon -->
      <div class="page-header__collapse-div">
        <i v-bind:class="[isMenuCollapse?'el-icon-s-unfold':'el-icon-s-fold','page-header__collapse-icon']"
           @click="toggleCollapse"/>
      </div>

    </div>

    <div>
      <div class="page-header__avatar-container">
        <el-avatar shape="square" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png"/>
      </div>
    </div>
  </div>
</template>

<script>
  import { mapState } from 'vuex'

  export default {
    name: 'PageHeader',
    data () {
      return {}
    },
    methods: {
      /**
       * Toggle Menu Collapse
       */
      toggleCollapse () {
        this.$store.commit('toggleMenuCollapse')
      }
    },
    computed: {
      ...mapState(['isMenuCollapse'])
    }
  }
</script>

<style>
  .page-header__main-container {
    height: 50px;
    overflow: hidden;
    position: relative;
    background: #fff;
    -webkit-box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
    display: flex;
    flex-wrap: nowrap;
    justify-content: space-between;
    align-items: center;
    padding: 0 10px 0 16px;
  }

  .page-header__collapse-icon {
    font-size: 24px;
  }
</style>
