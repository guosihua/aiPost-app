export function getPieOption({ title, data, color }) {
  const total = data.length > 0 ? (data && data.map(item => item.value).reduce((n, m) => n + m)) : 0

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      // top: '86%',
      bottom: true,
      left: 'center',
    },
    title: [
      {
        show: true,
        text: title,
        textStyle: { fontSize: 15 },
        left: 'center',
      },
      {
        show: true,
        text: '检查项总数',
        subtext: total || '0',
        textStyle: {
          color: '#999',
          fontSize: 12,
          fontWeight: 500,
        },
        subtextStyle: {
          color: '#4C5058',
          fontSize: 18,
        },
        left: 'center',
        top: '42%',
      },
    ],
    series: [
      {
        name: '',
        type: 'pie',
        // top: 20,
        // bottom: 40,
        stillShowZeroSum: false,
        color,
        radius: ['30%', '50%'],
        label: {
          position: 'outer',
          // alignTo: 'labelLine',
          bleedMargin: 1,
          formatter: '{name|{b}}\n{time|{c} ({d}%)}',
          rich: {
            name: {
              color: '#4C5058',
            },
            time: {
              color: '#999',
              fontSize: 12,
            },
          },
        },
        labelLine: {
          length: 10,
          length2: 10,
        },
        emphasis: {
          focus: 'series',
          blurScope: 'coordinateSystem',
        },
        data,
      },
    ],
  }
}
