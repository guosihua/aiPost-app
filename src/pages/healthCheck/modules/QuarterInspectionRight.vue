<script setup lang="ts">
import { FileTextOutlined, FolderOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { downloadTask, viewCollectResult } from '@/api/inspection/collection'

const props = defineProps({
  leftRecord: { type: Object, default: () => {} },
})

const emits = defineEmits<{ (e: 'handleDelete'): void, (e: 'handleSearch'): void }>()

const router = useRouter()

const { t } = useI18n()

const message = useMessage()
const loading = ref<boolean>(false)
const open = ref<boolean>(false)
const textDetail = ref('')
const title = computed(() => {
  const { deviceName, deviceType } = props.leftRecord
  return deviceName && deviceType ? `${deviceName}:${deviceType}` : deviceName || deviceType
})

const columns = ref([
  {
    dataIndex: 'name',
  },
  {
    dataIndex: 'time',
    customCell: () => ({ style: { minWidth: '160px' } }),
  },
  {
    dataIndex: 'size',
    customCell: () => ({ style: { minWidth: '60px' } }),
  },
  {
    dataIndex: 'action',
    width: 80,
    fixed: 'right',
  },
])
const tableData = ref([])

async function download(path) {
  if (path) {
    const res = await downloadTask(path)
    downloadFile(res)
  }
  else {
    message.error(t('inspection.collection.no-data'))
  }
}

function downloadFile(res) {
  const disposition = res.headers['content-disposition']
  const fileName = decodeURI(disposition.substring(disposition.indexOf('filename=') + 9, disposition.length))
  const blob = new Blob([res.data], {
    type: res.data.type,
  })
  if (window.navigator.msSaveBlob) {
    window.navigator.msSaveBlob(blob, fileName)
  }
  else {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.style.display = 'none'
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}
async function openDetail(record) {
  const { path } = record
  const errorMessage = t('inspection.collection.no-data')

  if (!path) {
    return message.error(errorMessage)
  }

  // try {
  //   const res = await viewFile(path)
  //   const result = res.data || ''

  //   if (result) {
  //     open.value = true
  //     textDetail.value = result
  //   } else {
  //     message.error(errorMessage)
  //   }
  // } catch (error) {
  //   message.error(errorMessage)
  // }
  const routeData = router.resolve({
    name: 'FileContent',
    query: { path },
  })
  window.open(routeData.href, '_blank')
}
const fileArr = ref([])
function getFile(path) {
  getCollectResult({ collectFilePath: path })
}
function getCollectResult(row) {
  const { collectFilePath, type, path } = row
  if (type === 'file')
    return
  loading.value = true
  // collectFilePath是左侧第一次点击的时候，即没有type
  const filePath = type ? path : collectFilePath
  const folderArr = filePath.split('/').filter(Boolean)
  const pathExistIndex = fileArr.value.findIndex(s => filePath === s.path)
  if (pathExistIndex === -1) {
    fileArr.value.push({ name: folderArr[folderArr.length - 1], path: filePath })
  }
  else {
    fileArr.value.splice(pathExistIndex + 1)
  }
  const encodedPath = encodeURIComponent(filePath || '')
  viewCollectResult(encodedPath)
    .then((res) => {
      tableData.value = res?.data || []
    })
    .catch(() => {
      tableData.value = []
    })
    .finally(() => {
      loading.value = false
    })
}

onMounted(() => {
  if (props.leftRecord?.collectFilePath)
    getCollectResult(props.leftRecord)
})
</script>

<script lang="ts">
export default {
  name: 'QuarterInspectionRight',
}
</script>

<template>
  <a-card class="right-inspect" size="small">
    <template #title>
      <a-breadcrumb>
        <a-breadcrumb-item>{{ title }}</a-breadcrumb-item>
        <a-breadcrumb-item v-for="(item, index) in fileArr" :key="index">
          <a v-if="item.name" @click="getFile(item.path)">{{ item.name }}</a>
        </a-breadcrumb-item>
      </a-breadcrumb>
    </template>
    <a-table row-key="id" :columns="columns" :data-source="tableData" :show-header="false" :scroll="{ x: 'max-content' }" size="small" :loading="loading" class="ant-table-striped" bordered :pagination="false" @expanded-rows-change="getRowChange">
      <template #bodyCell="{ column, text, record }">
        <template v-if="column.dataIndex === 'name'">
          <div @click="getCollectResult(record)">
            <a v-if="record.type === 'folder'"> <FolderOutlined style="padding-right: 6px" />{{ text }} </a>
            <span v-else-if="record.type === 'file'"><FileTextOutlined style="padding-right: 6px" />{{ text }}</span>
          </div>
        </template>
        <template v-if="column.dataIndex === 'action'">
          <space v-if="record.type === 'file'" class="buttonCol" :size="1">
            <a-button v-if="record.canOpen" type="link" size="small" @click="openDetail(record)">
              <a>{{ t('inspection.collection.open') }}</a>
            </a-button>
            <a-divider v-if="record.canOpen" type="vertical" />
            <a-button type="link" size="small" @click="download(record.path)">
              <a>{{ t('inspection.collection.download') }}</a>
            </a-button>
          </space>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="open" title="" :footer="null" destroy-on-close :mask-closable="false" centered width="850px">
      <pre style="margin-top: 30px; height: 380px; overflow: auto">
        {{ textDetail }}
      </pre>
    </a-modal>
  </a-card>
</template>

<style scoped>
.right-inspect {
  width: 40%;
  min-height: calc(-190px + 100vh);
}
.buttonCol :deep(.ant-btn.ant-btn-sm) {
  padding: 2px 4px;
}
.buttonCol a {
  text-decoration: underline;
}
</style>
