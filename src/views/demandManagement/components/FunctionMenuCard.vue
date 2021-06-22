<template>
  <div id="function-menu-card">
    <ul>
      <li :class="[{active: activeTool === 'point'}]" @click="point">Point</li>
      <li :class="[{active: activeTool === 'polyline'}]" @click="rectangle">Rectangle</li>
      <li :class="[{active: activeTool === 'polygon'}]" @click="polygon">Polygon</li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'FunctionMenuCard.vue',
  data () {
    return {
      activeTool: ''
    }
  },
  methods: {
    point () {
      this.$emit('point')
      if (this.activeTool !== 'point') {
        this.activeTool = 'point'
      }
    },
    rectangle () {
      this.$emit('rectangle')
      if (this.activeTool !== 'rectangle') {
        this.activeTool = 'rectangle'
      }
    },
    polygon () {
      this.$emit('polygon')
      if (this.activeTool !== 'polygon') {
        this.activeTool = 'polygon'
      }
    }
  }
}
</script>

<style scoped>
#function-menu-card {
  position: absolute;
  right: 15px;
  top: 65px;
  z-index: 999;
  box-shadow: 0px 0px 50px 2px rgba(0, 0, 0, 0.35);
  background-color: #fff;
}

ul {
  display: flex;
  padding: 0;
  margin: 0;
  list-style: none;
}

li {
  padding: 0 15px;
  height: 36px;
  font-size: 13px;
  line-height: 36px;
  cursor: pointer;
}

li.active {
  background-color: rgb(102, 156, 255);
  color: #fff;
}

li:hover {
  background-color: rgb(212, 224, 246);
}

</style>
