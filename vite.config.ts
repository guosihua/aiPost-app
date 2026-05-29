import type { ConfigEnv, UserConfig } from 'vite'
/// <reference types="vitest" />
import { resolve } from 'node:path'
import * as process from 'node:process'
import { fileURLToPath } from 'node:url'
import { theme } from 'ant-design-vue/lib'
import convertLegacyToken from 'ant-design-vue/lib/theme/convertLegacyToken'
import { loadEnv } from 'vite'
import { createVitePlugins } from './plugins'
import { OUTPUT_DIR } from './plugins/constants'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

import postcssPxToViewport from 'postcss-px-to-viewport'

const { defaultAlgorithm, defaultSeed } = theme

const mapToken = defaultAlgorithm(defaultSeed)
const v3Token = convertLegacyToken.default(mapToken)

const baseSrc = fileURLToPath(new URL('./src', import.meta.url))
// https://vitejs.dev/config/
export default ({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd())
  const proxyObj = {}
  if (mode === 'development' && env.VITE_APP_BASE_API_DEV && env.VITE_APP_BASE_URL_DEV) {
    proxyObj[env.VITE_APP_BASE_API_DEV] = {
      target: env.VITE_APP_BASE_URL_DEV,
      changeOrigin: true,
      rewrite: path => path.replace(new RegExp(`^${env.VITE_APP_BASE_API_DEV}`), ''),
    }
  }
  return {
    plugins: [
      ...createVitePlugins(env),
      createSvgIconsPlugin({
        iconDirs: [resolve(process.cwd(), 'src/assets/icon')],
        symbolId: 'icon-[name]',
        svgoOptions: true, // 启用SVGO优化
        inject: 'body-last', // 注入到body最后
      })
    ],
    resolve: {
      alias: [
        // {
        //   find: /^@antv\/g6/,
        //   replacement: resolve(
        //     __dirname,
        //     './node_modules/@antv/g6/dist/g6.min.js',
        //   ),
        // },
        {
          find: 'dayjs',
          replacement: 'dayjs/esm',
        },
        {
          find: /^dayjs\/locale/,
          replacement: 'dayjs/esm/locale',
        },
        {
          find: /^dayjs\/plugin/,
          replacement: 'dayjs/esm/plugin',
        },
        {
          find: 'vue-i18n',
          replacement: mode === 'development' ? 'vue-i18n/dist/vue-i18n.esm-browser.js' : 'vue-i18n/dist/vue-i18n.esm-bundler.js',
        },
        {
          find: /^ant-design-vue\/es$/,
          replacement: 'ant-design-vue/es',
        },
        {
          find: /^ant-design-vue\/dist$/,
          replacement: 'ant-design-vue/dist',
        },
        {
          find: /^ant-design-vue\/lib$/,
          replacement: 'ant-design-vue/es',
        },
        {
          find: /^ant-design-vue$/,
          replacement: 'ant-design-vue/es',
        },
        // {
        //   find: 'lodash',
        //   replacement: 'lodash-es',
        // },
        {
          find: '~@',
          replacement: baseSrc,
        },
        {
          find: '~',
          replacement: baseSrc,
        },
        {
          find: '@',
          replacement: baseSrc,
        },
        {
          find: '~#',
          replacement: resolve(baseSrc, './enums'),
        },
        {
          find: '#',
          replacement: fileURLToPath(new URL('./pro-components', import.meta.url)),
        },
      ],
    },
    // 安装对应 npm i less less-loader --save-dev
    css: {
      postcss: {
        plugins: [
          postcssPxToViewport({
            unitToConvert: 'px',
            viewportWidth: 1920, // 根据您的设计稿宽度调整
            viewportHeight: 1080, // 根据您的设计稿高度调整
            unitPrecision: 5,
            propList: ['*'],
            viewportUnit: 'vw',
            fontViewportUnit: 'vw',
            selectorBlackList: [],
            minPixelValue: 1,
            mediaQuery: false,
            replace: true,
            exclude: [],
            landscape: false,
            landscapeUnit: 'vw',
            landscapeWidth: 1920
          })
        ]
      },
      preprocessorOptions: {
        less: {
          // DO NOT REMOVE THIS LINE
          javascriptEnabled: true,
          modifyVars: v3Token,
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 4096,
      outDir: OUTPUT_DIR,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia', 'vue-i18n', '@vueuse/core'],
            antd: ['ant-design-vue', '@ant-design/icons-vue', 'dayjs'],
            // lodash: ['loadsh-es'],
          },
        },
      },
      target: 'esnext', // 必须启用 ES 模块
    },
    server: {
      port: 6678,
      proxy: {
        ...proxyObj,
        [env.VITE_APP_BASE_API]: {
          target: env.VITE_APP_BASE_URL,
          // 如果你是https接口，需要配置这个参数
          // secure: false,
          changeOrigin: true,
          rewrite: path => path.replace(new RegExp(`^${env.VITE_APP_BASE_API}`), ''),
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
    },
  }
}
