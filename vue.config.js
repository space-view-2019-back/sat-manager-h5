const path = require('path')

function resolve (dir) {
  // path.join(String[]) 用于将字符串拼接成路径，字符串中间加上'\'用于分割父子目录
  return path.join(__dirname, dir)
}

module.exports = {
  /* 输出文件目录：在npm run build时，生成文件的目录名称 */
  outputDir: 'dist',
  /* 放置生成的静态资源 (js、css、img、fonts) 的 (相对于 outputDir 的) 目录 */
  assetsDir: 'assets',
  /* 设置assetPublicPath为相对路径 */
  publicPath: './',
  /* 是否在构建生产包时生成 sourceMap 文件，false将提高构建速度 */
  productionSourceMap: false,
  /* 默认情况下，生成的静态资源在它们的文件名中包含了 hash 以便更好的控制缓存，你可以通过将这个选项设为 false 来关闭文件名哈希。(false的时候就是让原来的文件名不改变) */
  filenameHashing: true,
  /* 代码保存时进行eslint检测 */
  lintOnSave: true,
  /* webpack 配置进行更细粒度的修改  https://cli.vuejs.org/zh/config/#chainwebpack */
  chainWebpack: (config) => {
    // 修改文件引入自定义路径
    config.resolve.alias
      // .set('@', resolve('src')) // vue-cli3默认设置就是@对应src
      .set('api', resolve('src/api'))
      .set('assets', resolve('src/assets'))
      .set('components', resolve('src/components'))
      .set('router', resolve('src/router'))
      .set('store', resolve('src/store'))
      .set('utils', resolve('src/utils'))
      .set('views', resolve('src/views'))
  },
  /* webpack-dev-server 相关配置 */
  devServer: {
    /* 自动打开浏览器 */
    open: false,
    /* 设置为0.0.0.0则所有的地址均能访问 */
    host: '0.0.0.0',
    port: 8097,
    https: false,
    hotOnly: false
  }
}
