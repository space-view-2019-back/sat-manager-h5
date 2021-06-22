<template>
  <div class="message-label__main-container">
    <i class="el-icon-info"/>
    <slot>
    </slot>
  </div>
</template>

<script>

export default {
  data () {
    return {}
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss">
.message-label__main-container {
  width: 100%;
  height: 100%;
  background: #E7F7FF;
  border-radius: 6px;
  border: 1px solid #95c8fe;
  display: flex;
  align-items: center;

  & > i {
    color: royalblue;
    font-size: 17px;
    padding: 0 2% 0 2%;
  }
}
</style>
