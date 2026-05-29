<script lang="ts" setup>
import { Modal, message } from 'ant-design-vue'
import { getDeviceResult } from '@/api/versionUpgrade/index';
import * as Diff from 'diff';
import { parse, html } from 'diff2html';
import 'diff2html/bundles/css/diff2html.min.css';
import {  preCollect, sufCollect } from '../config.ts'
import { useRoute, useRouter } from "vue-router";
const route = useRoute();
const router = useRouter();
const emits = defineEmits<{
  (e: 'submit-success'): void
}>()

const showOnlyDiffs = ref(false);
const diffViewer = ref<HTMLElement>();
let diff2htmlUi: Diff2Html.Diff2HtmlUI | null = null;

const oldTitle = ref();
const newTitle = ref();
const oldText = ref();
const newText = ref();
const contextLines = ref(10000);
const loading = ref(false);


const { title, visible, openModal, closeModal } = useAdminModal()

/* 弹窗关闭方法 */
function handleClose() {
  closeModal()
}
// 生成差异HTML
const generateDiffHtml = () => {
  const diff = Diff.createTwoFilesPatch(
    oldTitle.value,
    newTitle.value,
    oldText.value,
    newText.value,
    '',
    '',
    { context: contextLines.value }
  );

  const diffJson = parse(diff);
  const diffHtml = html(diffJson, {
    drawFileList: false,
    matching: 'lines',
    outputFormat: 'side-by-side',
    renderNothingWhenEmpty: false // 确保即使没有差异也渲染内容
  });

  if (diffViewer.value) {
    diffViewer.value.innerHTML = diffHtml;

    // 添加短暂延迟确保渲染完成
    setTimeout(renderFilteredDiff, 50);
  }
};

// 修改后的 applyOnlyDiffsFilter 方法
// const applyOnlyDiffsFilter = () => {
//   // 使用 diffLines 获取差异信息
//   const diffLinesResult = Diff.diffLines(
//     oldText.value,
//     newText.value,
//     { ignoreWhitespace: true }
//   );

//   // 根据是否显示仅差异来过滤结果
//   const filteredDiff = showOnlyDiffs.value 
//     ? diffLinesResult.filter(part => part.added || part.removed)
//     : diffLinesResult;

//   // 重新构建文本用于生成diff
//   let leftText = '';
//   let rightText = '';

//   filteredDiff.forEach(part => {
//     if (part.removed) {
//       leftText += part.value;
//     } else if (part.added) {
//       rightText += part.value;
//     } else {
//       leftText += part.value;
//       rightText += part.value;
//     }
//   });

//   // 生成标准的diff格式
//   const diff = Diff.createTwoFilesPatch(
//     oldTitle.value,
//     newTitle.value,
//     leftText,
//     rightText,
//     '',
//     '',
//     { context: contextLines.value }
//   );

//   const diffJson = parse(diff);
//   const diffHtml = html(diffJson, {
//     drawFileList: false,
//     matching: 'lines',
//     outputFormat: 'side-by-side',
//   });

//   if (diffViewer.value) {
//     diffViewer.value.innerHTML = diffHtml;
//   }
// };

const applyOnlyDiffsFilter = () => {
  if (!diffViewer.value || !oldText.value || !newText.value) return;

  // 1. 计算完整的行级差异
  const diffLinesResult = Diff.diffLines(
    oldText.value,
    newText.value,
    { ignoreWhitespace: true }
  );

  // 2. 标记所有差异行的原始位置
  const diffIndices = new Set<number>();
  let currentLine = 0;

  diffLinesResult.forEach(part => {
    const lineCount = part.value?.split('\n').length - 1;

    if (part.added || part.removed) {
      for (let i = 0; i < lineCount; i++) {
        diffIndices.add(currentLine + i);
      }
    }

    currentLine += lineCount;
  });

  // 3. 操作DOM显示/隐藏行
  nextTick(() => {
    const diffTables = diffViewer.value!.querySelectorAll('.d2h-diff-tbody');

    diffTables.forEach(table => {
      const lines = table.querySelectorAll('tr:has(.d2h-code-side-linenumber:not(.d2h-info))');
      let lastVisibleLine = -Infinity;
      let currentLineNumber = 0;

      lines.forEach((line, index) => {
        // 获取行号（从左侧或右侧行号列）
        const lineNumberCell = line.querySelector('.d2h-code-side-linenumber');
        if (lineNumberCell) {
          currentLineNumber = parseInt(lineNumberCell.textContent?.trim() || '0');
        }

        // 判断是否是差异行（通过class或行号）
        const isDiffLine = diffIndices.has(currentLineNumber - 1) ||
          line.classList.contains('d2h-del') ||
          line.classList.contains('d2h-ins') ||
          line.classList.contains('d2h-change');

        // 计算是否在上下文范围内
        const isNearDiff = Math.abs(index - lastVisibleLine) <= contextLines.value;
        if (showOnlyDiffs.value) {
          // 显示条件：差异行或靠近差异行的上下文
          const shouldShow = isDiffLine || isNearDiff;
          line.style.display = shouldShow ? '' : 'none';

          if (shouldShow) {
            lastVisibleLine = index;
          }
        } else {
          // 显示全部行
          line.style.display = '';
        }
      });

      // 始终显示diff头部信息行
      table.querySelectorAll('tr:has(.d2h-info)').forEach(infoRow => {
        infoRow.style.display = '';
      });
    });
  });
};
const renderFilteredDiff = () => {
  if (!oldText.value || !newText.value) return;

  // 1. 计算完整的行级差异
  const diffLinesResult = Diff.diffLines(
    oldText.value,
    newText.value,
    { ignoreWhitespace: true }
  );

  // 2. 构建精确的行号映射
  const lineMap = new Map<number, { left?: number; right?: number }>();
  let leftLine = 1, rightLine = 1;

  diffLinesResult.forEach(part => {
    const lines = part.value.split('\n');
    lines.pop(); // 移除最后一个空行

    if (part.added) {
      // 只有右侧有新增行
      lines.forEach(() => {
        lineMap.set(rightLine, { right: rightLine });
        rightLine++;
      });
    }
    else if (part.removed) {
      // 只有左侧有删除行
      lines.forEach(() => {
        lineMap.set(leftLine, { left: leftLine });
        leftLine++;
      });
    }
    else {
      // 未改变的行，两侧行号都记录
      lines.forEach(() => {
        lineMap.set(leftLine, { left: leftLine, right: rightLine });
        leftLine++;
        rightLine++;
      });
    }
  });

  // 3. 生成标准diff格式
  const unifiedDiff = Diff.createTwoFilesPatch(
    'old',
    'new',
    oldText.value,
    newText.value,
    '',
    '',
    { context: showOnlyDiffs.value ? 0 : contextLines.value }
  );

  // 4. 使用diff2html渲染
  const diffHtml = html(unifiedDiff, {
    drawFileList: false,
    matching: 'lines',
    outputFormat: 'side-by-side',
    renderNothingWhenEmpty: false // 确保即使没有差异也渲染内容
  });

  if (diffViewer.value) {
    diffViewer.value.innerHTML = diffHtml;

    // 5. 修正行号显示
    nextTick(() => {
      const leftLines = diffViewer.value.querySelectorAll('.d2h-code-side-linenumber:not(.d2h-code-side-emptyplaceholder)');
      const rightLines = diffViewer.value.querySelectorAll('.d2h-code-side-linenumber ~ .d2h-code-side-linenumber:not(.d2h-code-side-emptyplaceholder)');

      leftLines.forEach((line) => {
        const lineNumber = parseInt(line.textContent?.trim() || '0');
        const mapping = lineMap.get(lineNumber);
        if (mapping?.left) {
          line.textContent = mapping.left.toString();
        }
      });

      rightLines.forEach((line) => {
        const lineNumber = parseInt(line.textContent?.trim() || '0');
        const mapping = Array.from(lineMap.values()).find(m => m.right === lineNumber);
        if (mapping?.right) {
          line.textContent = mapping.right.toString();
        }
      });
    });
  }
};

async function initData(leftData, rightData) {
  loading.value = true;
  try {
    const [leftRes, rightRes] = await Promise.all([
      getDeviceResult(leftData.deviceId, leftData.stageNameEn, route.params.taskId),
      getDeviceResult(rightData.deviceId, rightData.stageNameEn, route.params.taskId)
    ]);
    oldText.value = leftRes?.data?.cmdResults || '';
    newText.value = rightRes?.data?.cmdResults || '';

    await nextTick();
    generateDiffHtml();

    // 添加延迟确保完全渲染
    setTimeout(() => {
      if (diffViewer.value) {
        diffViewer.value.style.opacity = '1';
        // 强制重新计算布局
        window.dispatchEvent(new Event('resize'));
      }
    }, 300);
  } finally {
    loading.value = false;
  }
}
const renderCompare = () => {
  renderFilteredDiff();
}

const compareData = ref({});
defineExpose({
  open(record?: object) {
    openModal();
    title.value = '命令对比';
    initData({deviceId: record.id, stageNameEn: preCollect}, {deviceId: record.id, stageNameEn: sufCollect})
    // oldTitle.value = record[0].deviceName + '(' + record[0].ip + ')';
    // newTitle.value = rightData[0].deviceName + '(' + rightData[0].ip + ')'
    // oldTitle.value = 123
    // newTitle.value = 456
  },
})
</script>

<template>
  <a-modal :closable="true" wrapClassName="config-compare-diff-content" :title="title" :visible="visible"
    :mask-closable="false" :width="1200" :body-style="{ padding: '20px' }" destroy-on-close centered :footer="null"
    @cancel="handleClose">
    <div class="diff-viewer-container">
      <div class="diff-toolbar">
        <a-switch v-model:checked="showOnlyDiffs" @change="renderCompare" checked-children="仅差异"
          un-checked-children="全部" />
      </div>

      <div id="diff-viewer" ref="diffViewer"></div>
    </div>
  </a-modal>
</template>

<style lang="less" scoped>
.diff-viewer-container {
  display: flex;
  flex-direction: column;
  // height: 600px;
  // overflow-x: auto;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  height: calc(100vh - 150px);
  min-height: 500px;
}

.diff-toolbar {
  padding: 8px 16px;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  gap: 16px;
  align-items: center;
}

#diff-viewer {
  flex: 1;
  overflow: auto;
  width: 100%;
}


/* 覆盖diff2html默认样式 */
:deep(.d2h-file-header) {
  display: none;
}

:deep(.d2h-code-side-line) {
  user-select: none;
}

:deep(.d2h-code-line del) {
  background-color: #ffdbdb;
}

:deep(.d2h-code-line ins) {
  background-color: #dbffdb;
}

:deep(tr[style*="display: none"]) {
  display: none !important;
}

:deep(.d2h-code-line) {
  white-space: pre-wrap !important;
  /* 允许换行 */
  word-break: break-all !important;
}
</style>
<style lang="less">
.config-compare-diff-content .ant-modal-header {
  padding: 7px 24px;
}

.config-compare-diff-content .ant-modal-close {
  top: 9px;
}

.d2h-diff-table {
  position: relative;
}

/* 上下文行的渐变效果 */
tr[style=""] {
  opacity: 1;
  transition: opacity 0.3s;
}

tr[style*="none"] {
  display: none !important;
}
</style>
