// useDialog.ts
import { createApp, createVNode, defineComponent, h, onUnmounted, ref } from 'vue'

import { Modal } from 'ant-design-vue'

import type { App, Component, ComputedOptions, MethodOptions } from 'vue'
// 引入dialog的类型
import type { ModalProps } from 'ant-design-vue'

export interface OverlayType {
  component: Component<any, any, any, ComputedOptions, MethodOptions>
  options?: Partial<ModalProps>
  params?: any
}

export class Overlay {
  // overlay的vue实例
  private OverlayInstance!: App

  //  ui库的组件一般都带有动画效果，所以需要维护一个布尔值，来做展示隐藏
  public show = ref<boolean>(false)

  //  组件库的options
  private options: Partial<ModalProps> = {}

  // 在open中传递给子组件的参数
  private params: any = {}

  // 挂载的dom
  public overlayElement!: Element | null

  // 子组件
  private childrenComponent!: Component<any, any, any, ComputedOptions, MethodOptions>

  // close触发的resolve，先由open创建赋予
  private _resolve: (value?: unknown) => void = () => {}

  private _reject: (reason?: any) => void = () => {}

  constructor() {
    this.overlayElement = document.createElement('div')
    document.body.appendChild(this.overlayElement)
    onUnmounted(() => {
      // 离开页面时卸载overlay vue实例
      this.OverlayInstance?.unmount()
      if (this.overlayElement?.parentNode) {
        this.overlayElement.parentNode.removeChild(this.overlayElement)
      }
      this.overlayElement = null
    })
  }

  private createdOverlay() {
    const vm = defineComponent(() => {
      return () =>
        h(
          Modal,
          {
            // 默认在弹窗关闭时销毁子组件
            // destroyOnClose: true,
            ...this.options,
            visible: this.show.value,
            onCancel: this.close.bind(this),
          },
          {
            default: () =>
              createVNode(this.childrenComponent, {
                close: this.close.bind(this),
                params: this.params,
              }),
          },
        )
    })
    if (this.overlayElement) {
      this.OverlayInstance = createApp(vm)
      this.OverlayInstance.mount(this.overlayElement)
    }
  }

  // 打开弹窗的方法 返回promise
  public open(overlay: OverlayType) {
    const { component, params, options } = overlay
    this.childrenComponent = component
    this.params = params
    if (options) {
      this.options = options
    }
    return new Promise((resolve, reject) => {
      this._resolve = resolve
      this._reject = reject
      // 判断是否有overlay 实例
      if (!this.OverlayInstance) {
        this.createdOverlay()
      }
      // console.log('-----', this.show.value);
      this.show.value = true
    })
  }

  // 弹窗的关闭方法,可以传参触发open的promise下一步
  public close(msg?: any) {
    if (!this.overlayElement)
      return
    setTimeout(() => (this.show.value = false), 50)
    if (msg) {
      this._resolve(msg)
    }
    else {
      this._resolve()
    }
  }
}

// 创建一个hooks 好在setup中使用
export function useDialog() {
  const overlay = new Overlay()
  return {
    open: overlay.open.bind(overlay),
    close: overlay.close.bind(overlay),
  }
}
