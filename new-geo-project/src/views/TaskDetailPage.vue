<template>
  <div class="monitoring-page">
    <!-- 任务详情内页 -->
    <div class="task-detail-page">
      <a-card class="detail-card">
        <div class="header-section">
          <div class="breadcrumb">
            <a @click="goBack" class="breadcrumb-link">AI任务</a>
            <span class="breadcrumb-separator">/</span>
            <span class="breadcrumb-current">任务详情</span>
          </div>
          <a-button type="primary" class="edit-btn">编辑任务</a-button>
        </div>
        
        <div v-if="task" class="task-info-section">
          <div class="section-header">
            <h3 class="section-title">任务信息</h3>
            <a-badge :status="task.status === '进行中' ? 'processing' : task.status === '已完成' ? 'success' : 'default'" :text="task.status" />
          </div>
          <div class="task-info-compact">
            <div class="task-info-row">
              <div class="task-info-field">
                <span class="task-info-label">品牌:</span>
                <span class="task-info-value">{{ task.brand }}</span>
              </div>
              <div class="task-info-field">
                <span class="task-info-label">车型:</span>
                <span class="task-info-value">{{ task.model }}</span>
              </div>
              <div class="task-info-field">
                <span class="task-info-label">关键词:</span>
                <span class="task-info-value">{{ task.keyword }}</span>
              </div>
              <div class="task-info-field">
                <span class="task-info-label">平台:</span>
                <span class="task-info-value platforms">{{ task.platforms.join('、') }}</span>
              </div>
              <div class="task-info-field">
                <span class="task-info-label">频率:</span>
                <span class="task-info-value">{{ task.frequency || '每日' }}</span>
              </div>
              <div class="task-info-field">
                <span class="task-info-label">时间:</span>
                <span class="task-info-value">{{ task.lastRun }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="empty-section">
          <a-empty description="未找到任务详情" />
        </div>
        
        <div class="result-section">
          <div class="section-header">
            <h3 class="section-title">监测结果</h3>
            <a-badge :status="task.monitoringResult === '正常' ? 'success' : 'error'" :text="task.monitoringResult" v-if="task.monitoringResult" />
          </div>
          <a-table :columns="resultColumns" :data-source="taskResults" row-key="id" class="result-table" :pagination="false">
            <template slot="mentioned" slot-scope="text">
              <span>{{ text ? '是' : '否' }}</span>
            </template>
            <template slot="mentionCount" slot-scope="text">
              <span>{{ text }}</span>
            </template>
            <template slot="gshScore" slot-scope="text">
              <a-progress :percent="text" :status="text >= 80 ? 'success' : text >= 60 ? 'normal' : 'exception'" size="small" style="width: 100px; marginRight: 8px" />
              <span>{{ text }}</span>
            </template>
            <template slot="sentiment" slot-scope="text">
              <a-tag :color="text === 'positive' ? 'green' : text === 'negative' ? 'red' : 'default'">
                {{ text === 'positive' ? '正面' : text === 'negative' ? '负面' : '中性' }}
              </a-tag>
            </template>
            <template slot="action" slot-scope="record">
              <a-button type="link" icon="eye" style="margin-right: 8px" @click="viewPlatformDetail(record)">查看详情</a-button>
            </template>
            <template slot="monitoringResult" slot-scope="text">
              <a-badge :status="text === '正常' ? 'success' : 'error'" :text="text" />
            </template>
          </a-table>
        </div>
        
        <!-- 关键词分析 -->
        <div class="keyword-analysis-section">
          <h3 class="section-title">关键词分析</h3>
          <div class="keyword-analysis-container">
            <!-- 正面提及关键词 -->
            <div class="keyword-category positive">
              <h4 class="keyword-category-title">正面提及关键词</h4>
              <div class="keyword-cloud">
                <span v-for="(keyword, index) in positiveKeywords" :key="index" 
                      :class="['keyword-item', 'positive']"
                      :style="getKeywordStyle('positive', index, positiveKeywords.length)">
                  {{ keyword }}
                </span>
              </div>
            </div>
            
            <!-- 负面提及关键词 -->
            <div class="keyword-category negative">
              <h4 class="keyword-category-title">负面提及关键词</h4>
              <div class="keyword-cloud">
                <span v-for="(keyword, index) in negativeKeywords" :key="index" 
                      :class="['keyword-item', 'negative']"
                      :style="getKeywordStyle('negative', index, negativeKeywords.length)">
                  {{ keyword }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- AI平台详情抽屉 -->
        <a-drawer :visible="platformDetailVisible" :title="platformDetailTitle" placement="right" :width="900" :closable="true" @close="closePlatformDetail">
          <div v-if="selectedPlatformDetail" class="platform-detail-content">
            <!-- 顶部关键数据信息 -->
            <div class="key-metrics-section">
              <div class="metrics-grid">
                <div class="metric-item">
                  <span class="metric-label">品牌</span>
                  <span class="metric-value">{{ task.brand }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">关键词</span>
                  <span class="metric-value keyword">{{ task.keyword }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">GHS评分</span>
                  <span class="metric-value score">{{ selectedPlatformDetail.gshScore }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">提及次数</span>
                  <span class="metric-value count">{{ selectedPlatformDetail.mentionCount }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">推荐次数</span>
                  <span class="metric-value recommend">{{ selectedPlatformDetail.recommendCount || Math.floor(Math.random() * 5) + 1 }}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">情感</span>
                  <span class="metric-value sentiment">
                    <a-tag :color="selectedPlatformDetail.sentiment === 'positive' ? 'green' : 'red'">
                      {{ selectedPlatformDetail.sentiment === 'positive' ? '正面' : '负面' }}
                    </a-tag>
                    <span class="sentiment-score">{{ selectedPlatformDetail.sentimentScore || 0 }}%</span>
                  </span>
                </div>
              </div>
            </div>
            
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
                      <span class="dialog-time">{{ selectedPlatformDetail.timestamp }}</span>
                    </div>
                    <div class="dialog-message">
                      {{ task.keyword }}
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
                      <span class="dialog-sender">{{ selectedPlatformDetail.platform }}</span>
                      <span class="dialog-time">{{ selectedPlatformDetail.timestamp }}</span>
                    </div>
                    <div class="dialog-message content-with-keywords">
                      <span v-for="(segment, index) in selectedPlatformDetail.contentSegments" :key="index" 
                            :class="segment.isKeyword ? 'keyword-highlight' : ''">
                        {{ segment.text }}
                      </span>
                      <span v-if="selectedPlatformDetail.mentionCount > 0" class="reference-mark">①</span>
                    </div>
                  </div>
                </div>
                
                <!-- 参考信息 -->
                <div class="dialog-item reference-dialog">
                  <div class="dialog-content full-width">
                    <div class="dialog-header left-aligned">
                      <span class="dialog-sender">参考信息</span>
                    </div>
                    <div class="dialog-message left-aligned">
                      <div class="sources-list compact left-aligned">
                        <div v-for="(source, index) in selectedPlatformDetail.sources" :key="index" class="source-item compact left-aligned">
                          <div class="source-left">
                            <span class="source-index">{{ index + 1 }}.</span>
                            <a :href="getSourceUrl(source)" target="_blank" class="source-link">{{ generateRelatedTitle(task.brand, task.keyword, index) }}</a>
                          </div>
                          <div class="source-right">
                            {{ source }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 竞品品牌 -->
                <div class="dialog-item competitor-dialog" v-if="competitorBrands.length > 0">
                  <div class="dialog-content full-width">
                    <div class="dialog-header left-aligned">
                      <span class="dialog-sender">竞品品牌</span>
                    </div>
                    <div class="dialog-message left-aligned">
                      <div class="competitor-list">
                        <a-tag v-for="(brand, index) in competitorBrands" :key="index" style="margin-right: 8px; margin-bottom: 8px;">{{ brand.name }} ({{ brand.count }}次)</a-tag>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 关联问题 -->
            <div class="related-questions-section">
              <h3 class="result-title">关联问题</h3>
              <div class="ai-questions-grid">
                <div class="ai-question-item" v-for="(question, index) in relatedQuestions" :key="index">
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
          </div>
        </a-drawer>
        

      </a-card>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      task: null,
      taskResults: [],
      resultColumns: [
        { title: '平台', dataIndex: 'platform', key: 'platform' },
        { title: '是否提及', dataIndex: 'mentioned', key: 'mentioned', scopedSlots: { customRender: 'mentioned' } },
        { title: '提及次数', dataIndex: 'mentionCount', key: 'mentionCount', scopedSlots: { customRender: 'mentionCount' } },
        { title: '推荐次数', dataIndex: 'recommendCount', key: 'recommendCount' },
        { title: 'GHS评分', dataIndex: 'gshScore', key: 'gshScore', scopedSlots: { customRender: 'gshScore' } },
        { title: '情感', dataIndex: 'sentiment', key: 'sentiment', scopedSlots: { customRender: 'sentiment' } },
        { title: '监测结果', dataIndex: 'monitoringResult', key: 'monitoringResult', scopedSlots: { customRender: 'monitoringResult' } },
        { title: '时间', dataIndex: 'timestamp', key: 'timestamp' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      // 平台详情抽屉状态
      platformDetailVisible: false,
      platformDetailTitle: '平台详情',
      selectedPlatformDetail: null,

      // 关键词数组
      keywords: [],
      // 正面和负面关键词
      positiveKeywords: [],
      negativeKeywords: [],
      
      // 竞品品牌数据
      competitorBrands: [],
      
      // 关联问题数据
      relatedQuestions: [],
    }
  },
  created() {
    this.loadTaskDetail()
  },
  methods: {
    loadTaskDetail() {
      const taskId = this.$route.params.id
      // 从localStorage中获取任务数据
      const recentTasks = JSON.parse(localStorage.getItem('recentTasks') || '[]')
      let task = recentTasks.find(t => t.id == taskId)
      
      // 如果localStorage中没有数据，使用默认任务数据
      if (!task) {
        // 默认任务数据
        const defaultTasks = [
          {
            id: 1,
            brand: '猛士',
            model: '917',
            keyword: '硬派越野推荐',
            platforms: ['豆包', 'Kimi'],
            status: '进行中',
            lastRun: '2024-01-15 10:30'
          },
          {
            id: 2,
            brand: '领克',
            model: '01',
            keyword: '新能源汽车推荐',
            platforms: ['豆包', 'Kimi', 'DeepSeek'],
            status: '已完成',
            lastRun: '2024-01-15 09:00'
          },
          {
            id: 3,
            brand: '特斯拉',
            model: 'Model Y',
            keyword: '电动汽车续航',
            platforms: ['文心一言', '元宝'],
            status: '已完成',
            lastRun: '2024-01-14 14:00'
          }
        ]
        
        // 找到对应ID的默认任务
        task = defaultTasks.find(t => t.id == taskId)
        
        // 如果找到默认任务，更新localStorage
        if (task) {
          localStorage.setItem('recentTasks', JSON.stringify(defaultTasks))
        }
      }
      
      if (task) {
        this.task = task
        // 模拟任务结果数据
        this.taskResults = task.platforms.map((platform, index) => {
          const sentiment = index % 2 === 0 ? 'positive' : 'negative';
          const sentimentScore = sentiment === 'positive' ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 40) + 10;
          
          return {
            id: index + 1,
            platform: platform,
            mentioned: true,
            mentionCount: Math.floor(Math.random() * 5) + 1,
            recommendCount: Math.floor(Math.random() * 5) + 1,
            gshScore: Math.floor(Math.random() * 40) + 60,
            sentiment: sentiment,
            sentimentScore: sentimentScore,
            monitoringResult: task.monitoringResult || '正常',
            timestamp: task.lastRun,
            // 添加平台详情数据
            content: `${task.brand} ${task.model}是一款${task.keyword}的优秀车型，具有出色的性能和设计。`,
            contentSegments: [
              { text: `${task.brand} ${task.model}`, isKeyword: true },
              { text: '是一款', isKeyword: false },
              { text: task.keyword, isKeyword: true },
              { text: '的优秀车型，具有出色的性能和设计。', isKeyword: false }
            ],
            sources: ['汽车之家', '懂车帝', '易车网']
          }
        })
        
        // 提取关键词
        this.keywords = [task.brand, task.model, task.keyword]
        
        // 生成正面和负面关键词
        this.generateKeywords(task)
      }
    },
    goBack() {
      this.$router.push('/monitoring')
    },
    // 查看平台详情
    viewPlatformDetail(record) {
      this.selectedPlatformDetail = record
      this.platformDetailTitle = `${record.platform} - 详情`
      
      // 提取竞品品牌
      this.extractCompetitorBrands(record)
      
      // 生成关联问题数据
      this.generateRelatedQuestions(record)
      
      this.platformDetailVisible = true
    },
    
    // 生成关联问题数据
    generateRelatedQuestions(record) {
      const keyword = this.task.keyword
      const brand = this.task.brand
      const model = this.task.model
      
      // 根据关键词类型生成相关问题
      let questions = []
      
      if (keyword.includes('越野')) {
        questions = [
          { text: '硬派越野车哪个品牌好？', type: '推荐/建议', hot: '12.7w' },
          { text: `${brand} ${model}和坦克300哪个更好？`, type: '比较/对比', hot: '8.9w' },
          { text: '硬派越野车的优缺点是什么？', type: '咨询/查询', hot: '6.5w' },
          { text: `${brand} ${model}的价格是多少？`, type: '咨询/查询', hot: '5.8w' },
          { text: '硬派越野车适合城市驾驶吗？', type: '咨询/查询', hot: '4.2w' },
          { text: `${brand} ${model}的油耗怎么样？`, type: '咨询/查询', hot: '3.8w' },
          { text: '硬派越野车的保养费用高吗？', type: '咨询/查询', hot: '3.1w' },
          { text: `${brand} ${model}的越野性能如何？`, type: '咨询/查询', hot: '2.9w' },
          { text: '硬派越野车和SUV的区别是什么？', type: '咨询/查询', hot: '2.5w' },
          { text: `${brand} ${model}的内饰配置怎么样？`, type: '咨询/查询', hot: '2.2w' }
        ]
      } else if (keyword.includes('新能源') || keyword.includes('电动')) {
        questions = [
          { text: '新能源汽车哪个品牌好？', type: '推荐/建议', hot: '15.3w' },
          { text: `${brand} ${model}的续航里程是多少？`, type: '咨询/查询', hot: '9.7w' },
          { text: '新能源汽车的优缺点是什么？', type: '咨询/查询', hot: '7.2w' },
          { text: `${brand} ${model}的价格是多少？`, type: '咨询/查询', hot: '6.8w' },
          { text: '新能源汽车充电方便吗？', type: '咨询/查询', hot: '5.4w' },
          { text: `${brand} ${model}的充电时间是多少？`, type: '咨询/查询', hot: '4.9w' },
          { text: '新能源汽车的保养费用高吗？', type: '咨询/查询', hot: '3.6w' },
          { text: `${brand} ${model}的加速性能如何？`, type: '咨询/查询', hot: '3.3w' },
          { text: '新能源汽车和燃油车的区别是什么？', type: '咨询/查询', hot: '2.8w' },
          { text: `${brand} ${model}的智能配置怎么样？`, type: '咨询/查询', hot: '2.4w' }
        ]
      } else {
        questions = [
          { text: `${keyword}哪个品牌好？`, type: '推荐/建议', hot: '10.5w' },
          { text: `${brand} ${model}的价格是多少？`, type: '咨询/查询', hot: '7.8w' },
          { text: `${keyword}的优缺点是什么？`, type: '咨询/查询', hot: '5.6w' },
          { text: `${brand} ${model}的性能怎么样？`, type: '咨询/查询', hot: '4.9w' },
          { text: `${keyword}适合家用吗？`, type: '咨询/查询', hot: '4.2w' },
          { text: `${brand} ${model}的油耗怎么样？`, type: '咨询/查询', hot: '3.7w' },
          { text: `${keyword}的保养费用高吗？`, type: '咨询/查询', hot: '3.1w' },
          { text: `${brand} ${model}的配置如何？`, type: '咨询/查询', hot: '2.8w' },
          { text: `${keyword}和其他车型的区别是什么？`, type: '比较/对比', hot: '2.5w' },
          { text: `${brand} ${model}的口碑怎么样？`, type: '咨询/查询', hot: '2.2w' }
        ]
      }
      
      this.relatedQuestions = questions
    },
    // 提取竞品品牌
    extractCompetitorBrands(record) {
      // 预设的汽车品牌列表
      const carBrands = ['奔驰', '宝马', '奥迪', '特斯拉', '比亚迪', '小鹏', '蔚来', '理想', '领克', '长城', '吉利', '长安', '丰田', '本田', '大众', '福特', '雪佛兰', '现代', '起亚', '日产']
      
      // 当前品牌
      const currentBrand = this.task.brand
      
      // 从AI回复内容中提取竞品品牌
      let content = ''
      if (record.contentSegments) {
        content = record.contentSegments.map(segment => segment.text).join('')
      } else if (record.content) {
        content = record.content
      }
      
      // 筛选出竞品品牌并计算提及次数
      const competitors = carBrands
        .filter(brand => brand !== currentBrand && content.includes(brand))
        .map(brand => {
          // 计算品牌在内容中出现的次数
          const mentionCount = (content.match(new RegExp(brand, 'g')) || []).length
          return { name: brand, count: mentionCount }
        })
      
      // 如果没有找到竞品品牌，添加一些默认的竞品品牌
      if (competitors.length === 0) {
        // 为不同品牌设置不同的默认竞品
        const defaultCompetitors = {
          '猛士': ['奔驰', '宝马', '奥迪'],
          '领克': ['长城', '吉利', '长安'],
          '特斯拉': ['比亚迪', '小鹏', '蔚来'],
          '比亚迪': ['特斯拉', '小鹏', '蔚来'],
          '小鹏': ['特斯拉', '比亚迪', '蔚来'],
          '蔚来': ['特斯拉', '比亚迪', '小鹏'],
          '理想': ['特斯拉', '比亚迪', '小鹏']
        }
        
        // 为默认竞品添加随机提及次数
        this.competitorBrands = (defaultCompetitors[currentBrand] || ['奔驰', '宝马', '奥迪']).map(brand => {
          return { name: brand, count: Math.floor(Math.random() * 3) + 1 }
        })
      } else {
        this.competitorBrands = competitors
      }
    },
    // 关闭平台详情抽屉
    closePlatformDetail() {
      this.platformDetailVisible = false
    },
    // 生成正面和负面关键词
    generateKeywords(task) {
      // 基础正面关键词
      const basePositiveKeywords = [
        '品牌力强', '品质可靠', '性能卓越', '设计时尚', '性价比高',
        '技术领先', '安全性能好', '舒适感强', '操控性好', '空间宽敞',
        '动力充沛', '燃油经济性好', '智能配置丰富', '用户口碑好', '售后服务完善',
        '市场份额高', '保值率高', '创新能力强', '环保节能', '驾驶体验好'
      ]
      
      // 基础负面关键词
      const baseNegativeKeywords = [
        '价格偏高', '油耗较高', '维修成本高', '配置不足', '空间紧凑',
        '动力不足', '内饰简陋', '操控性差', '舒适性差', '噪音大',
        '质量问题', '售后服务差', '保值率低', '品牌影响力弱', '市场份额下滑',
        '技术落后', '外观设计过时', '智能配置落后', '性价比低', '可靠性差'
      ]
      
      // 根据任务类型生成相关关键词
      let taskPositiveKeywords = []
      let taskNegativeKeywords = []
      
      // 根据关键词类型添加相关正面关键词
      if (task.keyword.includes('越野')) {
        taskPositiveKeywords = [
          '越野性能强', '通过性好', '四驱系统优秀', '底盘扎实',
          '脱困能力强', '悬挂调校好', '离地间隙高', '涉水能力强'
        ]
        taskNegativeKeywords = [
          '城市驾驶不便', '油耗高', '转向手感重', '舒适性一般'
        ]
      } else if (task.keyword.includes('新能源') || task.keyword.includes('电动')) {
        taskPositiveKeywords = [
          '续航里程长', '充电速度快', '电池技术先进', '电耗低',
          '加速性能好', '智能驾驶辅助', '静音效果好', '环保节能'
        ]
        taskNegativeKeywords = [
          '充电不便', '续航焦虑', '电池衰减', '冬季续航缩水',
          '充电时间长', '电池更换成本高'
        ]
      } else if (task.keyword.includes('推荐')) {
        taskPositiveKeywords = [
          '值得推荐', '性价比高', '适合家用', '综合表现优秀',
          '口碑好', '销量高', '媒体评价好'
        ]
        taskNegativeKeywords = [
          '不推荐', '性价比低', '问题较多', '不适合家用'
        ]
      } else {
        taskPositiveKeywords = [
          '表现优秀', '值得考虑', '综合实力强', '市场反响好'
        ]
        taskNegativeKeywords = [
          '表现一般', '有待改进', '竞争力弱'
        ]
      }
      
      // 合并并去重
      const allPositiveKeywords = [...new Set([...basePositiveKeywords, ...taskPositiveKeywords])]
      const allNegativeKeywords = [...new Set([...baseNegativeKeywords, ...taskNegativeKeywords])]
      
      // 随机选择15-20个正面关键词
      this.positiveKeywords = this.shuffleArray(allPositiveKeywords).slice(0, Math.floor(Math.random() * 6) + 15)
      
      // 随机选择8-12个负面关键词
      this.negativeKeywords = this.shuffleArray(allNegativeKeywords).slice(0, Math.floor(Math.random() * 5) + 8)
    },
    
    // 数组洗牌函数
    shuffleArray(array) {
      const newArray = [...array]
      for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
      }
      return newArray
    },
    
    // 生成关键词样式，用于词云效果
    getKeywordStyle(type, index, total) {
      // 随机大小：12px 到 18px
      const size = Math.floor(Math.random() * 7) + 12
      
      // 随机旋转角度：-15度到15度
      const rotate = Math.floor(Math.random() * 31) - 15
      
      // 根据类型生成颜色
      let baseColor
      if (type === 'positive') {
        // 绿色系
        const greenShades = ['#52c41a', '#73d13d', '#95de64', '#b7eb8f', '#d9f7be']
        baseColor = greenShades[Math.floor(Math.random() * greenShades.length)]
      } else {
        // 红色系
        const redShades = ['#ff4d4f', '#ff7875', '#ffa39e', '#ffc9c5', '#ffe8e6']
        baseColor = redShades[Math.floor(Math.random() * redShades.length)]
      }
      
      return {
        fontSize: `${size}px`,
        transform: `rotate(${rotate}deg)`,
        color: baseColor,
        backgroundColor: `${baseColor}10`, // 10% opacity of base color
        borderColor: `${baseColor}40`, // 40% opacity of base color
        padding: `${Math.floor(size / 3)}px ${Math.floor(size / 1.5)}px`,
        borderRadius: `${size}px`
      }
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
    
    // 生成与品牌和关键词相关的标题
    generateRelatedTitle(brand, keyword, index) {
      const titleTemplates = [
        '{{brand}}{{keyword}}深度评测',
        '{{brand}}{{keyword}}性能解析',
        '{{brand}}{{keyword}}市场分析',
        '{{brand}}{{keyword}}用户体验',
        '{{brand}}{{keyword}}购买指南',
        '{{brand}}{{keyword}}对比测试',
        '{{brand}}{{keyword}}最新资讯',
        '{{brand}}{{keyword}}技术解析',
        '{{brand}}{{keyword}}价格分析',
        '{{brand}}{{keyword}}配置详解'
      ]
      
      const template = titleTemplates[index % titleTemplates.length]
      return template.replace('{{brand}}', brand).replace('{{keyword}}', keyword)
    }
  }
}
</script>

<style scoped>
.monitoring-page {
  padding: 24px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 64px);
}

/* 详情卡片样式 */
.detail-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  background-color: #ffffff;
  margin-bottom: 24px;
}

/* 头部样式 */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  flex-wrap: wrap;
  gap: 16px;
}

/* 面包屑导航样式 */
.breadcrumb {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.breadcrumb-link {
  color: #1890ff;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.3s ease;
}

.breadcrumb-link:hover {
  color: #40a9ff;
  text-decoration: underline;
}

.breadcrumb-separator {
  margin: 0 8px;
  color: #666666;
}

.breadcrumb-current {
  color: #333333;
  font-weight: 500;
}

/* 任务信息部分样式 */
.task-info-section {
  padding: 16px 24px;
}

.empty-section {
  padding: 40px 24px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 部分标题和状态标签容器 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  margin: 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  padding-left: 0;
  padding-top: 4px;
  padding-bottom: 4px;
  border-radius: 4px;
  flex: 1;
}



/* 紧凑任务信息样式 */
.task-info-compact {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.task-info-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

.task-info-field {
  flex: 1;
  min-width: 120px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-info-label {
  font-size: 13px;
  font-weight: 600;
  color: #6c757d;
  white-space: nowrap;
  flex-shrink: 0;
}

.task-info-value {
  font-size: 13px;
  font-weight: 500;
  color: #343a40;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-info-value.platforms {
  color: #1890ff;
  font-weight: 600;
}

@media (max-width: 1200px) {
  .task-info-row {
    gap: 16px;
  }
  
  .task-info-field {
    min-width: 100px;
  }
}

@media (max-width: 768px) {
  .task-info-section {
    padding: 12px 16px;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .status-tag {
    margin-left: 0;
  }
  
  .task-info-compact {
    padding: 12px;
  }
  
  .task-info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .task-info-field {
    flex: 1 1 100%;
    min-width: unset;
  }
  
  .task-info-value {
    white-space: normal;
    overflow: visible;
  }
}



/* 结果部分样式 */
.result-section {
  padding: 20px 24px;
  border-top: 1px solid #f0f0f0;
}

.result-table {
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8e8e8;
}

.result-table .ant-table-thead > tr > th {
  font-weight: 600;
  background-color: #fafafa;
  white-space: nowrap;
}

.result-table .ant-table-tbody > tr:hover > td {
  background-color: #f6f8fa;
}

.back-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
  padding: 0 16px;
}

.back-btn:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.edit-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
  padding: 0 16px;
}

.edit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

/* 关键词分析部分样式 */
.keyword-analysis-section {
  padding: 20px 24px;
  border-top: 1px solid #f0f0f0;
}

.keyword-analysis-container {
  display: flex;
  gap: 24px;
  margin-top: 16px;
}

.keyword-category {
  flex: 1;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.keyword-category:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.keyword-category-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.keyword-category.positive .keyword-category-title {
  color: #52c41a;
  border-bottom-color: #f6ffed;
}

.keyword-category.negative .keyword-category-title {
  color: #ff4d4f;
  border-bottom-color: #fff1f0;
}

.keyword-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  min-height: 120px;
}

.keyword-item {
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s ease;
  cursor: pointer;
}

.keyword-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.keyword-item.positive {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.keyword-item.negative {
  background-color: #fff1f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

/* 关键词大小样式 */
.keyword-item.size-1 {
  font-size: 11px;
  padding: 3px 10px;
}

.keyword-item.size-2 {
  font-size: 12px;
  padding: 4px 12px;
}

.keyword-item.size-3 {
  font-size: 13px;
  padding: 5px 14px;
}

.keyword-item.size-4 {
  font-size: 14px;
  padding: 6px 16px;
}

.keyword-item.size-5 {
  font-size: 15px;
  padding: 7px 18px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .keyword-analysis-section {
    padding: 16px;
  }
  
  .keyword-analysis-container {
    flex-direction: column;
    gap: 16px;
  }
  
  .keyword-category {
    padding: 12px;
  }
  
  .keyword-cloud {
    gap: 6px;
  }
  
  .keyword-item {
    font-size: 11px;
    padding: 3px 10px;
  }
}

/* 平台详情抽屉样式 */
.platform-detail-content {
  padding: 16px 0;
}

.platform-detail-header {
  margin-bottom: 16px;
}

.platform-detail-header h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
}

.platform-detail-header p {
  margin: 0;
  font-size: 14px;
  color: #666666;
}

/* 检测结果样式 */
.detection-result {
  margin-bottom: 24px;
}

.result-title {
  margin: 12px 0;
  font-size: 16px;
  font-weight: 500;
  color: #444444;
  padding-left: 0;
  border-radius: 4px;
}

.result-overview {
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

.result-value.mentioned-yes {
  color: #52c41a;
  font-weight: 600;
}

.result-value.mentioned-no {
  color: #999999;
}

.result-value.count {
  color: #1890ff;
  font-weight: 600;
}



/* 用户问题样式 */
.user-question {
  margin-bottom: 20px;
}

.user-question .section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  border-left: 3px solid #fa8c16;
  padding-left: 10px;
}

.question-content {
  background-color: #f0f7ff;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e6f7ff;
  line-height: 1.6;
  color: #333333;
}

/* AI回答样式 */
.ai-answer {
  margin-bottom: 20px;
}

.ai-answer .section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  border-left: 3px solid #1890ff;
  padding-left: 10px;
}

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

/* 信源样式 */
.sources-section {
  margin-bottom: 20px;
}

.sources-section h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333333;
}

.sources-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 对话部分样式 */
.conversation-section {
  margin-bottom: 24px;
}

/* 消息项样式 */
.message-item {
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 用户消息样式 */
.user-message {
  background-color: #f0f7ff;
  border: 1px solid #e6f7ff;
}

/* AI消息样式 */
.ai-message {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
}

/* 消息头部样式 */
.message-header {
  padding: 12px 16px;
  background-color: rgba(0, 0, 0, 0.02);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.user-message .message-header {
  background-color: rgba(24, 144, 255, 0.08);
}

.ai-message .message-header {
  background-color: rgba(0, 0, 0, 0.02);
}

/* 消息发送者样式 */
.message-sender {
  font-weight: 600;
  color: #333333;
}

.user-message .message-sender {
  color: #1890ff;
}

.ai-message .message-sender {
  color: #52c41a;
}

/* 消息时间样式 */
.message-time {
  font-size: 12px;
  color: #999999;
}

/* 消息内容样式 */
.message-content {
  padding: 16px;
  line-height: 1.6;
  color: #333333;
}

.user-message .message-content {
  background-color: #f0f7ff;
}

.ai-message .message-content {
  background-color: #ffffff;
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

/* 关联问题部分样式 */
.related-questions-section {
  margin-bottom: 16px;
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

@media (max-width: 768px) {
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

.sources-list.compact {
  gap: 6px;
}

.source-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.source-item.compact {
  padding: 6px 12px;
  background-color: transparent;
  border-radius: 4px;
}

.source-item:hover {
  background-color: #e9ecef;
  transform: translateX(4px);
}

.source-item.compact:hover {
  background-color: #f0f7ff;
  transform: translateX(2px);
}

.source-index {
  font-weight: 600;
  color: #1890ff;
  margin-right: 12px;
  min-width: 20px;
}

.source-item.compact .source-index {
  margin-right: 8px;
  font-size: 12px;
}

.source-link {
  color: #1890ff;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s ease;
}

.source-item.compact .source-link {
  font-size: 13px;
}

.source-link:hover {
  color: #40a9ff;
  text-decoration: underline;
}

/* 参考信息对话样式 */
.reference-dialog {
  margin-top: 12px;
}

.reference-dialog .dialog-content.full-width {
  flex: 1;
  max-width: 100%;
}

.reference-dialog .dialog-header.left-aligned {
  justify-content: flex-start;
}

.reference-dialog .dialog-message.left-aligned {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  padding: 12px 16px;
}

.sources-list.compact.left-aligned {
  gap: 4px;
}

.source-item.compact.left-aligned {
  padding: 4px 8px;
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.source-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.source-right {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .reference-dialog {
    margin-top: 8px;
  }
  
  .reference-dialog .dialog-message.left-aligned {
    padding: 8px 12px;
  }
  
  .sources-list.compact.left-aligned {
    gap: 3px;
  }
  
  .source-item.compact.left-aligned {
    padding: 3px 6px;
  }
  
  .source-item.compact.left-aligned .source-link {
    font-size: 12px;
  }
  
  .source-right {
    font-size: 10px;
  }
}

/* GHS评分样式 */
.gsh-score {
  display: flex;
  align-items: center;
  flex: 1;
}

.gsh-score span {
  font-weight: 600;
  color: #333333;
}



/* 平台详情抽屉内容样式 */
.platform-detail-content {
  padding: 20px;
}

/* 结果标题样式 */
.result-title {
  margin: 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  padding-left: 0;
  padding-top: 4px;
  padding-bottom: 4px;
  border-radius: 4px;
}



/* 响应式设计 */
@media (max-width: 768px) {
  .monitoring-page {
    padding: 16px;
  }
  
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }
  
  .header-section > div {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .back-btn {
    width: 100%;
  }
  
  .task-info-section, .result-section, .chart-section, .keyword-analysis-section {
    padding: 16px;
  }
  
  .back-btn {
    width: 100%;
  }
  
  .breadcrumb {
    font-size: 12px;
  }
  
  .result-table {
    overflow-x: auto;
  }
  
  .content-with-keywords {
    padding: 12px;
    font-size: 13px;
  }
}
</style>