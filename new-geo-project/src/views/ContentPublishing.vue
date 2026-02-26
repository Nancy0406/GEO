<template>
  <div class="content-publishing">
    <a-card style="marginBottom: 16px">
      <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
        <h2 style="margin: 0">内容管理</h2>
        <div>
          <a-button type="primary" icon="plus" style="marginRight: 8px" @click="showCreateModal">添加内容</a-button>
          <a-button type="primary" icon="robot" @click="activeTab = 'aigc-creation'">AI生成内容</a-button>
        </div>
      </div>
      
      <a-tabs v-model="activeTab">
        <a-tab-pane tab="内容列表" key="content-list">
          <div style="marginBottom: 16px; display: flex; justify-content: space-between; align-items: center">
            <a-input-search placeholder="搜索内容" style="width: 300px" @search="handleContentSearch" />
            <a-button type="primary" icon="sync" @click="refreshContentList">刷新列表</a-button>
          </div>
          <a-table :columns="contentColumns" :data-source="contents" row-key="id" size="middle">
            <template slot="platform" slot-scope="text">
              <a-tag>{{ text }}</a-tag>
            </template>
            <template slot="status" slot-scope="text">
              <a-tag :color="text === '已发布' ? 'green' : text === '审核中' ? 'blue' : 'orange'">
                {{ text }}
              </a-tag>
            </template>
            <template slot="action" slot-scope="record">
              <a-button type="text" icon="eye" style="marginRight: 8px" @click="viewContent(record)">查看</a-button>
              <a-button type="text" icon="edit" style="marginRight: 8px" @click="editContent(record)">编辑</a-button>
              <a-button type="primary" icon="send" style="marginRight: 8px" @click="publishContent(record)">发布</a-button>
              <a-button type="text" danger icon="delete" @click="deleteContent(record.id)">删除</a-button>
            </template>
          </a-table>
        </a-tab-pane>
        <a-tab-pane tab="发布记录" key="publishing-history">
          <div style="marginBottom: 16px; display: flex; justify-content: space-between; align-items: center">
            <a-input-search placeholder="搜索发布记录" style="width: 300px" @search="handlePublishingSearch" />
            <a-button type="primary" icon="sync" @click="refreshPublishingList">刷新列表</a-button>
          </div>
          <a-table :columns="publishingColumns" :data-source="publishings" row-key="id" size="middle">
            <template slot="platform" slot-scope="text">
              <a-tag>{{ text }}</a-tag>
            </template>
            <template slot="status" slot-scope="text">
              <a-tag :color="text === '已发布' ? 'green' : text === '发布中' ? 'blue' : text === '待发布' ? 'orange' : 'red'">
                {{ text }}
              </a-tag>
            </template>
            <template slot="url" slot-scope="text">
              <a :href="text" target="_blank" v-if="text">查看</a>
              <span v-else>-</span>
            </template>
            <template slot="action" slot-scope="record">
              <a-button type="text" icon="eye" style="marginRight: 8px" @click="viewPublishing(record)">查看</a-button>
              <a-button type="text" icon="reload" style="marginRight: 8px" @click="retryPublishing(record.id)">重试</a-button>
              <a-button type="text" danger icon="delete" @click="deletePublishing(record.id)">删除</a-button>
            </template>
          </a-table>
        </a-tab-pane>
        <a-tab-pane tab="AIGC创作" key="aigc-creation">
          <a-card style="marginBottom: 16px">
            <h3 style="margin-top: 0; margin-bottom: 16px">AI内容生成</h3>
            <a-form layout="vertical" @submit="handleAIGCSubmit">
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item label="平台选择">
                    <a-select v-model="aigcForm.platform" placeholder="请选择发布平台" style="width: 100%">
                      <a-select-option value="抖音">抖音</a-select-option>
                      <a-select-option value="知乎">知乎</a-select-option>
                      <a-select-option value="小红书">小红书</a-select-option>
                      <a-select-option value="今日头条">今日头条</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="内容类型">
                    <a-select v-model="aigcForm.contentType" placeholder="请选择内容类型" style="width: 100%">
                      <a-select-option value="article">文章</a-select-option>
                      <a-select-option value="post">动态</a-select-option>
                      <a-select-option value="video">视频脚本</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
              </a-row>
              <a-form-item label="核心描述">
                <a-textarea v-model="aigcForm.description" placeholder="请输入内容核心描述，例如：领克01新能源汽车的续航表现" rows="4" style="width: 100%" />
              </a-form-item>
              <a-form-item label="平台风格提示词" v-if="aigcForm.platform">
                <a-card size="small" :bordered="false" style="background-color: #fafafa; padding: 12px">
                  <p>{{ platformStylePrompts[aigcForm.platform] }}</p>
                </a-card>
              </a-form-item>
              <a-form-item>
                <a-button type="primary" html-type="submit" style="marginRight: 8px">开始生成</a-button>
                <a-button @click="resetAIGCForm">重置</a-button>
              </a-form-item>
            </a-form>
          </a-card>
          
          <!-- 生成结果 -->
          <a-card v-if="aigcResult" title="生成结果" style="marginBottom: 16px">
            <div style="marginBottom: 16px">
              <h4>标题：{{ aigcResult.title }}</h4>
              <p>平台：{{ aigcResult.platform }}</p>
              <p>生成时间：{{ aigcResult.createdAt }}</p>
            </div>
            <a-divider />
            <div style="marginBottom: 16px">
              <h4>内容：</h4>
              <p style="white-space: pre-wrap">{{ aigcResult.content }}</p>
            </div>
            <div style="display: flex; justify-content: flex-end">
              <a-button type="primary" style="marginRight: 8px" @click="saveGeneratedContent">保存内容</a-button>
              <a-button @click="discardGeneratedContent">丢弃</a-button>
            </div>
          </a-card>
        </a-tab-pane>
      </a-tabs>
    </a-card>
    
    <!-- 内容详情模态框 -->
    <a-modal v-model="contentModalVisible" :title="contentModalTitle" width="800px">
      <a-descriptions bordered v-if="selectedContent">
        <a-descriptions-item label="平台">{{ selectedContent.platform }}</a-descriptions-item>
        <a-descriptions-item label="标题">{{ selectedContent.title }}</a-descriptions-item>
        <a-descriptions-item label="创作时间">{{ selectedContent.createdAt }}</a-descriptions-item>
        <a-descriptions-item label="操作人">{{ selectedContent.creator }}</a-descriptions-item>
        <a-descriptions-item label="状态">{{ selectedContent.status }}</a-descriptions-item>
        <a-descriptions-item label="内容" :span="3">{{ selectedContent.content }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
    
    <!-- 发布记录详情模态框 -->
    <a-modal v-model="publishingModalVisible" :title="publishingModalTitle" width="800px">
      <a-descriptions bordered v-if="selectedPublishing">
        <a-descriptions-item label="平台">{{ selectedPublishing.platform }}</a-descriptions-item>
        <a-descriptions-item label="发布账号">{{ selectedPublishing.account }}</a-descriptions-item>
        <a-descriptions-item label="标题">{{ selectedPublishing.title }}</a-descriptions-item>
        <a-descriptions-item label="发布时间">{{ selectedPublishing.publishTime }}</a-descriptions-item>
        <a-descriptions-item label="发布人">{{ selectedPublishing.publisher }}</a-descriptions-item>
        <a-descriptions-item label="状态">{{ selectedPublishing.status }}</a-descriptions-item>
        <a-descriptions-item label="链接" :span="3">
          <a :href="selectedPublishing.url" target="_blank" v-if="selectedPublishing.url">{{ selectedPublishing.url }}</a>
          <span v-else>-</span>
        </a-descriptions-item>
        <a-descriptions-item label="内容" :span="3">{{ selectedPublishing.content }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 'content-list',
      aigcForm: {
        platform: '',
        contentType: '',
        description: ''
      },
      aigcResult: null,
      contentModalVisible: false,
      publishingModalVisible: false,
      contentModalTitle: '',
      publishingModalTitle: '',
      selectedContent: null,
      selectedPublishing: null,
      contents: [
        {
          id: 1,
          platform: '知乎',
          title: '领克01新能源汽车续航实测',
          content: '本文详细测试了领克01新能源汽车的续航表现，在城市道路、高速公路等不同场景下的实际续航里程，以及充电时间和充电便利性等方面的体验。测试结果显示，领克01新能源汽车在综合工况下的续航表现达到了官方标称的水平，满足日常使用需求。',
          status: '已发布',
          createdAt: '2024-01-30 10:00',
          creator: 'admin',
          isPublished: true
        },
        {
          id: 2,
          platform: '小红书',
          title: '领克新能源汽车技术解析',
          content: '领克新能源汽车采用了先进的三电技术，包括高效电机、智能电池管理系统和快充技术。本文详细解析了领克新能源汽车的技术优势，以及这些技术如何提升车辆的性能和用户体验。',
          status: '审核中',
          createdAt: '2024-01-29 15:30',
          creator: 'admin',
          isPublished: false
        },
        {
          id: 3,
          platform: '抖音',
          title: '领克03新能源版上市发布会',
          content: '领克03新能源版正式上市，售价15.98万元起。本次发布会介绍了领克03新能源版的外观设计、内饰配置、动力系统和智能科技等方面的特点，以及上市后的市场策略和用户权益。',
          status: '草稿',
          createdAt: '2024-01-28 09:00',
          creator: 'admin',
          isPublished: false
        }
      ],
      publishings: [
        {
          id: 1,
          platform: '知乎',
          account: '领克汽车官方',
          title: '领克01新能源汽车续航实测',
          content: '本文详细测试了领克01新能源汽车的续航表现...',
          url: 'https://zhihu.com/p/123456',
          publishTime: '2024-01-30 10:00',
          publisher: 'admin'
        },
        {
          id: 2,
          platform: '小红书',
          account: '领克汽车',
          title: '领克01新能源汽车续航实测',
          content: '本文详细测试了领克01新能源汽车的续航表现...',
          url: 'https://xiaohongshu.com/123456',
          publishTime: '2024-01-30 10:05',
          publisher: 'admin'
        },
        {
          id: 3,
          platform: '抖音',
          account: '领克汽车官方',
          title: '领克新能源汽车技术解析',
          content: '领克新能源汽车采用了先进的三电技术...',
          url: '',
          publishTime: '2024-01-29 15:30',
          publisher: 'admin'
        }
      ],
      contentColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '平台', dataIndex: 'platform', key: 'platform', scopedSlots: { customRender: 'platform' } },
        { title: '标题', dataIndex: 'title', key: 'title' },
        { title: '创作时间', dataIndex: 'createdAt', key: 'createdAt' },
        { title: '操作人', dataIndex: 'creator', key: 'creator' },
        { title: '是否发布', dataIndex: 'isPublished', key: 'isPublished', customRender: (text) => text ? '是' : '否' },
        { title: '状态', dataIndex: 'status', key: 'status', scopedSlots: { customRender: 'status' } },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      publishingColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '平台', dataIndex: 'platform', key: 'platform', scopedSlots: { customRender: 'platform' } },
        { title: '发布账号', dataIndex: 'account', key: 'account' },
        { title: '标题', dataIndex: 'title', key: 'title' },
        { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime' },
        { title: '发布人', dataIndex: 'publisher', key: 'publisher' },
        { title: '链接', dataIndex: 'url', key: 'url', scopedSlots: { customRender: 'url' } },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      platformStylePrompts: {
        '抖音': '抖音风格：简短有力，富有节奏感，使用流行词汇，加入表情符号，吸引年轻用户，适合短视频文案。',
        '知乎': '知乎风格：专业深度，逻辑清晰，数据支撑，引用权威来源，注重用户体验分享，适合长篇问答和文章。',
        '小红书': '小红书风格：亲切自然，使用emoji，注重个人体验，强调产品细节，加入实用建议，适合种草笔记。',
        '今日头条': '今日头条风格：标题吸引人，内容简洁明了，突出新闻性，使用口语化表达，适合资讯类内容。'
      }
    }
  },
  methods: {
    // AIGC创作相关方法
    handleAIGCSubmit(e) {
      e.preventDefault()
      // 模拟AI生成内容
      this.aigcResult = {
        id: Date.now(),
        platform: this.aigcForm.platform,
        title: `${this.aigcForm.description} - ${this.aigcForm.platform}风格`,
        content: `根据${this.aigcForm.platform}平台风格生成的内容：\n\n${this.aigcForm.description}\n\n这是AI根据平台风格提示词生成的详细内容，包含了平台特色的表达手法和内容结构。`,
        createdAt: new Date().toLocaleString(),
        creator: 'admin'
      }
    },
    resetAIGCForm() {
      this.aigcForm = {
        platform: '',
        contentType: '',
        description: ''
      }
      this.aigcResult = null
    },
    saveGeneratedContent() {
      if (this.aigcResult) {
        const newContent = {
          id: this.aigcResult.id,
          platform: this.aigcResult.platform,
          title: this.aigcResult.title,
          content: this.aigcResult.content,
          status: '草稿',
          createdAt: this.aigcResult.createdAt,
          creator: this.aigcResult.creator,
          isPublished: false
        }
        this.contents.unshift(newContent)
        this.$message.success('内容保存成功')
        this.aigcResult = null
        this.activeTab = 'content-list'
      }
    },
    discardGeneratedContent() {
      this.aigcResult = null
    },
    
    // 内容列表相关方法
    showCreateModal() {
      // 实现添加内容的模态框
      this.$message.info('添加内容功能开发中')
    },
    handleContentSearch(value) {
      this.$message.info(`搜索内容: ${value}`)
    },
    refreshContentList() {
      this.$message.success('内容列表已刷新')
    },
    viewContent(record) {
      this.selectedContent = record
      this.contentModalTitle = '内容详情'
      this.contentModalVisible = true
    },
    editContent(record) {
      this.$message.info(`编辑内容: ${record.id}`)
    },
    publishContent(record) {
      this.$message.info(`发布内容: ${record.id}`)
    },
    deleteContent(id) {
      this.$confirm('确定要删除这条内容吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.contents = this.contents.filter(item => item.id !== id)
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    
    // 发布记录相关方法
    handlePublishingSearch(value) {
      this.$message.info(`搜索发布记录: ${value}`)
    },
    refreshPublishingList() {
      this.$message.success('发布记录已刷新')
    },
    viewPublishing(record) {
      this.selectedPublishing = record
      this.publishingModalTitle = '发布记录详情'
      this.publishingModalVisible = true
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
    }
  }
}
</script>

<style scoped>
.content-publishing {
  padding: 0 24px;
}

/* 平台风格提示词卡片样式 */
.platform-prompt-card {
  background-color: #fafafa;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 16px;
}

/* 生成结果样式 */
.generated-result {
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 16px;
  margin-top: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .a-form-item {
    margin-bottom: 12px;
  }
  
  .a-row {
    flex-direction: column;
  }
  
  .a-col {
    width: 100%;
    margin-bottom: 12px;
  }
}
</style>
