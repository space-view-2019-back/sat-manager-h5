import arrayUtil from './arrayUtil'
import { initRouter } from '@/router/index'

/**
 * 为权限路由异步添加组件
 */
export const produceAsyncRouter = (routers) => {
  routers.forEach(router => {
    router.component = loadView(router.component)
    if (arrayUtil.isNotEmpty(router.children)) {
      router.children = produceAsyncRouter(router.children)
    }
  })
  return routers
}

/**
 * 加载组件
 */
export const loadView = (view) => {
  const _import = require(`@/router/_import_${process.env.NODE_ENV}`)
  return _import(view)
}

/**
 * 重新创建路由
 */
export const resetRouter = () => {
  return initRouter()
}
