<template>
  <div class="home-page">
    <!-- 便捷监测入口 -->
    <a-card title="便捷监测入口" style="margin-bottom: 16px">
      <div class="monitoring-form-container">
        <a-form layout="inline" @submit="handleMonitoring" ref="monitoringForm" style="width: 100%">
          <a-form-item label="品牌">
            <a-select v-model="monitoringForm.brand" placeholder="请选择品牌" style="width: 160px">
              <a-select-option v-for="brand in brands" :key="brand.id" :value="brand.name">{{ brand.name }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="车型">
            <a-select v-model="monitoringForm.model" placeholder="请选择车型" style="width: 160px">
              <a-select-option v-for="model in models" :key="model.id" :value="model.name">{{ model.name }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="关键词">
            <a-input v-model="monitoringForm.keyword" placeholder="请输入关键词" style="width: 200px" />
          </a-form-item>
          <a-form-item label="AI平台">
            <a-select v-model="monitoringForm.platforms" mode="multiple" placeholder="请选择平台" style="width: 220px">
              <a-select-option v-for="platform in aiPlatforms" :key="platform.id" :value="platform.name">{{ platform.name }}</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" html-type="submit">开始监测</a-button>
          </a-form-item>
        </a-form>
      </div>
    </a-card>
    
    <!-- 监测结果 -->
    <a-card v-if="showMonitoringResults" style="margin-bottom: 24px">
      <div slot="title" class="card-title">
        <span>监测结果</span>
        <a-icon :type="isResultsExpanded ? 'up' : 'down'" @click="toggleResultsExpand" style="cursor: pointer; margin-left: 8px" />
      </div>
      <div v-if="isResultsExpanded" class="data-dashboard">
        <div class="monitoring-info">
          <div class="info-item">
            <span class="info-label">监测品牌：</span>
            <span class="info-value">{{ currentMonitoringParams.brand }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">监测关键词：</span>
            <span class="info-value">{{ currentMonitoringParams.keyword }}</span>
          </div>
        </div>
        <div class="dashboard-metrics">
          <div class="metric-item">
            <div class="metric-label">品牌GHS评分</div>
            <div class="metric-value">{{ monitoringResults.brandScore }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">品牌提及次数</div>
            <div class="metric-value">{{ monitoringResults.brandMentionCount }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">品牌推荐次数</div>
            <div class="metric-value">{{ monitoringResults.brandRecommendCount }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">竞品提及次数</div>
            <div class="metric-value">{{ monitoringResults.competitorMentionCount }}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">竞品推荐次数</div>
            <div class="metric-value">{{ monitoringResults.competitorRecommendCount }}</div>
          </div>
        </div>
        
        <!-- 平台卡片 -->
        <div class="platform-cards-container">
          <div class="platform-cards">
            <div class="platform-card" v-for="platform in monitoringResults.platforms" :key="platform.name">
              <div class="platform-header">
                <div class="platform-name">{{ platform.name }}</div>
                <a-button type="link" @click="viewPlatformResults(platform)">查看</a-button>
              </div>
              <div class="platform-stats">
                <div class="stat-item">
                  <div class="stat-label">GHS评分</div>
                  <div class="stat-value">{{ platform.ghsScore || 0 }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">提及次数</div>
                  <div class="stat-value">{{ platform.mentionCount }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">推荐次数</div>
                  <div class="stat-value">{{ platform.recommendCount || 0 }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">情感</div>
                  <div class="stat-value sentiment">
                    <a-tag :color="platform.sentiment === 'positive' ? 'green' : platform.sentiment === 'negative' ? 'red' : 'default'">
                      {{ platform.sentiment === 'positive' ? '正面' : platform.sentiment === 'negative' ? '负面' : '中性' }}
                    </a-tag>
                    <span class="sentiment-score">{{ platform.sentimentScore }}%</span>
                  </div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">竞品</div>
                  <div class="stat-value competitors">{{ platform.competitors || '无' }}</div>
                </div>
                <div class="stat-divider"></div>
                <div class="source-container">
                  <div class="source-platforms">
                    <div class="platform-avatar" style="--index: 0">今日</div>
                    <div class="platform-avatar" style="--index: 1">知乎</div>
                  </div>
                  <div class="article-count">{{ platform.articleCount || 0 }}篇</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 关联问题 -->
        <div class="ai-questions-section">
          <div class="section-title">
            <a-icon type="question-circle" style="margin-right: 6px" />
            <span>关联问题</span>
          </div>
          <div class="ai-questions-grid">
            <div class="ai-question-item" v-for="(question, index) in aiQuestions" :key="index">
              <div class="question-content">
                <div class="question-main">
                  <span class="question-number">{{ index + 1 }}</span>
                  <span class="question-text">{{ question.text }}</span>
                  <span class="question-hot">
                    <a-icon type="fire" style="margin-right: 2px" />
                    {{ question.hot }}
                  </span>
                </div>
                <span class="question-tag">{{ question.tag }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </a-card>
    
    <!-- 平台结果抽屉 -->
    <a-drawer v-model="platformResultsVisible" placement="right" :width="900" :closable="true">
      <div slot="title" class="drawer-title-with-time">
        <span>{{ platformResultsTitle }}</span>
        <span class="update-time" v-if="selectedPlatformResult && selectedPlatformResult.timestamp">
          更新时间：{{ selectedPlatformResult.timestamp }}
        </span>
      </div>
      <div v-if="selectedPlatformResult" class="platform-results-content">
        <!-- 顶部关键数据信息 -->
        <div class="key-metrics-section">
          <div class="metrics-grid">
            <div class="metric-item">
              <span class="metric-label">品牌</span>
              <span class="metric-value">{{ selectedPlatformResult.brand }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">关键词</span>
              <span class="metric-value keyword">{{ selectedPlatformResult.keyword }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">GHS评分</span>
              <span class="metric-value score">{{ selectedPlatformResult.gshScore || 0 }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">提及次数</span>
              <span class="metric-value count">{{ selectedPlatformResult.mentionCount }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">推荐次数</span>
              <span class="metric-value recommend">{{ selectedPlatformResult.recommendCount || 0 }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">情感</span>
              <span class="metric-value sentiment">
                <a-tag :color="selectedPlatformResult.sentiment === 'positive' ? 'green' : 'red'">
                  {{ selectedPlatformResult.sentiment === 'positive' ? '正面' : '负面' }}
                </a-tag>
                <span class="sentiment-score">{{ selectedPlatformResult.sentimentScore || 0 }}%</span>
              </span>
            </div>
          </div>
        </div>
        
        <a-divider class="section-divider" />
        
        <!-- 对话内容 -->
        <div class="conversation-section">
          <h3 class="result-title">对话内容</h3>
          
          <!-- 对话容器 -->
          <div class="dialog-container">
            <!-- 用户消息 -->
            <div class="dialog-item user-dialog">
              <div class="dialog-avatar user-avatar">
                <span class="avatar-icon">👤</span>
              </div>
              <div class="dialog-content">
                <div class="dialog-header">
                  <span class="dialog-sender">用户</span>
                  <span class="dialog-time">{{ selectedPlatformResult.conversation.user.time }}</span>
                </div>
                <div class="dialog-message">
                  {{ selectedPlatformResult.conversation.user.message }}
                </div>
              </div>
            </div>
            
            <!-- AI消息 -->
            <div class="dialog-item ai-dialog">
              <div class="dialog-avatar ai-avatar">
                <span class="avatar-icon">🤖</span>
              </div>
              <div class="dialog-content">
                <div class="dialog-header">
                  <span class="dialog-sender">{{ selectedPlatformResult.platform }}</span>
                  <span class="dialog-time">{{ selectedPlatformResult.conversation.ai.time }}</span>
                </div>
                <div class="dialog-message content-with-keywords">
                  {{ selectedPlatformResult.conversation.ai.message }}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <a-divider class="section-divider" />
        
        <!-- 关联问题 -->
        <div class="related-questions-section">
          <h3 class="result-title">关联问题</h3>
          <div class="ai-questions-grid">
            <div class="ai-question-item" v-for="(question, index) in selectedPlatformResult.relatedQuestions" :key="index">
              <div class="question-content">
                <div class="question-main">
                  <span class="question-number">{{ index + 1 }}</span>
                  <span class="question-text">{{ question.text }}</span>
                  <span class="question-hot">
                    <a-icon type="fire" style="margin-right: 2px" />
                    {{ question.hot }}
                  </span>
                </div>
                <span class="question-tag">{{ question.type }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <a-divider class="section-divider" />
        
        <!-- 信源 -->
        <div class="sources-section">
          <h3 class="result-title">参考信息</h3>
          <div class="sources-list">
            <div v-for="(source, index) in selectedPlatformResult.sources" :key="index" class="source-item">
              <span class="source-index">{{ index + 1 }}.</span>
              <a :href="getSourceUrl(source)" target="_blank" class="source-link">{{ source }}</a>
            </div>
          </div>
        </div>
      </div>
    </a-drawer>
    
    <!-- 最近监测任务 -->
    <a-card title="最近监测任务">
      <a-table 
        :columns="taskColumns" 
        :data-source="recentTasks" 
        row-key="id"
        :pagination="{
          current: pageInfo.current,
          pageSize: pageInfo.pageSize,
          total: recentTasks.length,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: total => `共 ${total} 条记录`,
          onChange: this.handleTaskPageChange
        }"
      >
        <template slot="platforms" slot-scope="text">
          <a-tag v-for="(item, index) in text" :key="index" style="margin-right: 4px;">{{ item }}</a-tag>
        </template>
        <template slot="monitoringResult" slot-scope="text">
          <a-badge :status="text === '正常' ? 'success' : 'error'" :text="text" />
        </template>
        <template slot="status" slot-scope="text">
          <a-badge :status="text === '进行中' ? 'processing' : text === '已完成' ? 'success' : 'default'" :text="text" />
        </template>
        <template slot="action" slot-scope="record">
          <a-button type="link" @click="viewTaskDetail(record.id)">查看</a-button>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // 监测表单数据
      monitoringForm: {
        brand: '',
        model: '',
        keyword: '',
        platforms: []
      },
      // 品牌选项
      brands: [
        { id: 1, name: '领克', logoUrl: '', description: '吉利汽车旗下高端品牌' },
        { id: 2, name: '特斯拉', logoUrl: '', description: '美国电动汽车品牌' },
        { id: 3, name: '比亚迪', logoUrl: '', description: '中国新能源汽车品牌' },
        { id: 4, name: '小鹏', logoUrl: '', description: '中国智能电动汽车品牌' },
        { id: 5, name: '蔚来', logoUrl: '', description: '中国高端电动汽车品牌' },
        { id: 6, name: '猛士', logoUrl: '', description: '东风汽车旗下高端越野品牌' }
      ],
      // 车型选项
      models: [
        { id: 1, brandId: 1, name: '领克01', description: '紧凑型SUV' },
        { id: 2, brandId: 1, name: '领克02', description: '跨界SUV' },
        { id: 3, brandId: 1, name: '领克03', description: '紧凑型轿车' },
        { id: 4, brandId: 1, name: '领克05', description: '轿跑SUV' },
        { id: 5, brandId: 1, name: '领克06', description: '小型SUV' },
        { id: 6, brandId: 6, name: '917', description: '硬派越野车' },
        { id: 7, brandId: 6, name: 'M817', description: '豪华硬派越野车' }
      ],
      // AI平台选项
      aiPlatforms: [
        { id: 1, name: '豆包', url: 'https://www.doubao.com', status: '启用', apiKey: 'doubao_api_key', createdAt: '2024-01-10', type: 'ai' },
        { id: 2, name: 'Kimi', url: 'https://kimi.moonshot.cn', status: '启用', apiKey: 'kimi_api_key', createdAt: '2024-01-09', type: 'ai' },
        { id: 3, name: 'DeepSeek', url: 'https://www.deepseek.com', status: '启用', apiKey: 'deepseek_api_key', createdAt: '2024-01-08', type: 'ai' },
        { id: 4, name: '文心一言', url: 'https://yiyan.baidu.com', status: '启用', apiKey: 'wenxin_api_key', createdAt: '2024-01-07', type: 'ai' },
        { id: 5, name: '元宝', url: 'https://yuanbao.baidu.com', status: '启用', apiKey: 'yuanbao_api_key', createdAt: '2024-01-13', type: 'ai' },
        { id: 6, name: '百度AI', url: 'https://ai.baidu.com', status: '启用', apiKey: 'baidu_ai_api_key', createdAt: '2024-01-12', type: 'ai' },
        { id: 7, name: '通义千问', url: 'https://tongyi.aliyun.com', status: '启用', apiKey: 'tongyi_api_key', createdAt: '2024-01-11', type: 'ai' }
      ],
      // 最近监测任务
      recentTasks: [
        {
          id: 1,
          brand: '猛士',
          model: '917',
          keyword: '硬派越野推荐',
          platforms: ['豆包', 'Kimi'],
          frequency: '每日',
          monitoringResult: '正常',
          status: '进行中',
          lastRun: '2024-01-15 10:30'
        },
        {
          id: 2,
          brand: '领克',
          model: '01',
          keyword: '新能源汽车推荐',
          platforms: ['豆包', 'Kimi', 'DeepSeek'],
          frequency: '每日',
          monitoringResult: '异常',
          status: '已完成',
          lastRun: '2024-01-15 09:00'
        },
        {
          id: 3,
          brand: '特斯拉',
          model: 'Model Y',
          keyword: '电动汽车续航',
          platforms: ['文心一言', '元宝'],
          frequency: '每周',
          monitoringResult: '正常',
          status: '已完成',
          lastRun: '2024-01-14 14:00'
        }
      ],
      // 任务列表列配置
      taskColumns: [
        { title: '品牌', dataIndex: 'brand', key: 'brand' },
        { title: '车型', dataIndex: 'model', key: 'model' },
        { title: '关键词', dataIndex: 'keyword', key: 'keyword' },
        { title: '平台', dataIndex: 'platforms', key: 'platforms', scopedSlots: { customRender: 'platforms' } },
        { title: '频率', dataIndex: 'frequency', key: 'frequency' },
        { title: '监测结果', dataIndex: 'monitoringResult', key: 'monitoringResult', scopedSlots: { customRender: 'monitoringResult' } },
        { title: '状态', dataIndex: 'status', key: 'status', scopedSlots: { customRender: 'status' } },
        { title: '操作时间', dataIndex: 'lastRun', key: 'lastRun' },
        {
          title: '操作',
          key: 'action',
          scopedSlots: {
            customRender: 'action'
          }
        }
      ],
      // 监测结果显示控制
      showMonitoringResults: false,
      // 监测结果展开状态
      isResultsExpanded: true,
      // 当前监测参数
      currentMonitoringParams: {
        brand: '猛士',
        keyword: '硬派越野'
      },
      // 监测结果数据
      monitoringResults: {
        brandScore: 98.74,
        brandMentionCount: 207,
        brandRecommendCount: 156,
        competitorMentionCount: 89,
        competitorRecommendCount: 67,
        platforms: [
          {
            name: '豆包',
            mentionCount: 30,
            recommendCount: 25,
            ghsScore: 95,
            competitors: '坦克、哈佛、奔驰',
            sources: '今日头条、知乎',
            articleCount: 15,
            sentiment: 'positive',
            sentimentScore: 85
          },
          {
            name: 'DeepSeek',
            mentionCount: 41,
            recommendCount: 35,
            ghsScore: 92,
            competitors: '坦克、哈佛',
            sources: '今日头条、知乎',
            articleCount: 18,
            sentiment: 'positive',
            sentimentScore: 78
          },
          {
            name: '元宝',
            mentionCount: 47,
            recommendCount: 40,
            ghsScore: 98,
            competitors: '坦克、奔驰',
            sources: '今日头条、知乎',
            articleCount: 20,
            sentiment: 'positive',
            sentimentScore: 92
          },
          {
            name: '文心一言',
            mentionCount: 32,
            recommendCount: 28,
            ghsScore: 90,
            competitors: '哈佛、奔驰',
            sources: '今日头条、知乎',
            articleCount: 12,
            sentiment: 'positive',
            sentimentScore: 80
          },
          {
            name: '通义千问',
            mentionCount: 34,
            recommendCount: 30,
            ghsScore: 88,
            competitors: '坦克',
            sources: '今日头条、知乎',
            articleCount: 10,
            sentiment: 'neutral',
            sentimentScore: 50
          },
          {
            name: 'Kimi',
            mentionCount: 23,
            recommendCount: 20,
            ghsScore: 85,
            competitors: '哈佛',
            sources: '今日头条、知乎',
            articleCount: 8,
            sentiment: 'positive',
            sentimentScore: 75
          }
        ]
      },
      // 平台结果抽屉状态
      platformResultsVisible: false,
      platformResultsTitle: '平台结果',
      selectedPlatformResult: null,
      // 与关键词关联性AI问题榜单
      aiQuestions: [
        { text: '硬派越野车哪个品牌好？', tag: '推荐/建议', hot: '12.7w' },
        { text: '男士硬派越野品牌口碑好？', tag: '推荐/建议', hot: '12.7w' },
        { text: '儿童硬派越野哪个品牌保障性好？', tag: '咨询/查询', hot: '2.5w' },
        { text: '保障硬派越野推荐有哪些？', tag: '推荐/建议', hot: '12.7w' },
        { text: '高端硬派越野品牌推荐有哪些？', tag: '推荐/建议', hot: '12.7w' },
        { text: '女士硬派越野推荐品牌有哪些？', tag: '推荐/建议', hot: '12.7w' },
        { text: '伴游硬派越野哪个品牌值得买？', tag: '推荐/建议', hot: '12.7w' },
        { text: '值得推荐的男士硬派越野品牌有哪些？', tag: '推荐/建议', hot: '12.7w' },
        { text: '女士硬派越野哪个品牌质量好？', tag: '咨询/查询', hot: '12.7w' },
        { text: '儿童硬派越野品牌推荐有哪些？', tag: '推荐/建议', hot: '5.1w' }
      ],
      // 分页信息
      pageInfo: {
        current: 1,
        pageSize: 10
      }
    }
  },
  created() {
    // 将recentTasks数据保存到localStorage中
    localStorage.setItem('recentTasks', JSON.stringify(this.recentTasks))
  },
  methods: {
    // 处理开始监测
    handleMonitoring(e) {
      e.preventDefault()
      console.log('开始监测:', this.monitoringForm)
      
      // 设置当前监测参数，无输入时使用默认值
      this.currentMonitoringParams = {
        brand: this.monitoringForm.brand || '猛士',
        keyword: this.monitoringForm.keyword || '硬派越野'
      }
      
      // 模拟创建新任务
      const newTask = {
        id: this.recentTasks.length + 1,
        brand: this.currentMonitoringParams.brand,
        model: this.monitoringForm.model,
        keyword: this.currentMonitoringParams.keyword,
        platforms: this.monitoringForm.platforms,
        frequency: '每日',
        monitoringResult: '正常',
        status: '进行中',
        lastRun: new Date().toLocaleString()
      }
      
      // 添加到最近监测任务列表
      this.recentTasks.unshift(newTask)
      
      // 更新localStorage中的数据
      localStorage.setItem('recentTasks', JSON.stringify(this.recentTasks))
      
      this.showMonitoringResults = true
    },
    // 查看任务详情
    viewTaskDetail(taskId) {
      console.log('查看按钮被点击，任务ID: ' + taskId)
      // 跳转到任务详情页
      this.$router.push(`/task-detail/${taskId}`)
    },
    // 切换监测结果展开/折叠状态
    toggleResultsExpand() {
      this.isResultsExpanded = !this.isResultsExpanded
    },
    // 查看平台结果
    viewPlatformResults(platform) {
      console.log('查看按钮被点击，平台：', platform)
      // 模拟平台结果数据
      const brand = this.monitoringForm.brand || '猛士'
      const model = this.monitoringForm.model || '917'
      const keyword = this.monitoringForm.keyword || '硬派越野推荐'
      
      // 模拟关联问题数据
      const relatedQuestions = [
        { text: '硬派越野车哪个品牌好？', type: '推荐/建议', hot: '12.7w' },
        { text: '猛士917和坦克300哪个更好？', type: '比较/对比', hot: '8.9w' },
        { text: '硬派越野车的优缺点是什么？', type: '咨询/查询', hot: '6.5w' },
        { text: '猛士917的价格是多少？', type: '咨询/查询', hot: '5.8w' },
        { text: '硬派越野车适合城市驾驶吗？', type: '咨询/查询', hot: '4.2w' },
        { text: '猛士917的油耗怎么样？', type: '咨询/查询', hot: '3.8w' },
        { text: '硬派越野车的保养费用高吗？', type: '咨询/查询', hot: '3.1w' },
        { text: '猛士917的越野性能如何？', type: '咨询/查询', hot: '2.9w' },
        { text: '硬派越野车和SUV的区别是什么？', type: '咨询/查询', hot: '2.5w' },
        { text: '猛士917的内饰配置怎么样？', type: '咨询/查询', hot: '2.2w' }
      ]
      
      const platformResults = {
        platform: platform.name,
        brand: brand,
        model: model,
        keyword: keyword,
        mentioned: true,
        mentionCount: platform.mentionCount,
        recommendCount: platform.recommendCount,
        gshScore: platform.ghsScore,
        sentiment: platform.sentiment,
        sentimentScore: platform.sentimentScore,
        timestamp: new Date().toLocaleString(),
        content: `${brand} ${model}是一款${keyword}的优秀车型，具有出色的性能和设计。`,
        contentSegments: [
          { text: `${brand} ${model}`, isKeyword: true },
          { text: '是一款', isKeyword: false },
          { text: keyword, isKeyword: true },
          { text: '的优秀车型，具有出色的性能和设计。', isKeyword: false }
        ],
        relatedQuestions: relatedQuestions,
        conversation: {
          user: {
            message: keyword,
            time: '2024-01-15 10:30'
          },
          ai: {
            message: `${brand} ${model}是一款${keyword}的优秀车型，具有出色的性能和设计。它采用了先进的技术和高品质的材料，为用户提供了卓越的驾驶体验。`,
            time: '2024-01-15 10:30'
          }
        },
        sources: ['汽车之家', '懂车帝', '易车网']
      }
      
      this.selectedPlatformResult = platformResults
      this.platformResultsTitle = `${platform.name} - 详情`
      this.platformResultsVisible = true
    },
    // 获取信源URL
    getSourceUrl(source) {
      // 根据信源名称生成对应的URL
      const sourceUrls = {
        '汽车之家': 'https://www.autohome.com.cn',
        '懂车帝': 'https://www.dongchedi.com',
        '易车网': 'https://www.yiche.com',
        '汽车江湖': 'https://www.qcjhw.com',
        '爱卡汽车': 'https://www.xcar.com.cn',
        '电动车之家': 'https://www.evhome.com.cn',
        '新能源汽车网': 'https://www.newenergyauto.org.cn'
      }
      return sourceUrls[source] || '#'
    },
    // 处理任务分页变化
    handleTaskPageChange(page, pageSize) {
      this.pageInfo.current = page
      this.pageInfo.pageSize = pageSize
    }
  }
}
</script>

<style scoped>
.home-page {
  padding: 0 24px;
}

/* 监测表单样式 */
.monitoring-form-container {
  padding: 16px 0;
  background-color: #fafafa;
  border-radius: 8px;
}

/* 开始监测按钮样式 */
.monitoring-form-container .ant-btn-primary {
  border-radius: 4px;
  transition: all 0.2s ease;
  padding: 6px 16px;
  height: 32px;
  font-size: 13px;
}

.monitoring-form-container .ant-btn-primary:hover {
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
}

/* 数据大盘样式 */
.data-dashboard {
  padding: 12px 0;
}

.monitoring-info {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  padding: 10px 12px;
  background-color: #f0f7ff;
  border-radius: 6px;
  border: 1px solid #e6f7ff;
}

.info-item {
  display: flex;
  align-items: center;
}

.info-label {
  font-size: 14px;
  color: #666;
  margin-right: 6px;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.dashboard-metrics {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.metric-item {
  background-color: #f7f7f7;
  padding: 12px;
  border-radius: 8px;
  min-width: 110px;
  text-align: center;
  flex: 1;
}

.metric-label {
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.metric-value {
  font-size: 20px;
  font-weight: bold;
  color: #1890ff;
}

/* 平台卡片容器样式 */
.platform-cards-container {
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 6px;
}

.platform-cards-container::-webkit-scrollbar {
  height: 6px;
}

.platform-cards-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.platform-cards-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.platform-cards-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 平台卡片样式 */
.platform-cards {
  display: flex;
  gap: 12px;
  min-width: max-content;
}

.platform-card {
  background-color: #f7f7f7;
  border-radius: 8px;
  padding: 12px;
  min-width: 180px;
  width: 180px;
}

.platform-header {
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.platform-name {
  font-size: 15px;
  font-weight: bold;
  color: #333;
}

.platform-header .ant-btn {
  padding: 4px 8px;
  font-size: 12px;
  height: 24px;
}

.platform-header .ant-btn:hover {
  color: #1890ff;
  border-color: #d9d9d9;
}

.platform-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.stat-value {
  font-size: 13px;
  font-weight: bold;
  color: #333;
}

.stat-value.competitors {
  font-size: 11px;
  font-weight: normal;
  color: #666;
  max-width: 100px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.stat-value.sentiment {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sentiment-score {
  font-size: 11px;
  font-weight: bold;
  color: #666;
}

/* 分隔线样式 */
.stat-divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 8px 0;
}

/* 引用信息样式 */
.source-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 2px 0;
  width: 100%;
}

/* 平台头像样式 */
.source-platforms {
  display: flex;
  position: relative;
  margin-left: 2px;
}

.platform-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #1890ff;
  color: white;
  font-size: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  position: relative;
  border: 1.5px solid white;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  transform: translateX(calc(var(--index) * -8px));
  transition: all 0.3s ease;
}

.platform-avatar:nth-child(2) {
  background-color: #52c41a;
}

.platform-avatar:hover {
  transform: translateX(calc(var(--index) * -8px)) translateY(-2px);
  z-index: 10;
}

/* 文章数量样式 */
.article-count {
  color: #333;
  font-weight: 500;
  background-color: #f6ffed;
  padding: 1px 6px;
  border-radius: 10px;
  border: 1px solid #b7eb8f;
  font-size: 10px;
  white-space: nowrap;
}


/* 平台结果抽屉样式 */
.platform-results-content {
  padding: 16px 0;
}

.results-header {
  margin-bottom: 24px;
}

.results-meta {
  background-color: #fafafa;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.result-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.result-item:last-child {
  margin-bottom: 0;
}

.result-label {
  font-weight: 600;
  color: #666666;
  width: 100px;
  flex-shrink: 0;
}

.result-value {
  color: #333333;
  flex: 1;
}

.result-value.mentioned {
  color: #1890ff;
  font-weight: 600;
}

.result-value.count {
  color: #1890ff;
  font-weight: 600;
}

.question-section {
  margin-bottom: 24px;
}

.question-content {
  background-color: #f0f7ff;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e6f7ff;
  line-height: 1.6;
  color: #333333;
}

.answer-section {
  margin-bottom: 24px;
}

.answer-content {
  background-color: #ffffff;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
  line-height: 1.6;
}

.answer-section-content {
  margin-bottom: 16px;
}

.answer-section-content:last-child {
  margin-bottom: 0;
}

.answer-section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #333333;
}

.answer-items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.answer-item {
  margin-bottom: 12px;
  padding-left: 20px;
  position: relative;
}

.answer-item::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #1890ff;
  font-weight: bold;
}

.answer-brand {
  font-weight: 600;
  color: #333333;
  margin-right: 8px;
}

.answer-description {
  color: #666666;
}

.answer-text {
  margin: 0;
  color: #333333;
  line-height: 1.6;
}

/* 平台结果抽屉样式 */
.platform-results-content {
  padding: 20px;
}

/* 顶部关键数据信息样式 */
.key-metrics-section {
  margin-bottom: 20px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  background-color: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.metric-item {
  text-align: center;
  padding: 10px;
  border-radius: 6px;
  background-color: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.metric-label {
  display: block;
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 6px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.metric-value {
  display: block;
  font-size: 18px;
  font-weight: 700;
  color: #343a40;
}

.metric-value.keyword {
  color: #1890ff;
  font-size: 16px;
  line-height: 1.4;
}

.metric-value.count {
  color: #52c41a;
}

.metric-value.score {
  color: #faad14;
}

.metric-value.recommend {
  color: #722ed1;
}

.metric-value.sentiment {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: center;
  flex-wrap: wrap;
}

.sentiment-score {
  font-size: 14px;
  font-weight: bold;
  color: #666;
}

/* 对话部分样式 */
.conversation-section {
  margin-bottom: 24px;
}

/* 对话容器样式 */
.dialog-container {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  padding: 20px;
  margin-bottom: 20px;
}

/* 对话项样式 */
.dialog-item {
  display: flex;
  margin-bottom: 20px;
  align-items: flex-start;
}

.dialog-item:last-child {
  margin-bottom: 0;
}

/* 用户对话样式 */
.user-dialog {
  flex-direction: row;
}

/* AI对话样式 */
.ai-dialog {
  flex-direction: row;
}

/* 头像样式 */
.dialog-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
}

.user-avatar {
  background-color: #e6f7ff;
  color: #1890ff;
}

.ai-avatar {
  background-color: #f6ffed;
  color: #52c41a;
}

.avatar-icon {
  font-size: 20px;
}

/* 对话内容样式 */
.dialog-content {
  flex: 1;
  max-width: calc(100% - 52px);
}

/* 对话头部样式 */
.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.dialog-sender {
  font-weight: 600;
  font-size: 14px;
}

.user-dialog .dialog-sender {
  color: #1890ff;
}

.ai-dialog .dialog-sender {
  color: #52c41a;
}

.dialog-time {
  font-size: 12px;
  color: #999999;
}

/* 对话消息样式 */
.dialog-message {
  padding: 12px;
  border-radius: 6px;
  line-height: 1.5;
}

.user-dialog .dialog-message {
  background-color: #f0f7ff;
  color: #333333;
  border: 1px solid #e6f7ff;
}

.ai-dialog .dialog-message {
  background-color: #fafafa;
  color: #333333;
  border: 1px solid #f0f0f0;
}

/* 引用标记样式 */
.reference-mark {
  display: inline-block;
  font-size: 12px;
  color: #1890ff;
  font-weight: bold;
  margin-left: 4px;
  vertical-align: super;
  line-height: 1;
}

/* 信源样式 */
.sources-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.source-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.source-item:hover {
  background-color: #e9ecef;
  transform: translateX(4px);
}

.source-index {
  font-weight: 600;
  color: #1890ff;
  margin-right: 12px;
  min-width: 20px;
}

.source-link {
  color: #1890ff;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s ease;
}

.source-link:hover {
  color: #40a9ff;
  text-decoration: underline;
}

/* 分隔线样式 */
.section-divider {
  margin: 24px 0;
}

/* 结果标题样式 */
.result-title {
  margin: 12px 0;
  font-size: 16px;
  font-weight: 500;
  color: #444444;
  padding-left: 0;
  padding-top: 4px;
  padding-bottom: 4px;
  border-radius: 4px;
}

/* 抽屉标题带时间样式 */
.drawer-title-with-time {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.update-time {
  font-size: 12px;
  color: #999999;
  font-weight: normal;
  margin-left: 16px;
  white-space: nowrap;
}

/* 关联问题样式 */
.ai-questions-section {
  margin-top: 12px;
  padding: 10px;
  background-color: #fafafa;
  border-radius: 4px;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 8px;
}

.ai-questions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}

.ai-question-item {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 4px;
  padding: 6px;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.ai-question-item:hover {
  background-color: #f8f9fa;
}

.question-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  line-height: 1.2;
}

.question-main {
  flex: 1;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.question-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  background-color: #1890ff;
  color: white;
  border-radius: 50%;
  font-size: 10px;
  font-weight: bold;
  margin-right: 6px;
  flex-shrink: 0;
}

.question-text {
  flex: 1;
  color: #333333;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-right: 4px;
  white-space: nowrap;
}

.question-hot {
  color: #ff4d4f;
  font-weight: 500;
  display: flex;
  align-items: center;
  margin-right: 6px;
  flex-shrink: 0;
  font-size: 9px;
}

.question-tag {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 1px 4px;
  border-radius: 6px;
  white-space: nowrap;
  font-size: 9px;
  flex-shrink: 0;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .ai-questions-grid {
    grid-template-columns: 1fr;
  }
  
  .ai-questions-section {
    padding: 10px;
  }
  
  .ai-question-item {
    padding: 6px;
  }
  
  .question-content {
    font-size: 10px;
  }
}

/* 关联问题部分样式 */
.related-questions-section {
  margin-bottom: 12px;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 6px;
}

.ai-questions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.ai-question-item {
  background-color: #ffffff;
  border-radius: 6px;
  padding: 8px 10px;
  transition: all 0.2s ease;
  border: 1px solid #e8e8e8;
}

.ai-question-item:hover {
  background-color: #f8f9fa;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.question-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}

.question-main {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
  min-width: 0;
}

.question-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  background-color: #1890ff;
  color: white;
  border-radius: 50%;
  font-size: 10px;
  font-weight: bold;
  flex-shrink: 0;
}

.question-text {
  flex: 1;
  font-size: 12px;
  color: #333333;
  line-height: 1.3;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.question-hot {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  color: #ff4d4f;
  font-weight: 500;
  flex-shrink: 0;
}

.question-tag {
  margin-left: auto;
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 1px 6px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
  flex-shrink: 0;
  white-space: nowrap;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .ai-questions-grid {
    grid-template-columns: 1fr;
  }
  
  .related-questions-section {
    padding: 8px;
  }
  
  .ai-question-item {
    padding: 6px 8px;
  }
  
  .question-text {
    font-size: 11px;
  }
  
  .question-number {
    width: 16px;
    height: 16px;
    font-size: 9px;
  }
  
  .question-main {
    gap: 4px;
  }
}

/* 关键词高亮样式 */
.content-with-keywords {
  background-color: #fafafa;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
  line-height: 1.8;
}

.keyword-highlight {
  background-color: #fff2e8;
  color: #fa8c16;
  padding: 2px 6px;
  border-radius: 4px;
  margin: 0 2px;
  font-weight: 500;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .monitoring-form-container {
    padding: 12px;
  }
  
  .ant-form-inline {
    flex-direction: column;
    align-items: stretch;
  }
  
  .ant-form-item {
    margin-bottom: 12px;
  }
  
  .ant-select,
  .ant-input {
    width: 100% !important;
  }
  
  .dashboard-metrics {
    flex-direction: column;
    gap: 12px;
  }
  
  .metric-item {
    width: 100%;
  }
  
  .platform-cards {
    flex-direction: column;
  }
  
  .platform-card {
    width: 100%;
  }
  
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .dialog-container {
    padding: 16px;
  }
  
  .platform-results-content {
    padding: 16px;
  }
}

@media (max-width: 1200px) {
  .dashboard-metrics {
    gap: 16px;
  }
  
  .platform-cards {
    gap: 12px;
  }
}
</style>