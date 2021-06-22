<template>
  <div class="img-slider">
    <v-card ref="cardComponent" :card="cardOptions">
      <el-carousel direction="vertical" trigger="click" :height="cardOptions.height">
        <el-carousel-item v-for="(item,index) in imageList" :key="index">
          <div class="image-title">{{ item.name }}</div>
          <el-image
            :src="item.url"
            :fit="fit">
          </el-image>
        </el-carousel-item>
      </el-carousel>
    </v-card>
  </div>
</template>

<script>
import Card from 'views/monitorCenter/components/common/Card'

export default {
  name: 'ImgSlider',
  props: {
    imageList: [],
    heightRate: null
  },
  components: {
    'v-card': Card
  },
  data () {
    return {
      cardOptions: {
        title: '影像数据成果',
        desc: 'Data Samples Display',
        width: 300,
        height: '',
        padding: 10
      },
      fit: 'cover'
    }
  },
  mounted () {
    this.getScreenSize()
    this.$nextTick(() => {
      // 调用card子组件的方法绘制背景框svg
      this.$refs.cardComponent.generateSvg()
    })
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = document.body.clientWidth * 0.25
      this.cardOptions.height = document.body.clientHeight * this.heightRate + 'px'
    }
  }
}
</script>

<style scoped>
.img-slider {
  position: relative;
}

.image-title:before {
  content: '';
  width: 10px;
  height: 0%;
  border: 10px solid;
  border-color: transparent #b6c1c4 transparent transparent;
  border-top: 0;
  left: -10px;
  position: absolute;
  top: 20px;
}

.image-title {
  left: 0px;
  width: auto;
  background-color: #348fde;
  font-size: small;
  line-height: 20px;
  text-align: left;
  padding-left: 10px;
  position: absolute;
  top: 5px;
  z-index: 100;
}

.image-title:after {
  content: '';
  width: 20px;
  height: 0%;
  border: 10px solid;
  border-color: transparent transparent transparent #348fde;
  position: absolute;
  top: 0px;
}
</style>
