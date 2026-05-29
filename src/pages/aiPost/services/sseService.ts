// services/sseService.ts
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { useAiDataStore, type AIResponseData } from '@/stores/messageStore'
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
class SSEService {
  private controller: AbortController | null = null
  private isConnected = false
  private contextId = generateUUID()
  private sessionId: string = ''
  private heartbeatTimer: NodeJS.Timeout | null = null
  private connectionPromise: Promise<void> | null = null
  private visibilityChangeListener: (() => void) | null = null

  // 回调函数
  private onMessageCallback: ((data: any) => void) | null = null
  private onConnectionChangeCallback: ((connected: boolean) => void) | null = null
  private onErrorCallback: ((error: any) => void) | null = null

  // 设置回调函数
  public setOnMessageCallback(callback: (data: any) => void) {
    this.onMessageCallback = callback
  }

  public setOnConnectionChangeCallback(callback: (connected: boolean) => void) {
    this.onConnectionChangeCallback = callback
  }

  public setOnErrorCallback(callback: (error: any) => void) {
    this.onErrorCallback = callback
  }

  // 生成会话ID
  public generateSessionId(): string {
    // 如果已有sessionId，保持使用它
    if (this.sessionId) {
      return this.sessionId
    }
    this.sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    return this.sessionId
  }

  // 初始化 SSE 连接
  public async initConnection(question: string,fileName:any): Promise<void> {
    // 检查页面是否可见，不可见时暂缓连接
    
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      console.log('页面不可见，暂缓SSE连接')
      // 监听页面可见性变化，在页面可见时重新尝试连接
      this.setupVisibilityChangeListener()
      return
    }

    // 如果已经有正在进行的连接尝试，返回该Promise
    if (this.connectionPromise) {
      console.log('已有连接尝试进行中，等待完成...')
      return this.connectionPromise
    }

    // 如果已有连接且仍然有效，不需要重新建立
    if (this.isConnected) {
      console.log('SSE 连接已存在且活跃')
      // 如果有新问题，直接发送而不重新建立连接
      if (question) {
        await this.sendMessage(question,fileName)
      }
      return
    }

    console.log('开始建立SSE连接...')

    // 创建新的连接Promise
    this.connectionPromise = this._establishConnection(question,fileName)
    
    try {
      await this.connectionPromise
    } finally {
      // 清理Promise引用
      this.connectionPromise = null
    }
  }

  // 设置页面可见性变化监听器
  private setupVisibilityChangeListener() {
    if (this.visibilityChangeListener) {
      return; // 避免重复设置监听器
    }

    this.visibilityChangeListener = () => {
      if (document.visibilityState === 'visible') {
        console.log('页面变为可见，检查并恢复SSE连接')
        // 页面可见时尝试恢复连接
        this.initConnection().then(() => {
          console.log('页面恢复后SSE连接已恢复')
        }).catch((error) => {
          console.error('页面恢复后SSE连接恢复失败:', error)
        })
      }
    };

    document.addEventListener('visibilitychange', this.visibilityChangeListener);
  }

  // 移除页面可见性变化监听器
  private removeVisibilityChangeListener() {
    if (this.visibilityChangeListener) {
      document.removeEventListener('visibilitychange', this.visibilityChangeListener);
      this.visibilityChangeListener = null;
    }
  }

  // 实际建立连接的私有方法
  private async _establishConnection(question: string,fileName: any): Promise<void> {
    try {
      // 如果没有 sessionId，则生成新的
      if (!this.sessionId) {
        this.sessionId = this.generateSessionId()
      }

      // 创建控制器
      this.controller = new AbortController()
      this.isConnected = true
      this.reconnectAttempts = 0

      // 启动心跳检测
      this.startHeartbeat()

      // 通知连接状态变化
      if (this.onConnectionChangeCallback) {
        this.onConnectionChangeCallback(true)
      }

      console.log('准备建立SSE连接...', {
        sessionId: this.sessionId,
        userId: 76710,
        question,
        fileId:fileName
      })

      await fetchEventSource('/api/dm/cancas/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          userId: 76710,
          question,
          fileId:fileName,
          contextId: this.contextId
        }),
        signal: this.controller.signal,
        openWhenHidden: true,
        async onopen(response) {
          console.log('SSE 连接已建立', response.status, response.headers.get('content-type'))
          if (response.ok && response.headers.get('content-type')?.includes('text/event-stream')) {
            console.log('SSE 连接成功建立')
            return
          } else {
            throw new Error(`Unexpected response: ${response.status}`)
          }
        },
        onmessage: (event) => {
          this.handleMessage(event)
        },
        onclose: () => {
          console.log('SSE 连接关闭')
          this.handleConnectionClose()
        },
        onerror: (err) => {
          console.error('SSE 连接错误:', err)
          this.handleConnectionError(err)
          throw err
        }
      })
    } catch (error) {
      console.error('建立 SSE 连接失败:', error)
      this.isConnected = false
      
      // 停止心跳检测
      this.stopHeartbeat()
      
      // 通知连接状态变化
      if (this.onConnectionChangeCallback) {
        this.onConnectionChangeCallback(false)
      }
      
      // 通知错误
      if (this.onErrorCallback) {
        this.onErrorCallback(error)
      }
      
      throw error
    }
  }
  private async establishConnection2(val: any): Promise<void> {
    try {
      // 如果没有 sessionId，则生成新的
      if (!this.sessionId) {
        this.sessionId = this.generateSessionId()
      }

      // 创建控制器
      this.controller = new AbortController()
      this.isConnected = true

      let params = {
        sessionId: this.sessionId,
        ...val
      }

      await fetchEventSource('/api/dm/cancas/generateScript', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(params),
        signal: this.controller.signal,
        openWhenHidden: true,
        async onopen(response) {
          console.log('SSE 连接已建立', response.status, response.headers.get('content-type'))
          if (response.ok && response.headers.get('content-type')?.includes('text/event-stream')) {
            console.log('SSE 连接成功建立')
            return
          } else {
            throw new Error(`Unexpected response: ${response.status}`)
          }
        },
        onmessage: (event) => {
          this.handleMessage1(event)
        },
        onclose: () => {
          console.log('SSE 连接关闭 - generateScript 接口')
          this.handleConnectionClose()
        },
        onerror: (err) => {
          console.error('SSE 连接错误 (generateScript 接口):', err)
          this.handleConnectionErrorNoReconnect(err)
          // 不抛出错误，避免重连
        }
      })
    } catch (error) {
      console.error('建立 SSE 连接失败:', error)
    }
  }

  private handleConnectionErrorNoReconnect(err: any) {
    console.error('SSE 连接错误 (无重连):', err)
    this.isConnected = false
    
    // 停止心跳检测
    this.stopHeartbeat()
    
    // 通知连接状态变化
    if (this.onConnectionChangeCallback) {
      this.onConnectionChangeCallback(false)
    }
    
    // 通知错误
    if (this.onErrorCallback) {
      this.onErrorCallback(err)
    }
  }

  // 启动心跳检测
  private startHeartbeat() {
    this.stopHeartbeat() // 先清除已有的定时器
    
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        console.log('SSE心跳检测 - 连接正常')
      }
    }, 30000) // 每30秒发送一次心跳
  }

  // 停止心跳检测
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // 处理接收到的消息
  private handleMessage(event: any) {
    // 处理接收到的消息
    if (event.data) {
      try {
        // 解析返回的数据
        const data: AIResponseData = JSON.parse(event.data)
        
        // 将数据存储到专门的 store 中
        const aiDataStore = useAiDataStore()
        aiDataStore.addData(data)
        console.log(aiDataStore,aiDataStore.allData.length, aiDataStore.allData[aiDataStore.allData.length-1])
        if(aiDataStore.allData.length && aiDataStore.allData[aiDataStore.allData.length-1].contextEnd === 'true') {
          this.contextId = generateUUID()
          console.log('contextId', this.contextId)
        }
        
        // 通知消息回调
        if (this.onMessageCallback) {
          this.onMessageCallback({ type: 'data', data })
        }
      } catch (e) {
        console.error('解析消息失败:', e)
        // 通知消息回调（原始数据）
        if (this.onMessageCallback) {
          this.onMessageCallback({ type: 'raw', data: event.data })
        }
      }
    }
  }
  private handleMessage1(event: any) {
    // 处理接收到的消息
    if (event.data) {
      try {
        // 解析返回的数据
        const data: AIResponseData = JSON.parse(event.data)
        // 将数据存储到专门的 store 中
        const aiDataStore = useAiDataStore()
        aiDataStore.addNewData(data)
      } catch (e) {
        console.error('解析消息失败:', e)
        // 通知消息回调（原始数据）
        if (this.onMessageCallback) {
          this.onMessageCallback({ type: 'raw', data: event.data })
        }
      }
    }
  }

  // 处理连接关闭
  private handleConnectionClose() {
    console.log('SSE 连接已关闭')
    this.isConnected = false
    
    // 停止心跳检测
    this.stopHeartbeat()
    
    // 移除页面可见性监听器
    this.removeVisibilityChangeListener()
    
    // 通知连接状态变化
    if (this.onConnectionChangeCallback) {
      this.onConnectionChangeCallback(false)
    }
  }

  // 处理连接错误
  private handleConnectionError(err: any) {
    console.error('SSE 连接错误:', err)
    this.isConnected = false
    
    // 停止心跳检测
    this.stopHeartbeat()
    
    // 通知连接状态变化
    if (this.onConnectionChangeCallback) {
      this.onConnectionChangeCallback(false)
    }
    
    // 通知错误
    if (this.onErrorCallback) {
      this.onErrorCallback(err)
    }
  }

  // 发送消息
  public async sendMessage(question: string,fileName:any): Promise<void> {
    try {
      // 如果没有连接，先建立连接
      if (!this.isConnected) {
        console.log('当前无连接，先建立连接...')
        await this.initConnection(question,fileName)
        return
      }

      console.log('通过现有连接发送消息:', question.substring(0, 50) + '...')
      
      const response = await fetch('/api/dm/cancas/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          userId: 76710,
          question: question,
          fileId:fileName
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      console.log('消息发送成功')
    } catch (error) {
      console.error('发送消息失败:', error)
      
      // 通知错误
      if (this.onErrorCallback) {
        this.onErrorCallback(error)
      }
      
      throw error
    }
  }

  // 关闭连接
  public closeConnection() {
    console.log('关闭SSE连接')
    if (this.controller) {
      this.controller.abort()
      this.controller = null
    }
    this.isConnected = false
    this.reconnectAttempts = 0
    this.connectionPromise = null // 清理连接Promise
    
    // 停止心跳检测
    this.stopHeartbeat()
    
    // 移除页面可见性监听器
    this.removeVisibilityChangeListener()
    
    // 通知连接状态变化
    if (this.onConnectionChangeCallback) {
      this.onConnectionChangeCallback(false)
    }
  }

  // 获取连接状态
  public getConnectionStatus(): boolean {
    return this.isConnected
  }

  // 获取会话ID
  public getSessionId(): string {
    return this.sessionId
  }

  // 设置会话ID
  public setSessionId(sessionId: string): void {
    this.sessionId = sessionId
  }
  public resetContextId(sessionId: string): void {
    this.contextId = generateUUID()
  }
}

// 创建单例实例
export const sseService = new SSEService()