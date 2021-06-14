<template>
  <div class="card-container">
    <div class="card-title-wrapper">
      <span class="card-title">{{ card.title }}</span>
      <span class="card-title-desc">{{ card.desc }}</span>
    </div>
    <div class="card-content" ref="cardContent"
         :style="{background: 'center / cover no-repeat url(data:image/svg+xml;base64,'+ cardBackground +')',
         width: card.width + 'px',
         height: card.height + 'px',
         padding: card.padding + 'px'
         }">
      <slot></slot>
    </div>
    <svg display="none" aria-hidden="true" id="background-svg"></svg>
  </div>
</template>

<script>
import Snap from 'snapsvg-cjs'
import { Base64 } from 'js-base64'

export default {
  name: 'card.vue',
  props: {
    card: {
      title: '默认标题',
      desc: 'Default Title',
      height: 300,
      width: 300,
      padding: 8
    }
  },
  data () {
    return {
      cardBackground: '',
      cornerLength: 20,
      defaultStrokeWidth: this.card.padding < 4 ? this.card.padding : 4
    }
  },
  mounted () {
  },
  methods: {
    generateSvg () {
      let s = Snap('#background-svg')
      s.clear() // 重复调用时需移除旧的元素
      let rect = s.path(Snap.format('M{x},{y}H{dim.x1}V{dim.y1}H{dim.x2}z', {
        x: this.defaultStrokeWidth / 2,
        y: this.defaultStrokeWidth / 2,
        dim: {
          x1: this.card.width - (this.defaultStrokeWidth / 2),
          y1: this.card.height - (this.defaultStrokeWidth / 2),
          x2: this.defaultStrokeWidth / 2
        }
      }))
      rect.attr({
        fill: 'none',
        stroke: '#4894eb',
        strokeWidth: 1
      })
      let corner = s.path(Snap.format('M{x1},{y1}v{length}M{x2},{y2}h{length}M{x3},{y3}h{length}M{x4},{y4}v{length}M{x5},{y5}v{length}M{x6},{y6}h{length}M{x7},{y7}v{length}M{x8},{y8}h{length}', {
        length: this.cornerLength,
        x1: this.defaultStrokeWidth / 2,
        y1: 0,
        x2: 0,
        y2: this.defaultStrokeWidth / 2,
        x3: this.card.width - this.cornerLength,
        y3: this.defaultStrokeWidth / 2,
        x4: this.card.width - this.defaultStrokeWidth / 2,
        y4: 0,
        x5: this.card.width - this.defaultStrokeWidth / 2,
        y5: this.card.height - this.cornerLength,
        x6: this.card.width - this.cornerLength,
        y6: this.card.height - this.defaultStrokeWidth / 2,
        x7: this.defaultStrokeWidth / 2,
        y7: this.card.height - this.cornerLength,
        x8: 0,
        y8: this.card.height - this.defaultStrokeWidth / 2
      }))
      corner.attr({
        fill: 'none',
        stroke: '#4894eb',
        strokeWidth: this.defaultStrokeWidth
      })
      s.add(corner)
      this.cardBackground = Base64.encode(s)
    }
  },
  watch: {
    card: {
      deep: true,
      handler: function () {
        this.generateSvg()
        console.log('ttt')
      }
    }
  }
}
</script>

<style scoped>
.card-container {
  background: transparent;
  border: none;
  color: white;
  width: 100%;
  height: 100%;
}
.card-title-wrapper {
  margin: 2% 0 1% 0;
}
.card-title {
  font-weight: bold;
  font-size: 21px;
  margin-right: 10px;
}

</style>
