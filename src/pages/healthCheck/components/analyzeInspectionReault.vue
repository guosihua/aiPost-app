<script lang="ts" setup>
import { defineExpose, onMounted, ref, watch,computed, h } from 'vue'
import AlarmCategoryInfo from './AlarmCategoryInfo.vue'
import { Tag as aTag } from 'ant-design-vue';
import { CheckOutlined } from '@ant-design/icons-vue';
const route = useRoute()
const devTypeOptions = ref([]) // 设备类型
const devSonOptions = ref([]) // 设备子类
const devManufacturerOptions = ref([]) // 设备厂商
const {  deviceType } = defineProps({

  deviceType: { // 点击左侧设备的类型   用于区分解决方案中的网络设备
    type: String,
    required: true,
  },
})
onMounted(() => {
  cardList.value.forEach(item=> {
    if(formState.value.checkResult.includes(item.value)) {
      item.isActive = true
    }
  })
  updateExpandedKeys()
})
const activeKey = ref('checkItem')
const options = [
  { label: '解决方案', value: '解决方案' },
  { label: '检查要求', value: '检查要求' },
];
const mapData = [
  { label: '严重', value: 1, key: 'level' },
  { label: '重要', value: 2, key: 'level' },
  { label: '一般', value: 3, key: 'level' },
  { label: '提示', value: 4, key: 'level' },
  { label: '分析异常', value: '4', key: 'resultCode' },
  { label: '缺失信息', value: '3', key: 'resultCode' },
  // { label: '不通过', value: '1', key: 'resultCode' },
  { label: '通过', value: '0', key: 'resultCode' },
]
let isExpand = true
const tableData = ref([])
const infoData = ref({})
function transformToTreeData(originalArray) {
  // 1. 按 itemCategory 分组
  const categoryMap = new Map();
  
  originalArray.forEach(item => {
    const category = item.itemCategory;
    if (!categoryMap.has(category)) {
      categoryMap.set(category, []);
    }
    categoryMap.get(category).push(item);
  });

  // 2. 构建树形结构
  const result = [];
  let keyCounter = 1;

  categoryMap.forEach((items, category) => {
    if (items.length === 1) {
      // 单一项目直接作为节点
      result.push({
        ...items[0],
        key: keyCounter++
      });
    } else {
      // 多个项目创建父节点
      const firstItem = items[0];
      const parentNode = {
        key: keyCounter++,
        itemCategory: category,
        // 默认折叠时不显示这些字段
        itemGroup: '',
        itemName: '',
        resultCode: '',
        content: '',
        level: '',
        suggestion: '',
        itemRequirement: '',
        // 保留原始数据用于展开时显示
        _originalData: {
          itemGroup: firstItem.itemGroup,
          itemName: firstItem.itemName,
          resultCode: firstItem.resultCode,
          level: firstItem.level,
          content: firstItem.content,
          suggestion: firstItem.suggestion,
          itemRequirement: firstItem.itemRequirement
        },
        isCategoryNode: true,
        children: items.filter((_,index)=> index !== 0).map(item => ({
          ...item,
          key: keyCounter++
        }))
      };
      result.push(parentNode);
    }
  });

  return result;
}
let echoData = []
function getTableData(data) {
  echoData = JSON.parse(JSON.stringify(data))
  let dealTableData = []
  let echoTableData = []
  Object.keys(data).forEach(item=> {
    dealTableData.push(...data[item])
  })
  Object.keys(echoData).forEach(item=> {
    echoTableData.push(...data[item])
  })
  if(formState.value.checkResult.length) {
   dealTableData = dealTableData.filter(item => {
      const condition1 = formState.value.checkResult.includes(6) && 
                        ['0', '3', '4'].includes(item.resultCode);
      const condition2 = formState.value.checkResult.some(x => [1, 2, 3, 4].includes(x)) &&
                        formState.value.checkResult.includes(item.level);
      // 取两个条件的并集
      return condition1 || condition2;
    });
  }
  if(formState.value.keyword) {
    console.log(dealTableData, 'dealTableData')
    let filterData = [];
    filterData = mapData.filter(el=> el.label.includes(formState.value.keyword))
    dealTableData = dealTableData.filter(item=> {
      return item.itemCategory.includes(formState.value.keyword) || item.itemGroup.includes(formState.value.keyword)
      || item.itemName.includes(formState.value.keyword) || item.content.includes(formState.value.keyword) || filterData.some(filterItem => {
        // 如果筛选条件是 level 类型
        if (filterItem.key === 'level') {
          return item.level === filterItem.value;
        }
        // 如果筛选条件是 resultCode 类型
        else if (filterItem.key === 'resultCode') {
          return item.resultCode === filterItem.value;
        }
        return false;
      });
    })
    console.log(filterData)
    console.log(dealTableData)
  }
  tableData.value = transformToTreeData(dealTableData);
  if(!formState.value.keyword) {
    cardList.value.forEach(item=> {
      if(item.type === '检查项总数') {
        item.num = echoTableData.length
      } else if(item.type === '通过检查项总数') {
        item.num = echoTableData.filter(item=> item.resultCode === '0' || item.resultCode === '3' || item.resultCode === '4').length
      } else if(item.type === '严重告警') {
        item.num = echoTableData.filter(item=> item.level === 1).length
      } else if(item.type === '重要告警') {
        item.num = echoTableData.filter(item=> item.level === 2).length
      } else if(item.type === '一般告警'){
        item.num = echoTableData.filter(item=> item.level === 3).length
      } else if(item.type === '提示告警'){
        item.num = echoTableData.filter(item=> item.level === 4).length
      } 
    })
  }
  // categoryList().then((res) => {
    //   devTypeOptions.value = res.data // 设备类型
    //   infoData.value.devType = devTypeOptions.value.find(item => item.code === infoData.value.type1)?.name
    //   typeList(infoData.value.type1).then((res) => {
      //     devSonOptions.value = res.data.typeList // 设备子类类型
      //     infoData.value.devSonType = devSonOptions.value.find(item => item.code === infoData.value.type2)?.name
      //     devManufacturerOptions.value = res.data.vendorList // 厂商类型
      //     infoData.value.vendorType = devManufacturerOptions.value.find(item => item.code === infoData.value.vendor)?.name
      //   })
      // })
    }
const formState = ref({
  checkResult: [1,2,3,4],
  keyword: '',
  type: []
})
// const filterTableData = () => {
//   if (!formState.keyword.trim()) {
//     return tableData.value; // 没有关键词时返回全部数据
//   }
  
//   const keyword = formState.keyword.toLowerCase();
  
//   return tableData.value.map(item => {
//     // 处理父节点（分类节点）
//     if (item.children) {
//       const filteredChildren = item.children?.filter(child => 
//         Object.values(child).some(val => 
//           String(val).toLowerCase().includes(keyword)
//         )
//       );
      
//       return filteredChildren?.length ? { ...item, children: filteredChildren } : null;
//     } 
//     // 处理普通节点
//     else {
//       return Object.values(item).some(val => 
//         String(val).toLowerCase().includes(keyword)
//       ) ? item : null;
//     }
//   }).filter(Boolean); // 过滤掉null项
// };
const cardList = ref([
  {type: '检查项总数', num: 0, color: 'linear-gradient(90deg, #DA98FA 0%, #9058FF 100%)', isActive: false, value: ''},
  {type: '通过检查项总数', num: 0,color: 'linear-gradient(90deg, #63E875 0%, #18C79B 100%)', isActive: false, value: 6},
  {type: '严重告警', num: 0, color: 'linear-gradient(90deg, #FF5555 0%, #BB0000 100%)', isActive: false, value: 1},
  {type: '重要告警', num: 0, color: 'linear-gradient(90deg, #FF8C45 0%, #FF2929 100%)', isActive: false, value: 2},
  {type: '一般告警', num: 0, color: 'linear-gradient(90deg, #FFC43B 0%, #FF9029 100%) ', isActive: false, value: 3},
  {type: '提示告警', num: 0, color: 'linear-gradient(90deg, #50C8FF 0%, #108BFF 100%)', isActive: false, value: 4},
])

const resultCodeMap = {
  '0': '通过',
  '1': '不通过',
  // '2': '不涉及',
  '3': '缺失信息',
  '4': '分析异常',
}
// const columns = [
//   {
//     title: '', // 空标题
//     key: 'expandIcon',
//     width: 50, // 设置合适的宽度
//     customRender: ({ record }) => {
//       // 如果有children才显示展开图标
//       return record.children ? null : '';
//     }
//   },
//   {
//    key: 'itemCategory',
//    dataIndex: 'itemCategory',
//    title: '检查项分类',
//    width: 160,
//  },
//   {
//     key: 'itemGroup',
//     dataIndex: 'itemGroup',
//     title: '检查项分组',
//     width: 120,
//   },
//   {
//     title: '检查项名称',
//     dataIndex: 'itemName',
//     key: 'itemName',
//     ellipsis: true,
//   },
//   {
//     title: '检查结果',
//     dataIndex: 'resultCode',
//     key: 'resultCode',
//     customRender: ({ text }) => {
//       console.log(text, resultCodeMap)
//       return resultCodeMap[text]
//     },
//     width: 120,
//   },
//   ...(formState.value.type.includes('解决方案') ? [{
//     title: '解决方案',
//     dataIndex: 'suggestion',
//     key: 'suggestion',
//     ellipsis: true,
//   }] : []),
//   ...(formState.value.type.includes('检查要求') ? [{
//     title: '检查要求',
//     dataIndex: 'itemRequirement',
//     key: 'itemRequirement',
//     ellipsis: true,
//   }] : []),
//   {
//     key: 'content',
//     dataIndex: 'content',
//     title: '告警内容',
//     ellipsis: true,
//   },
//   {
//     key: 'view',
//     title: '操作',
//     width: 90
//   },
// ];

// 等级颜色映射
const getLevelColor = (level) => {
  const colors = {
    4: '#13B3FD',
    3: '#FFB60C',
    2: '#FF5613',
    1: '#BB0000'
  };
  return colors[level] || '';
};

// 等级文本映射
const getLevelText = (level) => {
  const texts = {
    4: '提示',
    3: '一般',
    2: '重要',
    1: '严重'
  };
  return texts[level] || '';
};

// 结果码颜色映射
const getResultColor = (resultCode) => {
  const colors = {
    '0': '#3FCD52',
    '3': '#9CA3B2',
    '4': '#D38C59'
  };
  return colors[resultCode] || '';
};
const columns = computed(() => {
  const baseColumns = [
     {
    title: '', // 空标题
    key: 'expandIcon',
    width: 50, // 设置合适的宽度
    customRender: ({ record }) => {
      // 如果有children才显示展开图标
      return record.children ? null : '';
    }
  },
   {
      key: 'itemCategory',
      dataIndex: 'itemCategory',
      title: '检查项分类',
      width: 160,
    },
  {
    key: 'itemGroup',
    dataIndex: 'itemGroup',
    title: '检查项分组',
    width: 120,
    customRender: ({ text, record }) => {
        if (!record.children) return text;
        return expandedRowKeys.value.includes(record.key) 
          ? record._originalData?.itemGroup || text 
          : text;
    }
  },
  {
    title: '检查项名称',
    dataIndex: 'itemName',
    key: 'itemName',
    ellipsis: true,
    customRender: ({ text, record }) => {
        if (!record.children) return text;
        return expandedRowKeys.value.includes(record.key) 
          ? record._originalData?.itemName || text 
          : text;
    }
  },
  {
    title: '检查结果',
    dataIndex: 'resultCode',
    key: 'resultCode',
  //    customRender: ({ record }) => {
  //   if (!record.children || expandedRowKeys.value.includes(record.key)) {
  //     const resultCode = record.children ? record._originalData?.resultCode : record.resultCode;
  //     const level = record.children ? record._originalData?.level : record.level;
      
  //     if (resultCode === '1') {
  //       switch (level) {
  //         case 4: return h(aTag, { color: '#13B3FD' }, '提示');
  //         case 3: return h(aTag, { color: '#FFB60C' }, '一般');
  //         case 2: return h(aTag, { color: '#FF5613' }, '重要');
  //         case 1: return h(aTag, { color: '#BB0000' }, '严重');
  //         default: return null;
  //       }
  //     } else {
  //       switch (resultCode) {
  //         case '0': return h(aTag, { color: '#3FCD52' }, resultCodeMap[resultCode]);
  //         case '3': return h(aTag, { color: '#9CA3B2' }, resultCodeMap[resultCode]);
  //         case '4': return h(aTag, { color: '#D38C59' }, resultCodeMap[resultCode]);
  //         default: return null;
  //       }
  //     }
  //   }
  //   return null;
  // },
    width: 120,
  },
  ];

  // 动态添加列
  if (formState.value.type.includes('解决方案')) {
    baseColumns.push({
      title: '解决方案',
      dataIndex: 'suggestion',
      key: 'suggestion',
      ellipsis: true,
       customRender: ({ text, record }) => {
        if (!record.children) return text;
        return expandedRowKeys.value.includes(record.key) 
          ? record._originalData?.suggestion || text 
          : text;
    }
    });
  }

  if (formState.value.type.includes('检查要求')) {
    baseColumns.push({
      title: '检查要求',
      dataIndex: 'itemRequirement',
      key: 'itemRequirement',
      ellipsis: true,
       customRender: ({ text, record }) => {
        if (!record.children) return text;
        return expandedRowKeys.value.includes(record.key) 
          ? record._originalData?.itemRequirement || text 
          : text;
    }
    });
  }

  baseColumns.push(
    {
      key: 'content',
      dataIndex: 'content',
      title: '告警内容',
      ellipsis: true,
       customRender: ({ text, record }) => {
        if (!record.children) return text;
        return expandedRowKeys.value.includes(record.key) 
          ? record._originalData?.content || text 
          : text;
    }
    },
    {
      key: 'view',
      title: '操作',
      width: 90
    }
  );

  return baseColumns;
});
const open = ref(false)
const afterOpenChange = (bool: boolean) => {
  console.log('open', bool);
};
const currentInfo = ref({})
const viewDetail = (record)=> {
  console.log(record)
  currentInfo.value = {...record};
  open.value = true
}
function getParams() {
  // console.log(itemCategoryMap[record.itemCategory] || '其他')
  let record = currentInfo.value
  return { itemCategory: record.itemCategory, resourceCategory: route.query.devType, secondScene:route.query.secondScene, deviceType }
}

function changeKeyword(e) {
  console.log(e.target.value)
  getTableData(echoData)
}
function changeCheckResult(e) {
  getTableData(echoData)
}
const toggleCard = (index) => {
  // 切换激活状态（如果是"检查项总数"则无效）
  if (cardList.value[index].type !== '检查项总数') {
    cardList.value[index].isActive = !cardList.value[index].isActive;
    if(cardList.value[index].isActive) {
      formState.value.checkResult.push(cardList.value[index].value)
    } else {
      formState.value.checkResult = formState.value.checkResult.filter(item=> item!== cardList.value[index].value)
    }
    getTableData(echoData)
  }
};
defineExpose({
  getTableData,
})

// 1. 控制展开状态的key数组
const expandedRowKeys = ref<string[]>([]);
// 2. 是否全部展开的状态
const isAllExpanded = ref(true);
watch(tableData, () => {
  updateExpandedKeys();
}, { deep: true });
// 5. 更新展开的keys
const updateExpandedKeys = () => {
  expandedRowKeys.value = tableData.value
    .filter(item => item.children) // 只包含有子节点的项
    .map(item => item.key); // 提取key
  isAllExpanded.value = true;
};

// 6. 全局展开/折叠切换
const toggleAllExpanded = () => {
  console.log(isAllExpanded.value, 'isAllExpanded')
  if (isAllExpanded.value) {
    expandedRowKeys.value = [];
    isAllExpanded.value = false
  } else {
    updateExpandedKeys();
  }
  // tableData.value = [...tableData.value];
};

const expandedRowsChange = (rows)=> {
  // console.log(rows)
  // if(rows.length){
  //   getTableData(echoData)
  //   isExpand = true

  // }
}
</script>

<script lang="ts">
export default {
  name: 'analyzeInspectionReault',
}
</script>

<template>
  <div style="width: 100%;" class="alalyzaResult">
    <a-tabs v-model:activeKey="activeKey" type="card" size="small">
    <a-tab-pane key="checkItem" tab="检查项">
      <div class="container">
        <div 
        v-for="(item, index) in cardList" 
        :key="index" 
        class="box" 
        :style="{ background: item.color}"
        :class="{ 'active': item.isActive, 'pointer': item.type !== '检查项总数' }"
        @click="toggleCard(index)"
        >
        <div class="cardStyle">
          <span>{{ item.type }}</span>
          <span>{{ item.num }}</span>
        </div>
            <div v-if="item.isActive && item.type !== '检查项总数'" style="background: rgba(255, 255, 255, 0.5);border-top-left-radius: 8px;border-bottom-right-radius: 2px;width: 14px;height: 14px;position: absolute;bottom: 3px;right: 3px">
            </div>
              <SvgIcon name="对号"  style="width: 10px;height: 10px"  v-if="item.isActive && item.type !== '检查项总数'" class="checkmark-icon"/>
          </div>
      </div>
      <div style="display:flex;justify-content: space-between;margin-bottom: 10px">
        <!-- <div class="select-addon-container"> -->
          <!-- <span class="selectLabel">检查结果:</span>
          <a-select
              v-model:value="formState.checkResult"
              style="width: 120px"
              @change="changeCheckResult"
            >
              <a-select-option value="all" label="全部">
                全部
              </a-select-option>
              <a-select-option :value="5" label="通过">
                <a-tag color="#3FCD52">通过</a-tag>
              </a-select-option>
              <a-select-option :value="4" label="提示">
                <a-tag color="#13B3FD">提示</a-tag>
              </a-select-option>
              <a-select-option :value="3" label="一般">
                <a-tag color="#FFB60C">一般</a-tag>
              </a-select-option>
              <a-select-option :value="2" label="重要">
                <a-tag color="#FF5613">重要</a-tag>
              </a-select-option>
              <a-select-option :value="1" label="严重">
                <a-tag color="#BB0000">严重</a-tag>
              </a-select-option>
              <a-select-option :value="6" label="其他">
               其他
              </a-select-option>
            </a-select> -->
          <!-- </div> -->
          <a-checkbox-group v-model:value="formState.type" :options="options" />
        <a-input v-model:value="formState.keyword" 
            placeholder="请输入关键词" 
            style="width: 300px" @change="changeKeyword">
            <template #prefix>
              <SvgIcon name="放大镜"  style="width: 14px;height: 14px" />
            </template>
          </a-input>
      </div>
      <a-table :columns="columns" :data-source="tableData" :pagination="false" @expandedRowsChange="expandedRowsChange" size="small" :expandIconColumnIndex="0" v-model:expandedRowKeys="expandedRowKeys">
         <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'view'">
              <div class="tableBtn">
                <a-tooltip placement="top" title="查看" v-if="!record.children || expandedRowKeys.includes(record.key)">
                  <SvgIcon name="查看详情" class="svg-icon" style="width: 18px;height: 18px;cursor: pointer" @click="viewDetail(record)"/>
                </a-tooltip>
              </div>
            </template>
           <template v-if="column.key === 'resultCode'">
        <!-- 判断是否应该渲染（无子节点或已展开） -->
        <template v-if="!record.children || expandedRowKeys.includes(record.key)">
          <!-- 获取实际要显示的数据 -->
          <template v-if="record.children">
            <!-- 有子节点时使用 _originalData -->
            <a-tag
              v-if="record._originalData?.resultCode === '1'"
              :color="getLevelColor(record._originalData?.level)"
            >
              {{ getLevelText(record._originalData?.level) }}
            </a-tag>
            <a-tag
              v-else
              :color="getResultColor(record._originalData?.resultCode)"
            >
              {{ resultCodeMap[record._originalData?.resultCode] }}
            </a-tag>
          </template>
          <template v-else>
            <!-- 无子节点时直接使用 record 数据 -->
            <a-tag
              v-if="record.resultCode === '1'"
              :color="getLevelColor(record.level)"
            >
              {{ getLevelText(record.level) }}
            </a-tag>
            <a-tag
              v-else
              :color="getResultColor(record.resultCode)"
            >
              {{ resultCodeMap[record.resultCode] }}
            </a-tag>
          </template>
        </template>
      </template>
          </template>
        <template #headerCell="{ column }">
        <template v-if="column.key === 'expandIcon'">
            <SvgIcon
              :name="isAllExpanded ? '展开' : '折叠'"
              style="width: 14px; height: 14px; cursor: pointer"
              @click="toggleAllExpanded"
            />
          </template>
        </template>
        <template #expandIcon="{ expanded, onExpand, record }">
          <SvgIcon
            v-if="record.children"
            :name="expanded ? '展开' : '折叠'" 
            style="width: 14px; height: 14px; cursor: pointer"
            @click="e => { 
              e.stopPropagation(); 
              onExpand(record, e); 
            }"
          />
        </template>
      </a-table>
      <a-drawer
        v-if="open"
        width="800px"
        v-model:open="open"
        class="custom-class"
        root-class-name="root-class-name"
        :root-style="{ color: 'blue' }"
        style="color: red"
        title="详情"
        placement="right"
        @after-open-change="afterOpenChange"
      >
        <AlarmCategoryInfo
              :item-category="currentInfo.itemCategory"
              :params="getParams(record)"
              :post-data="{}"
              :current-row="Object.assign(currentInfo, currentInfo._originalData)"
              type="analyze"
            />
      </a-drawer>
    </a-tab-pane>
    <!-- <a-tab-pane key="log" tab="日志">日志</a-tab-pane>
    <a-tab-pane key="maintance" tab="维保">维保</a-tab-pane> -->
  </a-tabs>
  </div>
</template>

<style scoped lang="less">
.alalyzaResult /deep/ .ant-tabs-nav .ant-tabs-tab {
  padding: 3px 16px;
  color:#333333;
  font-weight: 600;
  font-size: 14px;
}
.alalyzaResult /deep/ .ant-tabs-top >.ant-tabs-nav {
  margin-bottom: 0
}
.container {
  display: flex;
  justify-content: space-between;
  width: 100%; 
  padding: 10px 0;
}

.box {
  width: 16%; 
  height: 50px; 
  display: flex;
  align-items: center;
  border-radius: 5px;
  position: relative;
}
.active {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.5) inset;
}
.pointer {
  cursor: pointer
}
.checkmark-icon {
  position: absolute;
  right: 4px;
  bottom: 4px;
  color: white;
  font-size: 10px;
  opacity: 0.9;
}
.cardStyle {
  background-clip: padding-box;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  width: 100%;
  color: rgb(255, 255, 255);
  padding: 0 20px;
  vertical-align: middle
}

:deep(.select-addon-container .ant-select-selector) {
  border: none !important;
}
.select-addon-container {
  border: 1px solid #ccc;
  border-radius: 3px;
  margin-right: 12px;
}

.selectLabel {
  line-height: 30px;
  border-bottom: 1px solid #f3f3f3;
  display: inline-block;
  padding: 0 6px;
  color: #6d6a6a;
}
</style>
<style>
.ant-drawer .ant-drawer-body {
  padding: 12px 0;
}
</style>
