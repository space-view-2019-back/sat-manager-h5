const baseSize = 16
// 设置 rem 函数
export const setRem = () => {
  let routeIsBigScreen = routeIsBigScreenOrNot()
  let scale
  if (routeIsBigScreen) {
    scale = document.documentElement.clientWidth / 1920
    if (scale > 1) {
      scale = (scale - 1) * 0.5 + 1
    }
  } else {
    scale = 1
  }
  // 当前页面宽度相对于 1920 宽的缩放比例，可根据自己需要修改。
  // 设置页面根节点字体大小
  document.documentElement.style.fontSize = baseSize * Math.min(scale) + 'px'
}

const routeIsBigScreenOrNot = () => {
  const hrefSplit = location.href.split('#')
  const route = hrefSplit[1]
  if (route.includes('/screen')) {
    return true
  }
}

// 改变窗口大小时重新设置 rem
window.onresize = function () {
  setRem()
}
