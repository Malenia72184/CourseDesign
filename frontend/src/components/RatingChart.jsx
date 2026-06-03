import ReactECharts from 'echarts-for-react'

export default function RatingChart({ distribution }) {
  // distribution: [{ Score, Cnt }]
  const counts = [1, 2, 3, 4, 5].map((s) => {
    const found = distribution.find((d) => Number(d.Score) === s)
    return found ? Number(found.Cnt) : 0
  })

  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    xAxis: {
      type: 'category',
      data: ['1 星', '2 星', '3 星', '4 星', '5 星'],
    },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'bar',
        data: counts,
        barWidth: '50%',
        itemStyle: {
          color: '#2f54eb',
          borderRadius: [6, 6, 0, 0],
        },
        label: { show: true, position: 'top' },
      },
    ],
  }

  return <ReactECharts option={option} style={{ height: 240 }} />
}
