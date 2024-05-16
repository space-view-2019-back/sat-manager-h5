const CopyWebpackPlugin = require('copy-webpack-plugin')
const path = require('path')
const UpdatePopup = require('@femessage/update-popup')
const webpack = require('webpack')
const timestamp = new Date().getTime()
const cesiumSource = './node_modules/cesium/Source'
const cesiumWorkers = '../Build/Cesium/Workers'
// 后续 import 引入 cesium 为改路径下的
const cesiumBuild = './node_modules/cesium/Build/Cesium'
const UglifyJsPlugin = require('uglifyjs-webpack-plugin')

function resolve(dir) {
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
  lintOnSave: false,
  /* webpack 配置进行更细粒度的修改  https://cli.vuejs.org/zh/config/#chainwebpack */
  chainWebpack: (config) => {
    // 通过 femessage-update-popup 实现版本更新提示
    config.plugin('femessage-update-popup').use(UpdatePopup, [{ auto: true }])
    // 修改文件引入自定义路径
    config.resolve.alias
      // .set('@', resolve('src')) // vue-cli3默认设置就是@对应src
      .set('api', resolve('src/api')) // API接口统一管理
      .set('assets', resolve('src/assets')) // 主题、字体等静态资源
      .set('images', resolve('src/assets/images')) // 主题、字体等静态资源
      .set('components', resolve('src/components')) // 全局公用组件
      .set('directive', resolve('src/directive')) // 全局指令
      .set('filtres', resolve('src/filtres')) // 全局filter
      .set('icons', resolve('src/icons')) // 项目所有svg icons
      .set('router', resolve('src/router')) // 路由
      .set('store', resolve('src/store'))
      .set('styles', resolve('src/styles')) // 全局样式
      .set('utils', resolve('src/utils')) // 全局公用方法、常量
      .set('views', resolve('src/views'))
      .set('cesium', resolve(cesiumBuild))
    //设置svg
    config.module.rule('svg').exclude.add(resolve('src/icons')).end()
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/icons'))
      .add(path.resolve('node_modules/element-ui/packages'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]',
      })
      .end()
  },
  /* webpack-dev-server 相关配置 */
  devServer: {
    /* 自动打开浏览器 */
    open: false,
    /* 设置为0.0.0.0则所有的地址均能访问 */
    host: '0.0.0.0',
    port: 8097,
    https: false,
    hotOnly: false,
    proxy: {
      '/geoserver': {
        target: 'http://116.205.233.38:8080',
        changeOrigin: true,
        pathRewrite: { '^/geoserver': '/geoserver' },
      },
    },
  },
  css: {
    // 是否使用 css 分离插件 ExtractTextPlugin
    extract: {
      // 输出编译后的文件名称：【文件名称.时间戳】、【文件名称.版本号.时间戳】...
      filename: `assets/css/[name].${timestamp}.css`,
      chunkFilename: `assets/css/[name].${timestamp}.css`,
    },
  },
  configureWebpack: {
    // webpack 配置
    output: {
      // 输出重构  打包编译后的 文件名称  【模块名称.版本号.时间戳】
      filename: `assets/js/[name].${timestamp}.js`,
      chunkFilename: `assets/js/[name].${timestamp}.js`,
    },
    plugins: [
      new CopyWebpackPlugin([
        {
          from: path.join(cesiumSource, cesiumWorkers),
          to: 'Workers',
        },
      ]),
      new CopyWebpackPlugin([
        {
          from: path.join(cesiumSource, 'Assets'),
          to: 'Assets',
        },
      ]),
      new CopyWebpackPlugin([
        {
          from: path.join(cesiumSource, 'Widgets'),
          to: 'Widgets',
        },
      ]),
      new CopyWebpackPlugin([
        {
          from: path.join(cesiumSource, '../Build/Cesium/ThirdParty'),
          to: 'ThirdParty',
        },
      ]),
      new webpack.DefinePlugin({
        CESIUM_BASE_URL: JSON.stringify('./'),
      }),
    ],
    module: {
      unknownContextCritical: false,
    },
    optimization: {
      minimizer: [
        new UglifyJsPlugin({
          uglifyOptions: {
            // 删除注释
            output: {
              comments: false,
            },
          },
        }),
      ],
    },
  },
  /* pwa配置 */
  pwa: {
    iconPaths: {
      favicon32: 'favicon.ico',
      favicon16: 'favicon.ico',
      appleTouchIcon: 'favicon.ico',
      maskIcon: 'favicon.ico',
      msTileImage: 'favicon.ico',
    },
  },
  transpileDependencies: ['element-ui/packages/scrollbar'],
}
