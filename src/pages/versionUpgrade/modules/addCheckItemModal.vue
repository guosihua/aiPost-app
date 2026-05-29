<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { debounce } from 'lodash-es'
import { allCheckItemList } from '@/api/versionUpgrade/index.ts'
// import { createMaxLengthRule } from '@/pages/newDevice/config.js'
const emit = defineEmits(['select-success'])

const addVisible = ref(false)
const templateForm = ref({
  templateName: undefined,
  templateDesc: '',
  templateId: ''
})

const leftTableColumns = [
  {
    dataIndex: 'itemGroup',
    key: 'itemGroup',
    title: '检查项分组',
    width: 120,
    ellipsis: true
  },
  {
    dataIndex: 'itemName',
    key: 'itemName',
    title: '检查项名称',
    width: 120,
    ellipsis: true
  },
  {
    dataIndex: 'itemRequirement',
    key: 'itemRequirement',
    title: '检查要求',
    ellipsis: true
  },
];
const rightTableColumns = [
  {
    dataIndex: 'itemGroup',
    key: 'itemGroup',
    title: '检查项分组',
    width: 120,
    ellipsis: true
  },
  {
    dataIndex: 'itemRequirement',
    key: 'itemRequirement',
    title: '检查要求',
    ellipsis: true
  },
];

const getRowSelection = ({
  disabled,
  selectedKeys,
  onItemSelectAll,
  onItemSelect,
}: Record<string, any>) => {
  return {
    getCheckboxProps: (item: Record<string, any>) => ({
      disabled: disabled || item.disabled,
    }),
    onSelectAll(selected: boolean, selectedRows: Record<string, any>[]) {
      const validRows = selectedRows.filter(item => !item.disabled);
      onItemSelectAll(
        validRows.map(({ id }) => id), // 改用 id
        selected
      );
    },
    onSelect(record: Record<string, any>, selected: boolean) {
      onItemSelect(record.id, selected); // 改用 id
    },
    selectedRowKeys: selectedKeys,
  };
};
const targetKeys = ref([]);
const disabled = ref<boolean>(false);
const showSearch = ref<boolean>(false);
const leftColumns = ref(leftTableColumns);
const rightColumns = ref(rightTableColumns);
const formRef = ref(null)
const transferData = ref([])
function openModal(leftData, rightData) {
  addVisible.value = true
  transferData.value = [...leftData];
  targetKeys.value = rightData
}
const formState = ref({
  itemCategory: '',
  itemGroup: ''
})
const itemGroupOptions = computed(() => {
  const uniqueGroups = [...new Set(transferData.value?.map(item => item.itemGroup))];
  const options = uniqueGroups.map(group => ({ label: group, value: group }));
  return [{ label: '全部', value: '' }, ...options];
});

const itemCategoryOptions = computed(() => {
  const uniqueCategories = [...new Set(transferData.value?.map(item => item.itemCategory))];
  const options = uniqueCategories.map(category => ({ label: category, value: category }));
  return [{ label: '全部', value: '' }, ...options];
});


const rightSelectedData = computed(() => {
  return transferData.value.filter(item => 
    targetKeys.value.includes(item.id)
  );
});

const filteredLeftData = computed(() => {
  return transferData.value.filter(item => {
    const categoryMatch = formState.value.itemCategory 
      ? item.itemCategory === formState.value.itemCategory 
      : true;
    
    const groupMatch = formState.value.itemGroup 
      ? item.itemGroup === formState.value.itemGroup 
      : true;
    
    return categoryMatch && groupMatch;
  });
});

const loading = ref(false)
function closeModal() {
  addVisible.value = false
}
async function sureSubmit() {
  try {
    emit('select-success', rightSelectedData.value)
    addVisible.value = false
  }
  catch (err) {
    console.log(err)
  }
}
function cancelModal() {
  closeModal()
}
function onChange(nextTargetKeys: string[]) {
  // 只添加新选项不删除左侧数据
  const newItems = transferData.value
    .filter(item => 
      nextTargetKeys.includes(item.id) && 
      !targetKeys.value.includes(item.id)
    );
  
  targetKeys.value = [...targetKeys.value, ...newItems.map(item => item.id)];
}
onMounted(() => {
})
defineExpose({
  openModal,
})
</script>

<script lang="ts">
export default {
  name: 'addCheckItemModal',
}
</script>

<template>
  <a-modal v-model:open="addVisible" title="添加" @cancel="cancelModal" width="1000px" style="top: 20px" wrapClassName="checkItemModal">
    <div style="font-size: 18px;font-weight: 600;position: absolute;top: 66px;z-index: 9999">候选检查项</div>
    <div style="font-size: 18px;font-weight: 600;position: absolute;top: 66px;left: 520px;z-index: 9999">已选择检查项</div>
    <div style="position: absolute;left: 36px;top:108px;z-index: 9999">
      <div style="display: flex;align-items: center">
        <div class="select-addon-container">
          <span class="selectLabel">检查项分类:</span>
          <a-select
            v-model:value="formState.itemCategory"
            style="width: 120px"
            :options="itemCategoryOptions"
            :allow-clear="true"
            size="small"
            @change="val => formState.itemCategory = val || ''"
          />
        </div>
        <div class="select-addon-container">
          <span class="selectLabel">检查项分组:</span>
          <a-select
            v-model:value="formState.itemGroup"
            style="width: 120px"
            :options="itemGroupOptions"
            :allow-clear="true"
            size="small"
            @change="val => formState.itemGroup = val || ''"
          />
        </div>
      </div>
    </div>
    <a-transfer
      v-model:target-keys="targetKeys"
      :data-source="transferData"
      :disabled="disabled"
      :show-search="showSearch"
      :filter-option="(inputValue, item) => item.title.indexOf(inputValue) !== -1"
      :show-select-all="false"
      @change="onChange"
      :row-key="record => record.id"
      style="margin-top: 20px"
    >
      <template
        #children="{
          direction,
          filteredItems,
          selectedKeys,
          disabled,
          onItemSelectAll,
          onItemSelect,
        }"
      >
        <a-table
          :row-selection="
            getRowSelection({
              disabled,
              selectedKeys,
              onItemSelectAll,
              onItemSelect,
            })
          "
          :columns="direction === 'left' ? leftColumns : rightColumns"
          :data-source="direction === 'left' ? filteredLeftData : filteredItems"
          size="small"
          :style="{ pointerEvents: disabled ? 'none' : null }"
          :custom-row="
            ({ key, disabled: itemDisabled }) => ({
              onClick: () => {
                if (itemDisabled || disabled) return;
                onItemSelect(key, !selectedKeys.includes(key));
              },
            })
          "
          :row-key="record => record.id"
          :scroll="{ y: '400px' }"
          class="tableStyle"
        ></a-table>
      </template>
    </a-transfer>
    <template #footer>
      <a-button key="submit" type="primary" :loading="loading" @click="sureSubmit">确定</a-button>
      <a-button key="back" @click="closeModal">关闭</a-button>
    </template>
  </a-modal>
</template>

<style lang="less" scoped>
.tableStyle /deep/ .ant-table-body {
  overflow-y: auto !important
}

:deep(.ant-transfer-list-header-selected) {
  display: none !important;
}

.selectLabel {
  line-height: 24px;
  background: #f3f3f3;
  border-bottom: 1px solid #f3f3f3;
  display: inline-block;
  padding: 0 6px;
  color: #6d6a6a;
}
:deep(.select-addon-container .ant-select-selector) {
  border: none !important;
}
.select-addon-container {
  border: 1px solid #ccc;
  border-radius: 3px;
  margin-right: 12px;
}
.input-addon-container :deep(.ant-input-affix-wrapper),
.input-addon-container :deep(.ant-input-group-addon .ant-btn) {
  height: 27px;
}
</style>