<template>
  <div class="container">
    <div class="header">
      <img src=""
           alt="">
      <div class="borderCotainer">
        <div class="left-line"></div>
        <div class="right-line"></div>
        <p class="title">商业气象星座运管大屏</p>
      </div>
      <div></div>
    </div>
    <div class="list">
      <navigationLeft></navigationLeft>
      <navigationMiddle></navigationMiddle>
      <navigationRight></navigationRight>
    </div>
  </div>

</template>
<script>
import navigationLeft from './navigationLeft'
import navigationRight from './navigationRight'
import navigationMiddle from './navigationMiddle'
export default {
  components: {
    navigationLeft,
    navigationMiddle,
    navigationRight
  },
  data () {
    return {


    }
  }
}
</script>
<style lang="less" scoped>
.list {
  display: flex;
  justify-content: space-around;
  height: 100vh;
}
.header {
  height: 100px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-left: 30px;
  padding-right: 30px;
  .borderCotainer {
    position: relative;
    .left-line {
      width: 60px;
      height: 2px;
      background-color: rgb(121, 187, 255);
      transform: rotate(45deg);
      position: absolute;
      left: -20%;
      top: 48%;
    }
    .right-line {
      width: 60px;
      height: 2px;
      background-color: rgb(121, 187, 255);
      transform: rotate(-45deg);
      position: absolute;
      right: -20%;
      top: 48%;
    }
    .title {
      color: rgb(255, 253, 253);
      font-size: 25px;
      font-weight: 600;
      border-bottom: 2px solid rgb(121, 187, 255);
    }
  }
}
.container {
  background-color: black;
}
</style>
