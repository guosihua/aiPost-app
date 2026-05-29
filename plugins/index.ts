import type { PluginOption } from 'vite'
import VitePluginPreloadAll from '@mistjs/vite-plugin-preload'
import federation from '@originjs/vite-plugin-federation'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AntdvResolver from 'antdv-component-resolver'
import Unocss from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import GenerateConfig from 'unplugin-config/vite'
import Components from 'unplugin-vue-components/vite'
import { GLOB_CONFIG_FILE_NAME, OUTPUT_DIR } from './constants'
import { viteBuildInfo } from './vite-build-info'
// import resolve from 'rollup-plugin-node-resolve';
// import commonjs from 'rollup-plugin-commonjs';
export function createVitePlugins(env: Record<string, string>) {
  const vitePluginList: (PluginOption | PluginOption[])[] = [
    vue(),
    vueJsx(),
    // resolve(),
    // commonjs(),
    VitePluginPreloadAll(),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'vue-i18n',
        '@vueuse/core',
        'pinia',
      ],
      dts: 'types/auto-imports.d.ts',
      dirs: ['src/stores', 'src/composables'],
    }),
    Components({
      resolvers: [AntdvResolver()],
      dts: 'types/components.d.ts',
      dirs: ['src/components', 'pro-components'],
    }),
    // https://github.com/kirklin/unplugin-config
    GenerateConfig({
      appName: env.VITE_GLOB_APP_TITLE,
      configFile: {
        generate: true,
        fileName: GLOB_CONFIG_FILE_NAME,
        outputDir: OUTPUT_DIR,
      },
      envVariables: {
        prefix: 'VITE_GLOB_',
      },
    }),
    Unocss(),
    viteBuildInfo(env.VITE_APP_NAME),
    // federation({
    //   name: 'health-app',
    //   exposes: {
    //     // 子应用入口配置（开发环境）
    //     './healthCheck': './src/pages/healthCheck/index.vue',
    //     './ExecutionRecord': './src/pages/healthCheck/recordDetail.vue',
    //     './CreateTaskPage': './src/pages/healthCheck/createTaskPage.vue',
    //   },
    //   shared: ['vue', 'vue-router', 'vue-tsc', 'pinia', 'axios', 'ant-design-vue'], // 共享依赖
    // }),
  ]
  return vitePluginList
}
