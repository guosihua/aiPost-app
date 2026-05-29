<template>
  <div id="container"></div>
</template>
<script setup>
import { onMounted, onUnmounted } from "vue";
import { Graph, Line, register, ExtensionCategory, subStyleProps } from "@antv/g6";
const props = defineProps({
  topologyData: {
    type: Object,
    default: () => ({}),
  },
});

class LabelEdge extends Line {
  render(attributes, container) {
    super.render(attributes);
    this.drawEndLabel(attributes, container, "start");
    this.drawEndLabel(attributes, container, "end");
  }

  drawEndLabel(attributes, container, type) {
    const key = type === "start" ? "startLabel" : "endLabel";
    const endpoints = this.getEndpoints(attributes);
    const [x1, y1] = endpoints[0];
    const [x2, y2] = endpoints[1];
    
    // 计算边的角度（弧度）
    const angle = Math.atan2(y2 - y1, x2 - x1);
    // 转换为角度
    const angleDeg = (angle * 180) / Math.PI;
    
    // 根据端点类型确定标签位置偏移
    const labelDistance = 15;
    let offsetX, offsetY;
    
    if (type === "start") {
      // 起点标签：沿边方向偏移
      offsetX = Math.cos(angle) * labelDistance;
      offsetY = Math.sin(angle) * labelDistance;
    } else {
      // 终点标签：沿边反方向偏移
      offsetX = -Math.cos(angle) * labelDistance;
      offsetY = -Math.sin(angle) * labelDistance;
    }
    
    // 设置标签样式，包含旋转
    const fontStyle = {
      x: (type === "start" ? x1 + 30 : x2 - 20) + offsetX,
      y: (type === "start" ? y1 : y2) + offsetY,
      fontSize: 12,
      fill: "#9AA4B8",
      textBaseline: "middle",
      textAlign: "center",
      // 关键：设置旋转角度
      rotate: angleDeg,
      // 可选：添加背景提高可读性
      backgroundFill: "rgba(255, 255, 255, 0.9)",
      backgroundPadding: [3, 6],
      backgroundCornerRadius: 3,
      // 确保旋转中心是文本中心
      transformOrigin: "center center",
    };
    
    const style = subStyleProps(attributes, key);
    const text = style.text;
    
    this.upsert(
      `label-${type}`,
      "text",
      text ? { ...fontStyle, ...style } : false,
      container
    );
  }
}

register(ExtensionCategory.EDGE, "extra-label-edge", LabelEdge);
let graph = null;
onMounted(() => {
  graph = new Graph({
    container: document.getElementById("container"),
    // width: 1200,
    // height: 300,
    padding: [10, 10, 10, 10],
    data: {
      nodes: nodeDatas.value,
      // [
      //   // 第一排：2个节点
      //   {
      //     id: 'node-1',
      //     type: 'image',
      //     style: {
      //       // x: 300,
      //       // y: 100,
      //       // height: 40,
      //       // width: 40,
      //       // // fill: '#1890ff',
      //       // // stroke: '#096dd9',
      //       size: 40,
      //       src: '/device1.png',
      //       // rotate: 40
      //     //   transformOrigin: 'center',
      //     // transform: 'rotate(45deg)',
      //       // labelFill: 'red',  //节点label颜色
      //     },
      //     label: '节点 1',
      //   },
      //   {
      //     id: 'node-2',
      //     type: 'image',
      //     style: {
      //       // x:400,
      //       // y: 100,
      //       // fill: '#1890ff',
      //       // height: 40,
      //       // width: 40,
      //       stroke: '#096dd9',
      //       src: '/device2.png',
      //     },
      //     label: '节点 2',
      //   },

      //   // 第二排：4个节点
      //   {
      //     id: 'node-3',
      //     type: 'image',
      //     style: {
      //       // x: 100,
      //       // y: 250,
      //       // fill: '#52c41a',
      //       stroke: '#389e0d',
      //       height: 40,
      //       width: 40,
      //       src: '/device2.png'
      //     },
      //     label: '节点 3',
      //   },
      //   {
      //     id: 'node-4',
      //     type: 'image',
      //     style: {
      //       // x: 200,
      //       // y: 250,
      //       // fill: '#52c41a',
      //       height: 40,
      //       width: 40,
      //       stroke: '#389e0d',
      //       src: '/device2.png'
      //     },
      //     label: '节点 4',
      //   },
      //   {
      //     id: 'node-5',
      //     type: 'image',
      //     style: {
      //       // x: 300,
      //       // y: 250,
      //       // fill: '#52c41a',
      //       height: 40,
      //       width: 40,
      //       stroke: '#389e0d',
      //       src: '/device3.png'
      //     },
      //     label: '节点 5',
      //   },
      //   {
      //     id: 'node-6',
      //     type: 'image',
      //     style: {
      //       // x: 400,
      //       // y: 250,
      //       height: 40,
      //       width: 40,
      //       src: '/device3.png'
      //     },
      //     label: '节点 6',
      //   },

      //   // 第三排：6个节点
      //   {
      //     id: 'node-7',
      //     type: 'image',
      //     style: {
      //       // x: 400,
      //       // y: 350,
      //       // fill: '#fa8c16',
      //       height: 40,
      //       width: 40,
      //       stroke: '#d46b08',
      //       src: '/device3.png'
      //     },
      //     label: '节点 7',
      //   },
      //   {
      //     id: 'node-8',
      //     type: 'image',
      //     style: {
      //       // x: 500,
      //       // y: 350,
      //       // fill: '#fa8c16',
      //       height: 40,
      //       width: 40,
      //       stroke: '#d46b08',
      //       src: '/device2.png'
      //     },
      //     label: '节点 8',
      //   },
      //   {
      //     id: 'node-9',
      //     type: 'image',
      //     style: {
      //       // x: 600,
      //       // y: 350,
      //       // fill: '#fa8c16',
      //       height: 40,
      //       width: 40,
      //       stroke: '#d46b08',
      //       src: '/device2.png'
      //     },
      //     label: '节点 9',
      //   },
      // ],
      edges: edgesDatas.value,
      // [
      //   // 第一排到第二排连接
      //   // ,controlPoints: [[100, 150], [50, 150], [50, 200]],
      //   // style: { stroke: 'orange',zIndex: 3 },
      //   { id: 'edge-0', source: 'node-1', target: 'node-3'},
      //   { id: 'edge-01', source: 'node-3', target: 'node-2' },
      //   { id: 'edge-1', source: 'node-3', target: 'node-4' },
      //   { id: 'edge-34', source: 'node-3', target: 'node-5' },
      //   { id: 'edge-3', source: 'node-4', target: 'node-6' },
      //   { id: 'edge-4', source: 'node-5', target: 'node-7' },
      //   { id: 'edge-56', source: 'node-6', target: 'node-8'},
      //   {id: 'edge-5', source: 'node-6', target: 'node-9'},
      // ],
    },
    node: {
      style: {
        // size: 20,
        // fill: '#1890ff',
        // stroke: '#096dd9',
        lineWidth: 2,
        labelText: (d) => `${d.label}\r\n${d?.data?.ip}`,
        labelFill: "#fff",
        labelFontSize: 15,
        labelFontWeight: 700,
        size: 50,
      },
      label: {
        style: {
          fill: "#fff",
          fontSize: 16,
          fontWeight: "bold",
          color: "#fff",
        },
      },
    },
    transforms: [
    {
      type: 'process-parallel-edges',
      key: 'process-parallel-edges',
      mode: 'bundle', // 默认就是捆绑模式了
      distance: 15, // 配置捆绑模式下边之间的距离为30
    },
  ],
    edge: {
      type: 'line',
      style: {
        startArrow: false,
        endArrow: false,
        // stroke: '#68d8ff',
        lineWidth: 1.2,
        labelAutoRotate: true,// 自动旋转
        labelFill: '#fff',
        labelFontSize: 12,
        labelPlacement: 'center',
        labelOffsetY: -10,
        labelTextBaseline: 'bottom',
        labelText: (d) => {
          const states = d?.states || []
          const isHover = states.includes('active') || states.includes('hover')
          if (!isHover) {
            return ''
          }
          const startLabelText = d?.style?.startLabelText
          const endLabelText = d?.style?.endLabelText
          return [startLabelText, endLabelText].filter(Boolean).join('   ')
        },
      },
    },
    behaviors: [
      {
        type: "drag-canvas",
        key: "drag-canvas",
      },
      {
        type: "zoom-canvas",
        key: "zoom-canvas",
        sensitivity: 1.2,
        animation: {
          duration: 200,
        },
      },
      "hover-activate",
    ],
    zoomRange: [0.4, 2.5],
    autoFit: 'view',
    layout: {
      type: 'dagre',
      rankdir: 'LR',
      // nodesep: 100,
      // ranksep: 100,
      // nodeSize: 60,
      ...calculateSpacing(nodeDatas.value.length),
    },
  });
});
onUnmounted(() => {
  if (graph) {
    graph.destroy();
    graph = null;
  }
});
const nodeDatas = ref([]);
const edgesDatas = ref([]);
console.log(props.topologyData);
const imgMap = {
  'switch-blue': "/image/switch-blue.png",
  "switch-orange": "/image/switch-orange.png",
  "switch-red": "/image/switch-red.png",
  'AC-blue': "/image/AC-blue.png",
  "AC-orange": "/image/AC-orange.png",
  "AC-red": "/image/AC-red.png",
  'AP-blue': "/image/wireless-blue.png",
  "AP-orange": "/image/wireless-orange.png",
  "AP-red": "/image/wireless-red.png",
  'PC-blue': "/image/PC-blue.png",
  'PC-orange': "/image/PC-orange.png",
  'PC-red': "/image/PC-red.png",
  "fw-blue": '/image/fw-blue.png',
  "fw-orange": '/image/fw-orange.png',
  "fw-red": '/image/fw-red.png',
  "server-blue": '/image/server-blue.png',
  "server-orange": '/image/server-orange.png',
  "server-red": '/image/server-red.png',
};

const calculateSpacing = (nodeCount) => {
  console.log(nodeCount);
  if (nodeCount <= 3) {
    return {
      nodesep: 150, // 节点少时增大间距
      ranksep: 150,
      nodeSize: 70, // 节点少时增大节点大小
    };
  } else if (nodeCount <= 8) {
    return {
      nodesep: 80,
      ranksep:200,
      nodeSize: 100,
    };
  } else if (nodeCount <= 15) {
    return {
      nodesep: 25,
      ranksep: 200,
      nodeSize: 40,
    };
  } else {
    return {
      nodesep: 30,
      ranksep: 40,
      nodeSize: 40,
    };
  }
};
watch(
  () => props.topologyData,
  (newVal, oldVal) => {
    console.log(newVal, oldVal, newVal && Object.keys(newVal).length);
    if (newVal && Object.keys(newVal).length) {
      nodeDatas.value = (newVal.nodes || []).map((item, index) => {
        return {
          id: item.id,
          type: "image",
          style: {
            src:
              item.color && item.color !== "blue"
                ? imgMap[(item.type || 'switch') + "-" + item.color]
                : imgMap[(item.type || 'switch') + "-blue"],
          },
          label: item.label,
          data: {
            ip: item.ip
          }
        };
      });
      edgesDatas.value = (newVal.edges || []).filter(item=> item.targetId).map((item, index) => {
        return {
          id: item.sourceId + "-" + item.targetId +'-' + item.sourcePort,
          type: 'line',
          source: item.sourceId,
          target: item.targetId,
          style:
            item.color !== "blue"
              ? {
                  stroke: '#ffc485',
                  lineWidth: 1.2,
                  zIndex: 3,
                }
              : {
                  stroke: '#479AB7',
                  lineWidth: 1.2,
                  zIndex: 3,
                  startLabelText: item.sourcePort,
                  endLabelText: item.targetPort,
                },
        };
      });
      // 去重逻辑：删除互为反向连接的重复边
      const uniqueEdges = [];
      const seenPairs = new Set();

      edgesDatas.value.forEach(edge => {
        const forwardKey = `${edge.source}-${edge.target}-${edge.style?.startLabelText || ''}`;
        const reverseKey = `${edge.target}-${edge.source}-${edge.style?.endLabelText || ''}`;
        
        if (seenPairs.has(reverseKey)) {
          return;
        }
        
        uniqueEdges.push(edge);
        seenPairs.add(forwardKey);
      });

      edgesDatas.value = uniqueEdges;
      console.log(nodeDatas.value, edgesDatas.value)
      nextTick(() => {
        if (!graph) return;
        graph.updateData({
          nodes: nodeDatas.value,
          edges: edgesDatas.value,
        });
        graph.render();
        // graph.fitCenter();
      });
    }
  },
  { deep: true, immediate: true }
);

// setTimeout(() => {
//   console.log('模拟数据更新')
//     nextTick(() => {
//       nodeDatas.value = [{"id":"s1","label":"核心交换机","type":"switch","color": "orange"},
//       {"id":"s2","label":"汇聚交换机1","type":"switch", "color": "orange"},
//       {"id":"s4","label":"接入交换机","type":"switch", "color": "orange"},
//       {"id":"PC1","label":"PC1","type":"switch", "color": "orange"},
//     ].map((item, index)=> {
//         return {
//           id: item.id,
//           type: 'image',
//           style: {
//             src: item.color && item.color !== 'blue' ?imgMap[item.type + '-' + item.color] : imgMap[item.type],
//           },
//           label: item.label
//         }
//       });
//       edgesDatas.value = [{id: "s1-s2","color":"orange","label":"10Gbps","source":"s1","target":"s2"},
//         {id: "s2-s4","color":"orange","label":"10Gbps","source":"s2","target":"s4"},
//         {id: "s4-PC1","color":"orange","label":"10Gbps","source":"s4","target":"PC1"}
//       ].map((item, index) => {
//         return {
//           id: item.source + '-' + item.target,
//           source: item.source,
//           target: item.target,
//           style: item.color !== 'blue' ?  { stroke: item.color === 'orange' ? '#ffc485' : '#FF4646',zIndex: 3 } : {stroke: '#479AB7', zIndex: 3}
//         }
//       });
//         graph.updateData({
//           nodes: nodeDatas.value,
//           edges: edgesDatas.value,});
//          graph.render();
//       })
// }, 10000);
</script>
<style scoped>
#container {
  width: 100%;
  height: 100%;
  /* border: 1px solid #e8e8e8; */
  border-radius: 6px;
  /* transform: rotate(45deg); */
}
</style>
