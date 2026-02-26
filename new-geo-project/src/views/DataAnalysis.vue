<template>
  <div class="data-analysis">
    <a-card class="main-card">
      <div class="header-section">
        <h2 class="page-title">数据分析</h2>
        <div class="header-actions">
          <a-button type="primary" icon="download" class="export-btn" @click="exportData">导出数据</a-button>
          <a-button icon="sync" class="refresh-btn" @click="refreshData">刷新数据</a-button>
        </div>
      </div>
      
      <!-- 品牌选项卡 -->
      <div class="brand-tabs">
        <a-radio-group v-model="currentBrand" @change="handleBrandChange">
          <a-radio-button v-for="brand in brands" :key="brand.id" :value="brand.name">
            {{ brand.name }}
          </a-radio-button>
        </a-radio-group>
      </div>
      
      <!-- 核心数据指标 -->
      <a-row :gutter="16" class="stats-row">
        <a-col :span="6">
          <a-card class="stat-card">
            <a-statistic title="总监测任务" :value="128" :precision="0">
              <template slot="suffix">
                <span class="stat-trend positive"><a-icon type="arrow-up" /> 12%</span>
              </template>
            </a-statistic>
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card class="stat-card">
            <a-statistic title="品牌提及数" :value="256" :precision="0">
              <template slot="suffix">
                <span class="stat-trend positive"><a-icon type="arrow-up" /> 8%</span>
              </template>
            </a-statistic>
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card class="stat-card">
            <a-statistic title="品牌推荐数" :value="189" :precision="0">
              <template slot="suffix">
                <span class="stat-trend positive"><a-icon type="arrow-up" /> 6%</span>
              </template>
            </a-statistic>
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card class="stat-card">
            <a-statistic title="内容发布数" :value="64" :precision="0">
              <template slot="suffix">
                <span class="stat-trend positive"><a-icon type="arrow-up" /> 8%</span>
              </template>
            </a-statistic>
          </a-card>
        </a-col>
      </a-row>
      
      <!-- 品牌提及趋势 -->
      <a-card class="content-performance-card">
        <template slot="title">
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 16px; font-weight: 600; color: #333333;">
            <span>品牌提及趋势</span>
            <div style="display: flex; gap: 12px; align-items: center;">
              <a-select v-model="selectedPlatform" style="width: 120px" @change="handlePlatformChange">
                <a-select-option value="">全部平台</a-select-option>
                <a-select-option v-for="platform in aiPlatforms" :key="platform.id" :value="platform.name">{{ platform.name }}</a-select-option>
              </a-select>
              <a-select v-model="contentPeriod" style="width: 120px" @change="updateContentPerformanceChart">
                <a-select-option value="7">近7天</a-select-option>
                <a-select-option value="30">近30天</a-select-option>
                <a-select-option value="90">近90天</a-select-option>
              </a-select>
            </div>
          </div>
        </template>
        <div ref="contentPerformanceChart" class="chart-container"></div>
      </a-card>
      
      <!-- 关键词分析 -->
      <a-card class="keyword-card">
        <template slot="title">
          <div class="chart-title">
            <span>关键词分析</span>
            <div class="chart-controls">
              <a-select v-model="selectedPlatform" style="width: 120px" @change="handlePlatformChange">
                <a-select-option value="">全部平台</a-select-option>
                <a-select-option v-for="platform in aiPlatforms" :key="platform.id" :value="platform.name">{{ platform.name }}</a-select-option>
              </a-select>
            </div>
          </div>
        </template>
        <a-table :columns="keywordColumns" :data-source="keywords" row-key="id" class="keyword-table">
          <template slot="sentiment" slot-scope="text">
            <a-tag :color="text === 'positive' ? 'green' : text === 'negative' ? 'red' : 'default'">
              {{ text === 'positive' ? '正面' : text === 'negative' ? '负面' : '中性' }}
            </a-tag>
          </template>
        </a-table>
      </a-card>
      
      <!-- 平台分布和平台提及分析 -->
      <a-row :gutter="16" class="charts-row">
        <a-col :span="12">
          <a-card class="chart-card">
            <template slot="title">
              <div class="chart-title">
                <span>平台分布</span>
                <div class="chart-controls">
                  <a-select v-model="platformType" style="width: 120px" @change="updatePlatformChart">
                    <a-select-option value="all">全部平台</a-select-option>
                    <a-select-option value="抖音">抖音</a-select-option>
                    <a-select-option value="今日头条">今日头条</a-select-option>
                    <a-select-option value="知乎">知乎</a-select-option>
                    <a-select-option value="小红书">小红书</a-select-option>
                  </a-select>
                </div>
              </div>
            </template>
            <div ref="platformChart" class="chart-container"></div>
          </a-card>
        </a-col>
        <a-col :span="12">
          <a-card class="chart-card">
            <template slot="title">
              <div class="chart-title">
                <span>平台提及分析</span>
              </div>
            </template>
            <a-table :columns="platformColumns" :data-source="platformData" row-key="id" class="content-data-table" :pagination="false"></a-table>
          </a-card>
        </a-col>
      </a-row>
      
      <!-- 文章提及分析 -->
      <a-row :gutter="16" class="charts-row">
        <a-col :span="24">
          <a-card class="chart-card">
            <template slot="title">
              <div class="chart-title">
                <span>提及文章</span>
                <div class="chart-controls">
                  <a-select v-model="selectedPublishPlatform" style="width: 120px" @change="handlePublishPlatformChange">
                    <a-select-option value="">全部平台</a-select-option>
                    <a-select-option value="知乎">知乎</a-select-option>
                    <a-select-option value="小红书">小红书</a-select-option>
                    <a-select-option value="抖音">抖音</a-select-option>
                    <a-select-option value="今日头条">今日头条</a-select-option>
                    <a-select-option value="百度">百度</a-select-option>
                    <a-select-option value="微博">微博</a-select-option>
                  </a-select>
                </div>
              </div>
            </template>
            <a-table :columns="referenceColumns" :data-source="filteredReferenceData" row-key="id">
              <template slot="referencePlatforms" slot-scope="text">
                <div v-if="Array.isArray(text)">
                  <a-tag v-for="(platform, index) in text" :key="index" style="margin-right: 4px;">{{ platform }}</a-tag>
                </div>
                <span v-else>{{ text }}</span>
              </template>
              <template slot="action" slot-scope="record">
                <a-button type="link" size="small" @click="viewOriginalArticle(record.originalUrl)">原文</a-button>
              </template>
            </a-table>
          </a-card>
        </a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  data() {
    return {
      platformType: 'all',
      contentPeriod: '30',
      // 品牌数据
      brands: [
        { id: 1, name: '领克' },
        { id: 2, name: '特斯拉' },
        { id: 3, name: '比亚迪' },
        { id: 4, name: '小鹏' },
        { id: 5, name: '蔚来' },
        { id: 6, name: '猛士' }
      ],
      // 当前选中的品牌
      currentBrand: '领克',
      // AI平台数据
      aiPlatforms: [
        { id: 1, name: '全部平台' },
        { id: 2, name: '豆包' },
        { id: 3, name: 'Kimi' },
        { id: 4, name: '文心一言' },
        { id: 5, name: '通义千问' },
        { id: 6, name: 'DeepSeek' },
        { id: 7, name: '元宝' }
      ],
      // 当前选中的AI平台
      selectedPlatform: '',
      // 当前选中的发布平台（用于提及文章筛选）
      selectedPublishPlatform: '',
      keywords: [
          { id: 1, keyword: '领克01', brand: '领克', sentiment: 'positive', count: 128, recommendCount: 89, ghsScore: 95 },
          { id: 2, keyword: '领克新能源', brand: '领克', sentiment: 'positive', count: 96, recommendCount: 72, ghsScore: 92 },
          { id: 3, keyword: '领克汽车', brand: '领克', sentiment: 'positive', count: 84, recommendCount: 65, ghsScore: 88 },
          { id: 4, keyword: '领克03', brand: '领克', sentiment: 'positive', count: 72, recommendCount: 58, ghsScore: 85 },
          { id: 5, keyword: '领克价格', brand: '领克', sentiment: 'neutral', count: 48, recommendCount: 32, ghsScore: 75 }
        ],
        keywordColumns: [
          { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
          { title: '关键词', dataIndex: 'keyword', key: 'keyword', width: 120 },
          { title: '品牌', dataIndex: 'brand', key: 'brand', width: 80 },
          { title: '情感', dataIndex: 'sentiment', key: 'sentiment', width: 80, scopedSlots: { customRender: 'sentiment' } },
          { title: '提及次数', dataIndex: 'count', key: 'count', width: 100 },
          { title: '推荐次数', dataIndex: 'recommendCount', key: 'recommendCount', width: 100 },
          { title: 'GHS评分', dataIndex: 'ghsScore', key: 'ghsScore', width: 100 }
        ],
      // 发布平台提及分析数据
      platformData: [
        { id: 1, publishPlatform: '知乎', articleCount: 120, referenceCount: 85, referenceRatio: '70.8%' },
        { id: 2, publishPlatform: '小红书', articleCount: 95, referenceCount: 68, referenceRatio: '71.6%' },
        { id: 3, publishPlatform: '抖音', articleCount: 150, referenceCount: 92, referenceRatio: '61.3%' },
        { id: 4, publishPlatform: '今日头条', articleCount: 85, referenceCount: 52, referenceRatio: '61.2%' },
        { id: 5, publishPlatform: '百度', articleCount: 200, referenceCount: 110, referenceRatio: '55.0%' },
        { id: 6, publishPlatform: '微博', articleCount: 180, referenceCount: 95, referenceRatio: '52.8%' }
      ],
      // 平台提及分析列配置
      platformColumns: [
        { title: '发布平台', dataIndex: 'publishPlatform', key: 'publishPlatform', width: '25%' },
        { title: '发文数', dataIndex: 'articleCount', key: 'articleCount', width: '20%' },
        { title: '提及次数', dataIndex: 'referenceCount', key: 'referenceCount', width: '25%' },
        { title: '提及占比', dataIndex: 'referenceRatio', key: 'referenceRatio', width: '30%' }
      ],
      // 提及文章数据
      referenceData: [
        { id: 1, title: '2026款宝马X5驾驶体验：豪华与性能的完美结合', publishPlatform: '知乎', referenceCount: 45, referencePlatforms: ['豆包', 'Kimi'], publishTime: '2024-01-30 10:00', originalUrl: 'https://zhihu.com/p/123456' },
        { id: 2, title: '奔驰EQS纯电轿车续航测试：真实路况下的表现', publishPlatform: '小红书', referenceCount: 38, referencePlatforms: ['豆包', '文心一言'], publishTime: '2024-01-29 15:30', originalUrl: 'https://xiaohongshu.com/789012' },
        { id: 3, title: '奥迪Q7 45 TFSI quattro深度评测：全能型SUV之选', publishPlatform: '抖音', referenceCount: 52, referencePlatforms: ['Kimi', '通义千问'], publishTime: '2024-01-28 09:00', originalUrl: 'https://douyin.com/video/345678' },
        { id: 4, title: '保时捷911 Carrera S赛道体验：经典跑车的现代演绎', publishPlatform: '今日头条', referenceCount: 31, referencePlatforms: ['豆包', 'DeepSeek'], publishTime: '2024-01-27 14:00', originalUrl: 'https://toutiao.com/a456789' },
        { id: 5, title: '丰田凯美瑞混动版使用一年心得：省油省心的家用车', publishPlatform: '百度', referenceCount: 42, referencePlatforms: ['Kimi', '元宝'], publishTime: '2024-01-26 11:30', originalUrl: 'https://baidu.com/article/567890' }
      ],
      // 文章提及分析列配置
      referenceColumns: [
        { 
          title: '标题', 
          dataIndex: 'title', 
          key: 'title', 
          width: '30%'
        },
        { title: '发布平台', dataIndex: 'publishPlatform', key: 'publishPlatform', width: '15%' },
        { title: '提及次数', dataIndex: 'referenceCount', key: 'referenceCount', width: '10%' },
        { 
          title: '提及平台', 
          dataIndex: 'referencePlatforms', 
          key: 'referencePlatforms', 
          width: '20%',
          scopedSlots: { customRender: 'referencePlatforms' }
        },
        { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime', width: '15%' },
        { 
          title: '操作', 
          key: 'action', 
          width: '10%',
          scopedSlots: { customRender: 'action' }
        }
      ],
      platformChart: null,
      contentPerformanceChart: null,
      publishingEffectChart: null
    }
  },
  mounted() {
    this.$nextTick(() => {
      // 延迟一点时间确保DOM完全渲染
      setTimeout(() => {
        this.initCharts()
      }, 100)
    })
    
    // 响应式调整
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    
    // 销毁图表实例
    if (this.trendChart) {
      this.trendChart.dispose()
    }
    if (this.platformChart) {
      this.platformChart.dispose()
    }
    if (this.contentPerformanceChart) {
      this.contentPerformanceChart.dispose()
    }
    if (this.publishingEffectChart) {
      this.publishingEffectChart.dispose()
    }
  },
  computed: {
    // 筛选后的提及文章数据
    filteredReferenceData() {
      if (!this.selectedPublishPlatform) {
        return this.referenceData
      }
      return this.referenceData.filter(item => 
        item.publishPlatform === this.selectedPublishPlatform
      )
    }
  },
  methods: {
    initCharts() {
      this.initPlatformChart()
      this.initContentPerformanceChart()
      this.initPublishingEffectChart()
    },

    initPlatformChart() {
      if (this.$refs.platformChart) {
        this.platformChart = echarts.init(this.$refs.platformChart)
        this.updatePlatformChart()
      }
    },
    
    initContentPerformanceChart() {
      if (this.$refs.contentPerformanceChart) {
        this.contentPerformanceChart = echarts.init(this.$refs.contentPerformanceChart)
        this.updateContentPerformanceChart()
      }
    },
    
    initPublishingEffectChart() {
      if (this.$refs.publishingEffectChart) {
        this.publishingEffectChart = echarts.init(this.$refs.publishingEffectChart)
        this.updatePublishingEffectChart()
      }
    },

    updatePlatformChart() {
      if (!this.platformChart) return
      
      let platformData = []
      
      if (this.platformType === 'all') {
        platformData = [
          { value: 30, name: '抖音' },
          { value: 25, name: '知乎' },
          { value: 20, name: '小红书' },
          { value: 15, name: '今日头条' },
          { value: 10, name: '其他' }
        ]
      } else if (this.platformType === '抖音') {
        platformData = [
          { value: 40, name: '短视频' },
          { value: 30, name: '直播' },
          { value: 20, name: '图文' },
          { value: 10, name: '其他' }
        ]
      } else if (this.platformType === '今日头条') {
        platformData = [
          { value: 35, name: '新闻' },
          { value: 25, name: '评论' },
          { value: 20, name: '问答' },
          { value: 20, name: '其他' }
        ]
      } else if (this.platformType === '知乎') {
        platformData = [
          { value: 45, name: '问答' },
          { value: 25, name: '文章' },
          { value: 20, name: '专栏' },
          { value: 10, name: '其他' }
        ]
      } else if (this.platformType === '小红书') {
        platformData = [
          { value: 40, name: '图文' },
          { value: 30, name: '短视频' },
          { value: 20, name: '直播' },
          { value: 10, name: '其他' }
        ]
      }
      
      const platformOption = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#1890ff',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        legend: {
          orient: 'horizontal',
          bottom: 10,
          left: 'center',
          textStyle: {
            fontSize: 12
          },
          itemGap: 15
        },
        series: [
          {
            name: '平台分布',
            type: 'pie',
            radius: ['40%', '65%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '16',
                fontWeight: 'bold'
              },
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            labelLine: {
              show: false
            },
            data: platformData
          }
        ]
      }
      
      this.platformChart.setOption(platformOption)
    },
    
    updateContentPerformanceChart() {
      if (!this.contentPerformanceChart) return
      
      const days = []
      const mentionData = []
      const recommendData = []
      
      // 根据选择的时间周期生成数据
      if (this.contentPeriod === '7') {
        for (let i = 6; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          days.push(`${date.getMonth() + 1}/${date.getDate()}`)
          // 生成有趋势的数据，而不是完全随机
          const baseMention = 50 + i * 10
          const baseRecommend = 20 + i * 5
          mentionData.push(Math.floor(Math.random() * 30) + baseMention)
          recommendData.push(Math.floor(Math.random() * 15) + baseRecommend)
        }
      } else if (this.contentPeriod === '30') {
        for (let i = 29; i >= 0; i -= 3) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          days.push(`${date.getMonth() + 1}/${date.getDate()}`)
          const baseMention = 80 + (29 - i) * 3
          const baseRecommend = 30 + (29 - i) * 1.5
          mentionData.push(Math.floor(Math.random() * 50) + baseMention)
          recommendData.push(Math.floor(Math.random() * 20) + baseRecommend)
        }
      } else if (this.contentPeriod === '90') {
        for (let i = 89; i >= 0; i -= 10) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          days.push(`${date.getMonth() + 1}/${date.getDate()}`)
          const baseMention = 100 + (89 - i) * 2
          const baseRecommend = 50 + (89 - i) * 1
          mentionData.push(Math.floor(Math.random() * 60) + baseMention)
          recommendData.push(Math.floor(Math.random() * 25) + baseRecommend)
        }
      }
      
      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#1890ff',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        legend: {
          data: ['提及数', '推荐数'],
          bottom: 10,
          textStyle: {
            fontSize: 12
          },
          itemGap: 15
        },
        grid: {
          left: '5%',
          right: '5%',
          bottom: '25%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: days,
          axisLine: {
            lineStyle: {
              color: '#e8e8e8'
            }
          },
          axisLabel: {
            fontSize: 12,
            rotate: 45,
            interval: 0
          }
        },
        yAxis: {
          type: 'value',
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          splitLine: {
            lineStyle: {
              color: '#f0f0f0'
            }
          },
          axisLabel: {
            fontSize: 12
          }
        },
        series: [
          {
            name: '提及数',
            type: 'line',
            data: mentionData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
              width: 3,
              color: '#1890ff'
            },
            itemStyle: {
              color: '#1890ff',
              borderColor: '#fff',
              borderWidth: 2
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
                { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
              ])
            }
          },
          {
            name: '推荐数',
            type: 'line',
            data: recommendData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
              width: 3,
              color: '#52c41a'
            },
            itemStyle: {
              color: '#52c41a',
              borderColor: '#fff',
              borderWidth: 2
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
                { offset: 1, color: 'rgba(82, 196, 26, 0.05)' }
              ])
            }
          }
        ]
      }
      
      this.contentPerformanceChart.setOption(option)
    },
    
    updatePublishingEffectChart() {
      if (!this.publishingEffectChart) return
      
      const platforms = ['抖音', '知乎', '小红书', '今日头条']
      const viewData = [156, 234, 178, 256]
      const interactionData = [89, 156, 98, 145]
      const interactionRateData = [92, 95, 91, 93]
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#1890ff',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        legend: {
          data: ['访问量', '互动量', '互动率'],
          bottom: 10,
          textStyle: {
            fontSize: 12
          },
          itemGap: 15
        },
        grid: {
          left: '5%',
          right: '5%',
          bottom: '25%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: platforms,
          axisLine: {
            lineStyle: {
              color: '#e8e8e8'
            }
          },
          axisLabel: {
            fontSize: 12,
            interval: 0
          }
        },
        yAxis: [
          {
            type: 'value',
            name: '数量',
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            splitLine: {
              lineStyle: {
                color: '#f0f0f0'
              }
            },
            axisLabel: {
              fontSize: 12
            }
          },
          {
            type: 'value',
            name: '互动率(%)',
            min: 80,
            max: 100,
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            splitLine: {
              show: false
            },
            axisLabel: {
              fontSize: 12
            }
          }
        ],
        series: [
          {
            name: '访问量',
            type: 'bar',
            data: viewData,
            itemStyle: {
              color: '#1890ff'
            }
          },
          {
            name: '互动量',
            type: 'bar',
            data: interactionData,
            itemStyle: {
              color: '#52c41a'
            }
          },
          {
            name: '互动率',
            type: 'line',
            yAxisIndex: 1,
            data: interactionRateData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
              width: 3,
              color: '#faad14'
            },
            itemStyle: {
              color: '#faad14',
              borderColor: '#fff',
              borderWidth: 2
            }
          }
        ]
      }
      
      this.publishingEffectChart.setOption(option)
    },
    
    exportData() {
      this.$message.success('数据导出功能开发中')
    },
    
    refreshData() {
      this.initCharts()
      this.$message.success('数据已刷新')
    },
    
    // 品牌切换处理
    handleBrandChange() {
      this.initCharts()
      this.$message.success(`已切换到${this.currentBrand}品牌数据`)
    },

    // 平台切换处理
    handlePlatformChange() {
      this.initCharts()
      this.$message.success(`已切换到${this.selectedPlatform || '全部'}平台数据`)
    },
    
    handleResize() {
      if (this.platformChart) {
        this.platformChart.resize()
      }
      if (this.contentPerformanceChart) {
        this.contentPerformanceChart.resize()
      }
      if (this.publishingEffectChart) {
        this.publishingEffectChart.resize()
      }
    },
    
    // 查看原文
    viewOriginalArticle(url) {
      if (url) {
        window.open(url, '_blank')
      }
    },
    
    // 发布平台切换处理
    handlePublishPlatformChange() {
      this.$message.success(`已切换到${this.selectedPublishPlatform || '全部'}发布平台数据`)
    }
  }
}
</script>

<style scoped>
.data-analysis {
  padding: 24px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 64px);
}

/* 主卡片样式 */
.main-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  background-color: #ffffff;
}

/* 头部样式 */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333333;
  letter-spacing: 0.5px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.export-btn, .refresh-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
}

/* 品牌选项卡样式 */
.brand-tabs {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.brand-tabs .ant-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-start;
}

.brand-tabs .ant-radio-button-wrapper {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid #e8e8e8;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
}

.brand-tabs .ant-radio-button-wrapper:hover {
  color: #1890ff;
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
  transform: translateY(-2px);
}

.brand-tabs .ant-radio-button-wrapper-checked {
  background: linear-gradient(135deg, #1890ff 0%, #36cfc9 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.3);
  transform: translateY(-2px);
}

.brand-tabs .ant-radio-button-wrapper-checked:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #69c0ff 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 20px rgba(24, 144, 255, 0.4);
}

/* 品牌选项卡动画效果 */
.brand-tabs .ant-radio-button-wrapper {
  position: relative;
  overflow: hidden;
}

.brand-tabs .ant-radio-button-wrapper:before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.brand-tabs .ant-radio-button-wrapper:hover:before {
  left: 100%;
}

.brand-tabs .ant-radio-button-wrapper-checked:before {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
}

/* AI平台选项卡样式 */
.platform-tabs {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.platform-tabs .ant-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.platform-tabs .ant-radio-button-wrapper {
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e8e8e8;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  background-color: #ffffff;
}

.platform-tabs .ant-radio-button-wrapper:hover {
  color: #36cfc9;
  border-color: #36cfc9;
  box-shadow: 0 3px 8px rgba(54, 207, 201, 0.15);
  transform: translateY(-1px);
}

.platform-tabs .ant-radio-button-wrapper-checked {
  background: linear-gradient(135deg, #36cfc9 0%, #1890ff 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 4px 12px rgba(54, 207, 201, 0.3);
  transform: translateY(-1px);
}

.platform-tabs .ant-radio-button-wrapper-checked:hover {
  background: linear-gradient(135deg, #65d6cb 0%, #40a9ff 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 6px 16px rgba(54, 207, 201, 0.4);
}

/* AI平台选项卡动画效果 */
.platform-tabs .ant-radio-button-wrapper {
  position: relative;
  overflow: hidden;
}

.platform-tabs .ant-radio-button-wrapper:before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.platform-tabs .ant-radio-button-wrapper:hover:before {
  left: 100%;
}

.platform-tabs .ant-radio-button-wrapper-checked:before {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
}

.export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.refresh-btn:hover {
  background-color: #f0f0f0;
}

/* 统计卡片样式 */
.stats-row {
  margin: 0 24px 24px;
}

.stat-card {
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e8e8e8;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.15);
  border-color: #1890ff;
}

/* 统计数字样式 */
.ant-statistic-title {
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.ant-statistic-content-value {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
}

.ant-statistic-content-suffix {
  font-size: 14px;
  font-weight: 600;
  margin-left: 8px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
}

.stat-trend.positive {
  color: #52c41a;
}

.stat-trend.negative {
  color: #ff4d4f;
}

/* 内容表现分析卡片 */
.content-performance-card {
  margin: 0 24px 24px;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  height: 480px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e8e8e8;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

.content-performance-card:hover {
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.15);
  border-color: #1890ff;
  transform: translateY(-4px);
}

/* 图表行样式 */
.charts-row {
  margin: 0 24px 24px;
}

.chart-card {
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  height: auto;
  min-height: 380px;
  border: 1px solid #e8e8e8;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

.chart-card:hover {
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.15);
  border-color: #1890ff;
  transform: translateY(-4px);
}

/* 发布效果分析卡片 */
.publishing-effect-card {
  margin: 0 24px 24px;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  height: 420px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e8e8e8;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

.publishing-effect-card:hover {
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.15);
  border-color: #1890ff;
  transform: translateY(-4px);
}

/* 图表标题样式 */
.chart-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
}

.chart-controls {
  display: flex;
  gap: 8px;
}

.chart-container {
  width: 100%;
  height: 400px;
}

/* 关键词卡片样式 */
.keyword-card {
  margin: 0 24px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.keyword-table {
  margin: 0;
}

.keyword-table .ant-table-thead > tr > th {
  font-weight: 600;
  background-color: #fafafa;
}

.keyword-table .ant-table-tbody > tr:hover > td {
  background-color: #f6f8fa;
}

/* 表格样式 */
.content-data-table {
  margin: 0;
}

.content-data-table .ant-table-thead > tr > th {
  font-weight: 600;
  background-color: #fafafa;
}

.content-data-table .ant-table-tbody > tr:hover > td {
  background-color: #f6f8fa;
}

/* 调小列表行间距 */
.content-data-table .ant-table-tbody > tr > td {
  padding: 8px 16px;
}

/* 隐藏表格顶部标题区域 */
.content-data-table .ant-table-title {
  display: none;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .data-analysis {
    padding: 16px;
  }
  
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .stats-row {
    margin: 16px;
  }
  
  .content-performance-card,
  .publishing-effect-card {
    margin: 0 16px 16px;
    height: 300px;
  }
  
  .charts-row {
    margin: 0 16px 16px;
  }
  
  .chart-card {
    height: 300px;
  }
  
  .keyword-card,
  .content-list-card {
    margin: 0 16px 16px;
  }
  
  .chart-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .chart-controls {
    width: 100%;
  }
  
  .chart-controls .ant-select {
    width: 100% !important;
  }
  
  /* 响应式调整内容提及分析布局 */
  .content-data-table .ant-table-thead > tr > th {
    font-size: 12px;
  }
  
  .content-data-table .ant-table-tbody > tr > td {
    font-size: 12px;
  }
  
  /* 调整表格列宽 */
  .platformColumns {
    width: 100px;
  }
  
  .contentColumns {
    width: 120px;
  }
  
  /* 确保表格在移动端正确显示 */
  .content-data-table {
    overflow-x: auto;
  }
  
  /* 确保卡片在移动端正确显示 */
  .chart-card {
    height: auto;
    min-height: 300px;
  }
}
</style>