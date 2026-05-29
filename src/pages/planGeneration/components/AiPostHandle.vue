<script setup lang="ts">
import { reactive, watch } from "vue";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";

import ZIPPng from "../img/ZIP.png"
import PDFPng from "../img/PDF.png"
import EXCELPng from "../img/EXCEL.png"
import DOCXPng from "../img/DOCX.png"

const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

const data = reactive({
  process: 0,
  showDocuments: false, // 控制相关文档显示
  showVersionQuery: false, // 控制版本查询智能库显示
  showFileGeneration: false, // 控制文件文档生成系统显示
});

// 重置组件函数
const resetComponent = () => {
  // 重置所有响应式数据到初始状态
  data.process = 0;
  data.showDocuments = false;
  data.showVersionQuery = false;
  data.showFileGeneration = false;
  searchDocumentData.value = []
  versionDocumentData.value = []
  resultDocumentData.value = []
};

watch(
  () => messageStore.process,
  (newFlag: number) => {
    // 处理重置逻辑
    if (newFlag === 0) {
      console.log('重置了');
      
      resetComponent();
      return;
    }
    data.process = newFlag;
  }
);

function getFileIconClass(type: string) {
  switch (type) {
    case "pdf":
      return PDFPng;
    case "excel":
      return EXCELPng;
    case "xlsx":
      return EXCELPng;
    case "docx":
      return DOCXPng;
    case "zip":
      return ZIPPng;
  }
}

// 响应式变量声明
const searchDocumentData = ref([]) as any;
const versionDocumentData = ref([]) as any;
const resultDocumentData = ref([]) as any;

// 批量处理数据更新的通用函数
const handleDataUpdate = (newVal: any, dataRef: Ref<any>, flagKey: keyof typeof data) => {
  if (newVal) {
    const messageData = newVal.message || [];
    dataRef.value = messageData;
    // 根据是否有数据来决定是否显示
    const hasData = Array.isArray(messageData) ? messageData.length > 0 : !!messageData;
    data[flagKey] = hasData;
    
    // 特殊逻辑：如果文件生成系统显示了，确保文档和版本查询也显示（如果有数据的话）
    if (data.showFileGeneration) {
      data.showDocuments = searchDocumentData.value.length > 0;
      data.showVersionQuery = versionDocumentData.value.length > 0;
    }
  } else {
    // 如果没有数据，则隐藏
    data[flagKey] = false;
  }
};

// 简化的 watchers
watch(() => aiDataStore.latestSearchDocumentData, 
      (newVal) => handleDataUpdate(newVal, searchDocumentData, 'showDocuments'));

watch(() => aiDataStore.latestVersionDocumentData, 
      (newVal) => handleDataUpdate(newVal, versionDocumentData, 'showVersionQuery'));

watch(() => aiDataStore.latestResultDocumentData, 
      (newVal) => handleDataUpdate(newVal, resultDocumentData, 'showFileGeneration'));

watch(
  () => aiDataStore.selectCurrentStep,
  () => {
    data.showDocuments = false;
    data.showVersionQuery = false;
    data.showFileGeneration = false;
    const currentMsg = aiDataStore.getCurrentData(["searchDocument", "versionDocument", "resultDocument"]);
    currentMsg.forEach((item) => {
      if (item && item.answerType) {
        data.process = item.currentStep;
         switch(item.answerType) {
          case "searchDocument":
            handleDataUpdate(item, searchDocumentData, 'showDocuments');
          break;  
          case "versionDocument":
            handleDataUpdate(item, versionDocumentData, 'showVersionQuery');
          break;
          case "resultDocument":
            handleDataUpdate(item, resultDocumentData, 'showFileGeneration');
          break;
         }
      }
    });
  }
);

const handleLinkClick = (event: Event) => {
  const target = event.target as HTMLElement;
  if (target.tagName === "A") {
    event.preventDefault();
    const href = target.getAttribute("href");
    if (href) {
      window.open(href, "_blank");
    }
  }
};

const handleDownloadClick = (event: Event) => {
  const target = event.target as HTMLElement;
  let linkElement: HTMLAnchorElement | null = null;

  // 找到实际的链接元素
  if (target.tagName === "A") {
    linkElement = target as HTMLAnchorElement;
  } else {
    // 查找子元素中的链接
    const anchors = target.querySelectorAll("a");
    if (anchors.length > 0) {
      linkElement = anchors[0] as HTMLAnchorElement;
    }
  }

  if (linkElement) {
    event.preventDefault();
    const href = linkElement.getAttribute("href");

    if (href) {
      try {
        // 创建一个隐藏的iframe来处理下载
        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        document.body.appendChild(iframe);

        // 在iframe中创建下载链接并触发点击
        const iframeDoc =
          iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          iframeDoc.body.innerHTML = `<a href="${href}" download target="_blank"></a>`;
          const a = iframeDoc.body.firstChild as HTMLAnchorElement;
          a.click();
        }

        // 延迟移除iframe
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      } catch (error) {
        console.error("下载失败，使用基本方法:", error);
        try {
          // 备用方案：创建临时链接元素
          const a = document.createElement("a");
          a.href = href;
          a.download = ""; // 尝试强制下载
          a.target = "_blank";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        } catch (fallbackError) {
          console.error("备用方案也失败:", fallbackError);
          // 最后回退到window.open
          window.open(href, "_blank");
        }
      }
    }
  }
};
const getDocumentTypeStyle = (type: string) => {
  if (type.includes("配置")) {
    return {
      backgroundColor: "rgba(220, 93, 93, 0.21)",
      color: "#DC5D5D",
    };
  } else if (type.includes("安装")) {
    return {
      backgroundColor: "rgba(50, 216, 130, 0.2)",
      color: "#32D882",
    };
  } else {
    return {
      backgroundColor: "rgba(22, 119, 255, 0.21)",
      color: "#1677FF",
    };
  }
};
</script>
<template>
  <div class="ai-post-handle" v-show="data.process > 0">
    <div class="handle_box"  v-if="data.showDocuments">
      <div class="header-image" style="position: relative">
        <img src="../img/xgwd.png" alt="相关文档" />
        <!-- <span style="color: #1677ff; position: absolute; right: 20px"
          >更多</span
        > -->
      </div>
      <!-- 文档列表 -->
      <div class="document-list">
        <div
          v-for="doc in searchDocumentData"
          :key="doc.id"
          class="document-item"
        >
          <div class="document-icon">
            <span class="icon-text" :style="getDocumentTypeStyle(doc.type)">
              {{ doc.type }}
            </span>
          </div>
          <div class="document-content">
            <div
              class="document-title"
              v-html="doc.name"
              @click="handleLinkClick"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 版本查询智能库 -->
    <div class="version_box" v-if="data.showVersionQuery">
      <div class="header-image">
        <img src="../img/bbcx.png" alt="版本查询智能库" />
      </div>
      <div class="visition">您的设备推荐版本下载链接如下:</div>
      <div class="version-content">
        <div class="version-header">
          <span>设备型号</span>
          <span>程序版本</span>
          <span>下载链接</span>
        </div>
        <div class="version-list">
          <div
            v-for="device in versionDocumentData"
            :key="device.id"
            class="version-item"
          >
            <span class="device-model">{{ device.series }}</span>
            <span class="device-version">{{ device.version }}</span>
            <span
              class="download-link"
              v-html="device.download"
              @click="handleDownloadClick"
            ></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 文件文档生成系统 -->
    <div class="file_box" v-show="data.showFileGeneration">
      <div class="header-image">
        <img src="../img/jfwd.png" alt="文件文档生成系统" />
      </div>
      <div class="file-list">
        <div
          v-for="file in resultDocumentData"
          :key="file.id"
          class="file-item"
        >
          <div class="file-icon">
            <img :src="getFileIconClass(file.type)" alt="">
          </div>
          <div class="file-content">
            <div class="file-name">{{ file.name }}</div>
          </div>
          <div class="file-download">
            <span class="download-text" v-html="file.download" @click="handleDownloadClick"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.visition {
  color: #fff;
  font-size: 12px;
  padding-left: 10px;
  padding-top: 10px;
}
.ai-post-handle {
  width: 340px;
  height: 100%;
  // background: linear-gradient(180deg, rgba(27, 167, 242, 0.2039) 0%, rgba(27, 160, 242, 0.0001) 100%);
  // border-radius: 8px;
  overflow: hidden;
  & > .handle_box {
    width: 100%;
    height: 280px !important;
  }
  .header-image {
    width: 100%;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .document-list {
    :deep(.document-title a) {
      color: #ffffff !important;
    }
    padding: 15px;
    height: 230px;
    overflow-y: auto;

    .document-item {
      display: flex;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 4px;
      }

      &:last-child {
        border-bottom: none;
      }

      .document-icon {
        // width: 24px;
        // height: 24px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 12px;
        flex-shrink: 0;
        padding: 2px;

        .icon-text {
          color: #ffffff;
          font-size: 12px;
          font-weight: bold;
          padding: 2px 5px;
        }
      }

      .document-content {
        flex: 1;
        min-width: 0;

        .document-title {
          color: #ffffff;
          font-size: 13px;
          line-height: 1.4;
          margin-bottom: 2px;
          word-break: break-all;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .document-type {
          color: rgba(255, 255, 255, 0.6);
          font-size: 11px;
        }
      }
    }
  }
  .handle_box,
  .version_box,
  .file_box {
    margin-top: 20px;
    height: 305px;
    border: 0.5px solid rgba(27, 145, 242, 0.85);
    background: linear-gradient(
      180deg,
      rgba(27, 167, 242, 0.2039) 0%,
      rgba(27, 160, 242, 0.0001) 100%
    );
  }

  .version_box {
    .version-content {
      padding: 15px;

      .version-header {
        display: flex;
        justify-content: space-between;
        color: rgba(255, 255, 255, 0.8);
        font-size: 12px;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);

        span {
          flex: 1;
          text-align: center;

          &:first-child {
            text-align: left;
          }

          &:last-child {
            text-align: right;
          }
        }
      }

      .version-list {
        .version-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);

          &:last-child {
            border-bottom: none;
          }

          .device-model {
            flex: 1;
            color: #ffffff;
            font-size: 13px;
          }

          .device-version {
            flex: 1;
            color: rgba(255, 255, 255, 0.8);
            font-size: 12px;
            text-align: center;
          }

          .download-link {
            flex: 1;
            color: #1677ff;
            font-size: 12px;
            text-align: right;
            cursor: pointer;

            &:hover {
              color: #40a9ff;
            }
          }
        }
      }
    }
  }

  .file_box {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin-bottom: 20px;
    .file-list {
      padding: 15px;
      flex: 1;
      overflow-y: auto;

      .file-item {
        display: flex;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }

        &:last-child {
          border-bottom: none;
        }

        .file-icon {
          width: 24px;
          height: 24px;
          margin-right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          img {
            width: 100%;
            height: 100%;
          }

          .file-type-icon {
            width: 20px;
            height: 20px;
            border-radius: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: bold;
            color: #ffffff;

            &.pdf-icon {
              background: #ff4d4f;

              &::before {
                content: "PDF";
              }
            }

            &.excel-icon {
              background: #52c41a;

              &::before {
                content: "XLS";
              }
            }

            &.zip-icon {
              background: #faad14;

              &::before {
                content: "ZIP";
              }
            }
          }
        }

        .file-content {
          flex: 1;
          min-width: 0;

          .file-name {
            color: #ffffff;
            font-size: 13px;
            line-height: 1.4;
            word-break: break-all;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        .file-download {
          .download-text {
            color: #1677ff;
            font-size: 12px;
            cursor: pointer;

            &:hover {
              color: #40a9ff;
            }
          }
        }
      }
    }
  }
  // /* 自定义滚动条 */
  // .document-list::-webkit-scrollbar {
  //   width: 4px;
  // }

  // .document-list::-webkit-scrollbar-track {
  //   background: rgba(255, 255, 255, 0.1);
  //   border-radius: 2px;
  // }

  // .document-list::-webkit-scrollbar-thumb {
  //   background: rgba(255, 255, 255, 0.3);
  //   border-radius: 2px;

  //   &:hover {
  //     background: rgba(255, 255, 255, 0.5);
  //   }
  // }
}
</style>
