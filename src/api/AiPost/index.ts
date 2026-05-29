

// 下发任务接口
export function sendTask(parameter:any) {
  return usePost('/dm/cancas/sendTask', parameter)
}

// AI获取设备信息
export function aiGetDeviceInfo(parameter:any) {
  return usePost('/terminal/ai/deviceInfo',parameter)
}

// 开局上传文件
export function uploadCanvas(parameter:any) {
  const formData = new FormData();
  formData.append("sessionId", parameter.sessionId);
  formData.append("client", parameter.client);
  formData.append("file", parameter.file);
  return usePost(`/chatbot/upload/canvas`, formData,{
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
