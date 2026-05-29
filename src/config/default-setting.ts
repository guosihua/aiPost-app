import type { LayoutSetting } from '~@/stores/app'

export default {
  title: 'iService',
  theme: 'light',
  logo: '/logo.png',
  collapsed: false,
  drawerVisible: false,
  colorPrimary: '#2487FF',
  layout: 'top',
  contentWidth: 'Fluid',
  fixedHeader: true,
  fixedSider: true,
  splitMenus: false,
  header: true,
  menu: true,
  watermark: false,
  menuHeader: true,
  footer: false,
  colorWeak: false,
  colorGray: false,
  multiTab: false,
  multiTabFixed: false,
  keepAlive: false,
  accordionMode: false,
  leftCollapsed: true,
  compactAlgorithm: false,
  headerHeight: 70,
  copyright: `H3C ${new Date().getFullYear()}`,
  animationName: 'fadein',
} as LayoutSetting

export const animationNameList = [
  {
    label: 'None',
    value: 'none',
  },
  {
    label: 'Fadein Up',
    value: 'slide-fadein-up',
  },
  {
    label: 'Fadein Right',
    value: 'slide-fadein-right',
  },
  {
    label: 'Zoom Fadein',
    value: 'zoom-fadein',
  },
  {
    label: 'Fadein',
    value: 'fadein',
  },
]
export type AnimationNameValueType = 'none' | 'slide-fadein-up' | 'slide-fadein-right' | 'zoom-fadein' | 'fadein'
