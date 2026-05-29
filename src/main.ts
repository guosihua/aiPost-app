import type { App } from 'vue'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import router from '~/router'
import Root from './App.vue'
import { createFromIconfontCN } from '@ant-design/icons-vue'
import 'virtual:svg-icons-register'
import {
  setupAccessDirective,
  setupLoadingDirective,
} from './directive'
import { setupI18n } from './locales'
import '~/router/router-guard'
import 'ant-design-vue/dist/reset.css'
import '~/assets/styles/reset.css'
import 'uno.css'
import SvgIcon from '~/components/SvgIcon/index.vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
// 手动引入 ECharts 各模块来减小打包体积
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, GaugeChart, LineChart, PieChart, RadarChart, ScatterChart, TreemapChart } from 'echarts/charts'
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  PolarComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'

import { Select } from 'ant-design-vue'
// 覆盖 Select 的默认 getPopupContainer  解决select的下拉框跟随页面滚动的问题
Select.props.getPopupContainer.default = triggerNode => triggerNode.parentNode
// 参考：https://www.iconfont.cn/manage/index?spm=a313x.icontype_auditing.i1.db775f1f3.7d303a81yZ09Qv&manage_type=myprojects&projectId=4750857
const IconFont = createFromIconfontCN({
  scriptUrl: '/iconfont.js', // 在 iconfont.cn 上生成
})
const pinia = createPinia()
async function start() {
  use([
    CanvasRenderer,
    BarChart,
    PieChart,
    GaugeChart,
    LineChart,
    ScatterChart,
    RadarChart,
    TitleComponent,
    GridComponent,
    TooltipComponent,
    LegendComponent,
    DataZoomComponent,
    PolarComponent,
    TreemapChart,
  ])
  const app: App = createApp(Root)
    app.component('SvgIcon', SvgIcon)
    app.component('IconFont', IconFont)
  app.use(pinia)
  await setupI18n(app)
  setupDirective(app)
  app.use(router)
  app.component('VChart', VChart)
  app.mount('#app')
  app.config.performance = true
}

function setupDirective(app: App) {
  // 注册loading自定义指令
  setupLoadingDirective(app)
  setupAccessDirective(app)
}
start()
