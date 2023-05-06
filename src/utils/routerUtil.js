import arrayUtil from './arrayUtil'
import routers, { initRouter } from '@/router/index'

/**
 * 根据路由名称寻找路由
 */
export const getRouterByName = (routerName) => {
  return routers.getRoutes().find((e) => e.name === routerName)
}

/**
 * 为权限路由异步添加组件
 */
export const produceAsyncRouter = (routers) => {
  const errorRouterIndexs = []
  routers.forEach((router, index) => {
    try {
      router.component = loadView(router.component)
    } catch (e) {
      console.log(`动态路由生成异常！原因：${e}`)
      errorRouterIndexs.push(index)
    }
    if (arrayUtil.isNotEmpty(router.children)) {
      router.children = produceAsyncRouter(router.children)
    }
    if (errorRouterIndexs.length && index === routers.length - 1) {
      // 过滤掉异常的路由
      routers = routers.filter((_, i) => !errorRouterIndexs.includes(i))
    }
  })
  return routers
}

/**
 * 加载组件
 */
export const loadView = (view) => {
  let component
  try {
    const _import = require(`@/router/_import_${process.env.NODE_ENV}`)
    component = _import(view)
  } catch (error) {
    console.error('组件查找失败', String(error).split('\n')[0])
  }
  return component
}

/**
 * 重新创建路由
 */
export const resetRouter = () => {
  return initRouter()
}
