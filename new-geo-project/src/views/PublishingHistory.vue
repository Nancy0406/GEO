<template>
  <div class="publishing-history">
    <!-- 发布记录列表页面 -->
    <div v-if="!selectedPublishing">
      <a-card class="main-card">
        <div class="header-section">
          <h2 class="page-title">发布记录</h2>
        </div>
        
        <!-- 品牌选项卡 -->
        <div class="brand-tabs-section">
          <a-radio-group v-model="filter.brand" @change="handleFilterChange" class="brand-tabs">
            <a-radio-button value="">全部</a-radio-button>
            <a-radio-button value="猛士">猛士</a-radio-button>
            <a-radio-button value="领克">领克</a-radio-button>
            <a-radio-button value="特斯拉">特斯拉</a-radio-button>
            <a-radio-button value="比亚迪">比亚迪</a-radio-button>
            <a-radio-button value="小鹏">小鹏</a-radio-button>
            <a-radio-button value="蔚来">蔚来</a-radio-button>
          </a-radio-group>
        </div>
        
        <div class="filter-section">
          <div class="filter-controls">
            <a-input-search placeholder="搜索发布记录" style="width: 300px" class="search-input" @search="handlePublishingSearch" />
            <a-select placeholder="平台" style="width: 150px; marginLeft: 12px" v-model="filter.platform" @change="handleFilterChange">
              <a-select-option value="">全部</a-select-option>
              <a-select-option value="抖音">抖音</a-select-option>
              <a-select-option value="知乎">知乎</a-select-option>
              <a-select-option value="小红书">小红书</a-select-option>
              <a-select-option value="今日头条">今日头条</a-select-option>
            </a-select>
            <a-select placeholder="发布人" style="width: 150px; marginLeft: 12px" v-model="filter.publisher" @change="handleFilterChange">
              <a-select-option value="">全部</a-select-option>
              <a-select-option value="admin">admin</a-select-option>
            </a-select>
          </div>
          <a-button icon="sync" class="refresh-btn" @click="refreshPublishingList">刷新</a-button>
        </div>
        
        <a-table 
          :columns="publishingColumns" 
          :data-source="getFilteredPublishings()" 
          row-key="id" 
          class="publishing-table"
          :pagination="{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: total => `共 ${total} 条记录`,
            onChange: this.handlePaginationChange
          }"
        >
          <template slot="platform" slot-scope="{ text }">
            <a-tag>{{ text }}</a-tag>
          </template>
          <template slot="title" slot-scope="{ text, row }">
            <span class="title-link" @click="viewPublishing(row)">
              {{ text }}
            </span>
          </template>
          <template slot="status" slot-scope="{ text }">
            <a-tag :color="text === '已发布' ? 'green' : text === '发布中' ? 'blue' : text === '待发布' ? 'orange' : 'red'">
              {{ text }}
            </a-tag>
          </template>
          <template slot="url" slot-scope="{ text }">
            <a :href="text" target="_blank" v-if="text">查看</a>
            <span v-else>-</span>
          </template>
          <template slot="action" slot-scope="{ row }">
            <a-button type="link" icon="eye" style="marginRight: 8px" @click="viewPublishing(row)">查看</a-button>
            <a-button type="link" danger icon="delete" @click="deletePublishing(row.id)">删除</a-button>
          </template>
        </a-table>
      </a-card>
    </div>
    
    <!-- 发布记录详情内页 -->
    <div v-else class="publishing-detail-page">
      <a-card class="detail-card">
        <div class="header-section">
          <div class="breadcrumb">
            <a @click="backToList" class="breadcrumb-link">发布记录</a>
            <span class="breadcrumb-separator">/</span>
            <span class="breadcrumb-current">发布记录详情</span>
          </div>
          <h2 class="page-title">发布记录详情</h2>
        </div>
        
        <div class="publishing-info-section">
          <h3 class="section-title">发布信息</h3>
          <a-descriptions bordered class="publishing-descriptions">
            <a-descriptions-item label="ID">{{ selectedPublishing.id }}</a-descriptions-item>
            <a-descriptions-item label="平台">{{ selectedPublishing.platform }}</a-descriptions-item>
            <a-descriptions-item label="发布账号">{{ selectedPublishing.account }}</a-descriptions-item>
            <a-descriptions-item label="标题">{{ selectedPublishing.title }}</a-descriptions-item>
            <a-descriptions-item label="发布时间">{{ selectedPublishing.publishTime }}</a-descriptions-item>
            <a-descriptions-item label="发布人">{{ selectedPublishing.publisher }}</a-descriptions-item>
            <a-descriptions-item label="链接">
              <a :href="selectedPublishing.url" target="_blank" v-if="selectedPublishing.url">{{ selectedPublishing.url }}</a>
              <span v-else>-</span>
            </a-descriptions-item>
          </a-descriptions>
        </div>
        
        <a-divider class="section-divider" />
        
        <div class="content-body-section">
          <h3 class="section-title">发布内容</h3>
          <div class="content-body">
            {{ selectedPublishing.content }}
          </div>
        </div>
        
        <div class="detail-actions">
          <a-button type="primary" class="retry-btn" @click="retryPublishing(selectedPublishing.id)">重试发布</a-button>
          <a-button class="back-btn" @click="backToList">返回列表</a-button>
        </div>
      </a-card>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    // 发布平台列表
    const publishPlatforms = ['抖音', '知乎', '小红书', '今日头条']
    
    // 汽车品牌列表
    const carBrands = ['领克', '特斯拉', '比亚迪', '小鹏', '蔚来', '猛士', '理想', '广汽埃安', '华为问界']
    
    // 汽车型号列表
    const carModels = ['01', '03', 'Model Y', 'Model 3', '汉DM-i', '小鹏G9', 'ES7', '917', 'L9', 'AION Y Plus', 'M5智驾版']
    
    // 汽车行业文章标题模板
    const titleTemplates = [
      '{{brand}}{{model}}{{feature}}深度评测',
      '{{brand}}{{model}}{{feature}}实测',
      '{{brand}}{{model}}{{feature}}使用体验分享',
      '{{brand}}{{model}}{{feature}}技术解析',
      '{{brand}}{{model}}{{feature}}上市发布会',
      '{{brand}}{{model}}对比{{otherBrand}}{{otherModel}}：谁是更好的选择？',
      '{{year}}年值得期待的{{category}}盘点',
      '{{brand}}{{model}}{{feature}}：真实路况下的表现',
      '{{brand}}{{model}}{{feature}}：消费者购车参考',
      '{{brand}}{{model}}{{feature}}：技术优势解析'
    ]
    
    // 汽车功能特性
    const carFeatures = ['新能源', '智能驾驶', '续航', '空间', '动力', '越野性能', '智能座舱', '性价比', '安全性能', '舒适性']
    
    // 汽车类别
    const carCategories = ['新能源汽车', 'SUV', '轿车', '硬派越野车', '智能汽车']
    
    // 年份
    const years = ['2024', '2025']
    
    // 生成随机发布记录
    const generatePublishings = () => {
      const publishings = []
      const accounts = {
        '领克': ['领克汽车官方', '领克汽车'],
        '特斯拉': ['特斯拉中国'],
        '比亚迪': ['比亚迪汽车'],
        '小鹏': ['小鹏汽车'],
        '蔚来': ['蔚来汽车'],
        '猛士': ['猛士汽车'],
        '理想': ['理想汽车'],
        '广汽埃安': ['广汽埃安'],
        '华为问界': ['华为问界']
      }
      
      for (let i = 1; i <= 10; i++) {
        const platform = publishPlatforms[Math.floor(Math.random() * publishPlatforms.length)]
        const brand = carBrands[Math.floor(Math.random() * carBrands.length)]
        const model = carModels[Math.floor(Math.random() * carModels.length)]
        const otherBrand = carBrands[Math.floor(Math.random() * carBrands.length)]
        const otherModel = carModels[Math.floor(Math.random() * carModels.length)]
        const feature = carFeatures[Math.floor(Math.random() * carFeatures.length)]
        const category = carCategories[Math.floor(Math.random() * carCategories.length)]
        const year = years[Math.floor(Math.random() * years.length)]
        const account = accounts[brand][Math.floor(Math.random() * accounts[brand].length)]
        
        // 随机选择标题模板
        let template = titleTemplates[Math.floor(Math.random() * titleTemplates.length)]
        
        // 替换模板中的变量
        let title = template
          .replace('{{brand}}', brand)
          .replace('{{model}}', model)
          .replace('{{otherBrand}}', otherBrand)
          .replace('{{otherModel}}', otherModel)
          .replace('{{feature}}', feature)
          .replace('{{category}}', category)
          .replace('{{year}}', year)
        
        // 生成随机发布时间
        const date = new Date()
        date.setDate(date.getDate() - Math.floor(Math.random() * 15))
        const hours = String(Math.floor(Math.random() * 12) + 9).padStart(2, '0')
        const minutes = String(Math.floor(Math.random() * 60)).padStart(2, '0')
        const publishTime = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${hours}:${minutes}`
        
        // 生成随机URL
        let url = ''
        if (Math.random() > 0.3) {
          const domain = platform === '抖音' ? 'douyin.com' : 
                        platform === '知乎' ? 'zhihu.com' : 
                        platform === '小红书' ? 'xiaohongshu.com' : 'toutiao.com'
          url = `https://${domain}/${Math.random().toString(36).substr(2, 6)}`
        }
        
        publishings.push({
          id: i,
          platform: platform,
          brand: brand,
          account: account,
          title: title,
          content: `本文详细介绍了${brand}${model}的${feature}表现，从多个方面进行了深入分析，为消费者提供全面的购车参考。`,
          url: url,
          publishTime: publishTime,
          publisher: 'admin',
          status: Math.random() > 0.2 ? '已发布' : '发布失败',
          mentionCount: Math.random() > 0.2 ? Math.floor(Math.random() * 500) : 0,
          recommendCount: Math.random() > 0.2 ? Math.floor(Math.random() * 300) : 0,
          accuracyRate: Math.floor(Math.random() * 40) + 60
        })
      }
      return publishings
    }
    
    return {
      selectedPublishing: null,
      filter: {
        platform: '',
        publisher: '',
        brand: ''
      },
      searchValue: '',
      pagination: {
        current: 1,
        pageSize: 10,
        total: 0
      },
      publishings: generatePublishings(),
      publishingColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '平台', dataIndex: 'platform', key: 'platform', scopedSlots: { customRender: 'platform' } },
        { title: '品牌', dataIndex: 'brand', key: 'brand' },
        { title: '发布账号', dataIndex: 'account', key: 'account' },
        { title: '标题', dataIndex: 'title', key: 'title', scopedSlots: { customRender: 'title' } },
        { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime' },
        { title: '发布人', dataIndex: 'publisher', key: 'publisher' },
        { title: '链接', dataIndex: 'url', key: 'url', scopedSlots: { customRender: 'url' } },
        { title: '状态', dataIndex: 'status', key: 'status', scopedSlots: { customRender: 'status' } },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ]
    }
  },
  methods: {
    handlePublishingSearch(value) {
      this.searchValue = value
      this.pagination.current = 1
      this.getFilteredPublishings()
    },
    refreshPublishingList() {
      this.filter.platform = ''
      this.filter.publisher = ''
      this.filter.brand = ''
      this.searchValue = ''
      this.pagination.current = 1
      this.getFilteredPublishings()
      this.$message.success('发布记录已刷新')
    },
    handlePaginationChange(page, pageSize) {
      this.pagination.current = page
      this.pagination.pageSize = pageSize
    },
    viewPublishing(record) {
      this.selectedPublishing = record
    },
    backToList() {
      this.selectedPublishing = null
    },
    retryPublishing(id) {
      this.$message.info(`重试发布: ${id}`)
    },
    deletePublishing(id) {
      this.$confirm('确定要删除这条发布记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.publishings = this.publishings.filter(item => item.id !== id)
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    handleFilterChange() {
      // 这里可以添加实际的筛选逻辑
      this.getFilteredPublishings()
    },
    getFilteredPublishings() {
      // 这里可以添加实际的筛选逻辑
      let filteredPublishings = [...this.publishings]
      
      // 按平台筛选
      if (this.filter.platform) {
        filteredPublishings = filteredPublishings.filter(item => item.platform === this.filter.platform)
      }
      
      // 按品牌筛选
      if (this.filter.brand) {
        filteredPublishings = filteredPublishings.filter(item => item.brand === this.filter.brand)
      }
      
      // 按发布人筛选
      if (this.filter.publisher) {
        filteredPublishings = filteredPublishings.filter(item => item.publisher === this.filter.publisher)
      }
      
      // 按搜索关键词筛选
      if (this.searchValue) {
        const searchLower = this.searchValue.toLowerCase()
        filteredPublishings = filteredPublishings.filter(item => 
          item.title.toLowerCase().includes(searchLower) ||
          item.content.toLowerCase().includes(searchLower)
        )
      }
      
      this.pagination.total = filteredPublishings.length
      return filteredPublishings
    }
  }
}
</script>

<style scoped>
.publishing-history {
  padding: 24px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 64px);
}

/* 主卡片样式 */
.main-card, .detail-card {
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

/* 筛选部分样式 */
.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

/* 品牌选项卡样式 */
.brand-tabs-section {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.brand-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.brand-tabs .ant-radio-button-wrapper {
  margin-right: 0;
  border-radius: 4px;
}

.brand-tabs .ant-radio-button-wrapper:first-child {
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}

.brand-tabs .ant-radio-button-wrapper:last-child {
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}

.filter-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  border-radius: 6px;
}

.refresh-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  background-color: #f0f0f0;
}

/* 标题链接样式 */
.title-link {
  color: #1890ff;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.3s ease;
}

.title-link:hover {
  color: #40a9ff;
  text-decoration: underline;
}

/* 发布记录表格样式 */
.publishing-table {
  padding: 0 24px 24px;
}

.publishing-table .ant-table-thead > tr > th {
  font-weight: 600;
  background-color: #fafafa;
}

.publishing-table .ant-table-tbody > tr:hover > td {
  background-color: #f6f8fa;
}

/* 发布记录详情页面样式 */
.publishing-detail-page {
  animation: fadeIn 0.3s ease-in-out;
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

/* 发布信息部分样式 */
.publishing-info-section {
  padding: 24px;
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
}

.publishing-descriptions {
  border-radius: 6px;
  overflow: hidden;
}

.publishing-descriptions .ant-descriptions-item-label {
  font-weight: 600;
  background-color: #fafafa;
}

/* 分隔线样式 */
.section-divider {
  margin: 0;
}

/* 内容正文部分样式 */
.content-body-section {
  padding: 24px;
  border-top: 1px solid #f0f0f0;
}

.content-body {
  background-color: #fafafa;
  padding: 20px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
  color: #333333;
  min-height: 200px;
  white-space: pre-wrap;
}

/* 详情页操作按钮样式 */
.detail-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
  gap: 12px;
}

.retry-btn, .back-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
  padding: 0 16px;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.back-btn:hover {
  background-color: #f0f0f0;
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .publishing-history {
    padding: 16px;
  }
  
  .header-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 16px;
  }
  
  .search-input {
    width: 100% !important;
  }
  
  .publishing-table {
    padding: 0 16px 16px;
  }
  
  .publishing-info-section, .content-body-section {
    padding: 16px;
  }
  
  .detail-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 16px;
  }
  
  .retry-btn, .back-btn {
    width: 100%;
  }
  
  .breadcrumb {
    font-size: 12px;
  }
}
</style>