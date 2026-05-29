<script setup lang="ts">
import { onMounted, ref } from 'vue'

const columns = ref([
  {
    title: '规则描述',
    dataIndex: 'ruleDesc',
    key: 'ruleDesc',
    align: 'left',
    width: 600,
    scopedSlots: { customRender: 'ruleDesc' },
  },
  {
    title: '脱敏前',
    dataIndex: 'desensitizationBefore',
    key: 'desensitizationBefore',
    align: 'left',
    scopedSlots: { customRender: 'desensitizationBefore' },
  },
  {
    title: '脱敏后',
    key: 'desensitizationAfter',
    dataIndex: 'desensitizationAfter',
    align: 'left',
    scopedSlots: { customRender: 'desensitizationAfter' },
  },
])

const viewRuleVisible = ref<boolean>(false)

onMounted(() => {
})

const data = ref([
  {
    id: '1',
    ruleDesc: `替换IP部分内容\n前两位网段由127.0与2001:0000逐浙增加`,
    desensitizationBefore: 'interface Vlan-interface1\r\n ip address 10.153.58.211 255.255.254.0\r\n ipv6 address 2001::20/64\r\n',
    desensitizationAfter: 'interface Vlan-interface1\r\n ip address 127.0.58.211 127.4.254.0\r\n ipv6 address 2001:14::20/64\r\n',
  },
  {
    id: '2',
    ruleDesc: '替换sysname为“VirtualName+数字”虚拟名称',
    desensitizationBefore: 'sysname H3C-Deivce',
    desensitizationAfter: 'sysname VirtualName0',
  },
  {
    id: '3',
    ruleDesc: '替换采集结果中间文件文件名中名称与IP为虚拟内容',
    desensitizationBefore: 'ssh_Device1_172.16.48.33_22_S5820V2-52Q_20240508110350.xml',
    desensitizationAfter: 'ssh_VirtualName1_127.0.48.33_22_S5820V2-52Q_20240508110350.xml',
  },
  {
    id: '4',
    ruleDesc: `替换以下命令中Description内容\n display interface\n display current-configuration\n display saved-configuration\n display current-configuration interface\n display interface brief\n display interface Vlan-interface brief\n display ip interface brief`,
    desensitizationBefore: `#\r\ninterface Ten-GigabitEthernet1/0/2\r\n port link-mode bridge\r\n description DescriptionExample\r\n port access vlan 25\r\n#\r\n`,
    desensitizationAfter: '#\r\ninterface Ten-GigabitEthernet1/0/2\r\n port link-mode bridge\r\n description XXXX\r\n port access vlan 25\r\n#\r\n',
  },
])

function getDesensitizationRuleData() {
  viewRuleVisible.value = true
}

// 使用 defineExpose 显式地暴露方法
defineExpose({
  getDesensitizationRuleData,
})
</script>

<script lang="ts">
export default {
  name: 'DesensitizationRule',
}
</script>

<template>
  <div>
    <a-modal
      v-model:open="viewRuleVisible"
      title="脱敏规则"
      width="1000px"
      :keyboard="false"
      :mask-closable="false"
      :footer="null"
    >
      <a-table
        class="ant-table-striped"
        :columns="columns"
        :data-source="data"
        size="small"
        bordered
        :pagination="false"
        :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
      >
        <template #ruleDesc="{ text }">
          <div>{{ text }}</div>
        </template>
        <template #desensitizationBefore="{ text }">
          <pre>{{ text }}</pre>
          <div />
        </template>
        <template #desensitizationAfter="{ text }">
          <div>{{ text }}</div>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<style lang="less" scoped>
:deep(.ant-table-tbody > tr.table-striped > td) {
  background-color: #fafafa;
}

:deep(.ant-table-tbody > tr.table-striped > td) {
  [data-doc-theme='dark'] & {
    background-color: rgb(29, 29, 29);
  }
}
.ant-table-striped {
  padding: 20px 20px 30px;
  :deep(.ant-table-cell) {
    white-space: pre-wrap;
  }
}
</style>
