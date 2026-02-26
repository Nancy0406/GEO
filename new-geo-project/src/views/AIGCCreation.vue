<template>
  <div class="aigc-creation">
    <a-card class="main-card">
      <div class="header-section">
        <h2 class="page-title">AIGC创作</h2>
      </div>
      
      <!-- AI内容生成表单 -->
      <div class="form-section">
        <h3 class="section-title">AI内容生成</h3>
        <a-form layout="vertical" @submit="handleAIGCSubmit" class="aigc-form">
          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item label="平台选择">
                <a-select v-model="aigcForm.platform" placeholder="请选择发布平台" style="width: 100%">
                  <a-select-option value="抖音">抖音</a-select-option>
                  <a-select-option value="知乎">知乎</a-select-option>
                  <a-select-option value="小红书">小红书</a-select-option>
                  <a-select-option value="今日头条">今日头条</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="内容类型">
                <a-select v-model="aigcForm.contentType" placeholder="请选择内容类型" style="width: 100%">
                  <a-select-option value="article">文章</a-select-option>
                  <a-select-option value="post">动态</a-select-option>
                  <a-select-option value="video">视频脚本</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="品牌">
                <a-select v-model="aigcForm.brand" placeholder="请选择品牌" style="width: 100%">
                  <a-select-option value="猛士">猛士</a-select-option>
                  <a-select-option value="领克">领克</a-select-option>
                  <a-select-option value="特斯拉">特斯拉</a-select-option>
                  <a-select-option value="比亚迪">比亚迪</a-select-option>
                  <a-select-option value="小鹏">小鹏</a-select-option>
                  <a-select-option value="蔚来">蔚来</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="核心描述">
            <a-textarea v-model="aigcForm.description" placeholder="请输入内容核心描述，例如：领克01新能源汽车的续航表现" rows="4" style="width: 100%" />
          </a-form-item>
          <a-form-item label="平台风格提示词" v-if="aigcForm.platform" class="style-prompt-section">
            <a-card size="small" :bordered="false" class="style-prompt-card">
              <p>{{ platformStylePrompts[aigcForm.platform] }}</p>
            </a-card>
          </a-form-item>
          <a-form-item class="form-actions">
            <a-button type="primary" html-type="submit" class="generate-btn">开始生成</a-button>
            <a-button @click="resetAIGCForm" class="reset-btn">重置</a-button>
          </a-form-item>
        </a-form>
      </div>
      
      <!-- 生成结果 -->
      <div v-if="aigcResult" class="result-section">
        <h3 class="section-title">生成结果</h3>
        <div class="result-card">
          <div class="result-header">
            <h4 class="result-title">标题：{{ aigcResult.title }}</h4>
            <div class="result-meta">
              <span class="result-platform">平台：{{ aigcResult.platform }}</span>
              <span class="result-time">生成时间：{{ aigcResult.createdAt }}</span>
            </div>
          </div>
          <a-divider class="result-divider" />
          <div class="result-content">
            <h4 class="content-label">内容：</h4>
            <p class="content-text">{{ aigcResult.content }}</p>
          </div>
          <div class="result-actions">
            <a-button type="primary" class="save-btn" @click="saveGeneratedContent">保存内容</a-button>
            <a-button class="regenerate-btn" @click="regenerateContent">重新生成</a-button>
            <a-button class="discard-btn" @click="discardGeneratedContent">丢弃</a-button>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      aigcForm: {
        platform: '',
        contentType: '',
        brand: '',
        description: ''
      },
      aigcResult: null,
      platformStylePrompts: {
        '抖音': '抖音风格：简短有力，富有节奏感，使用流行词汇，加入表情符号，吸引年轻用户，适合短视频文案。',
        '知乎': '知乎风格：专业深度，逻辑清晰，数据支撑，引用权威来源，注重用户体验分享，适合长篇问答和文章。',
        '小红书': '小红书风格：亲切自然，使用emoji，注重个人体验，强调产品细节，加入实用建议，适合种草笔记。',
        '今日头条': '今日头条风格：标题吸引人，内容简洁明了，突出新闻性，使用口语化表达，适合资讯类内容。'
      }
    }
  },
  methods: {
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
        brand: '',
        description: ''
      }
      this.aigcResult = null
    },
    saveGeneratedContent() {
      if (this.aigcResult) {
        // 这里可以添加保存到后端的逻辑
        this.$message.success('内容保存成功')
        this.aigcResult = null
        // 跳转到内容列表页面
        this.$router.push('/content-list')
      }
    },
    regenerateContent() {
      // 重新生成内容，使用当前表单数据
      this.handleAIGCSubmit(new Event('submit'))
    },
    discardGeneratedContent() {
      this.aigcResult = null
    }
  }
}
</script>

<style scoped>
.aigc-creation {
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
  padding: 0 24px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333333;
  letter-spacing: 0.5px;
}

/* 表单部分样式 */
.form-section {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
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

/* 表单样式 */
.aigc-form {
  background-color: #fafafa;
  padding: 20px;
  border-radius: 8px;
}

/* 平台风格提示词样式 */
.style-prompt-section {
  margin-top: 8px;
}

.style-prompt-card {
  background-color: #f0f7ff !important;
  border-radius: 6px;
  padding: 12px;
  border-left: 3px solid #1890ff;
}

.style-prompt-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #333333;
}

/* 表单按钮样式 */
.form-actions {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-top: 12px;
}

.generate-btn {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 400;
  border-radius: 4px;
  transition: all 0.2s ease;
  height: 32px;
}

.generate-btn:hover {
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
}

.reset-btn {
  margin-left: 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
  padding: 6px 12px;
  height: 32px;
  font-size: 13px;
}

.reset-btn:hover {
  background-color: #f5f5f5;
}

/* 结果部分样式 */
.result-section {
  padding: 20px;
}

.result-card {
  background-color: #fafafa;
  border-radius: 6px;
  padding: 16px;
  border: 1px solid #e8e8e8;
}

.result-header {
  margin-bottom: 12px;
}

.result-title {
  margin: 8px 0;
  font-size: 15px;
  font-weight: 500;
  color: #444444;
  padding-top: 2px;
  padding-bottom: 2px;
  border-radius: 4px;
}

.result-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
  color: #666666;
}

.result-platform, .result-time {
  display: inline-block;
}

.result-divider {
  margin: 12px 0;
}

.result-content {
  margin-bottom: 16px;
}

.content-label {
  margin: 0 0 6px;
  font-size: 13px;
  font-weight: 500;
  color: #333333;
}

.content-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #333333;
  white-space: pre-wrap;
  background-color: #ffffff;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #e8e8e8;
  min-height: 100px;
}

/* 结果按钮样式 */
.result-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.save-btn, .regenerate-btn, .discard-btn {
  border-radius: 4px;
  transition: all 0.2s ease;
  padding: 4px 12px;
  height: 30px;
  font-size: 13px;
}

.save-btn:hover {
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
}

.regenerate-btn:hover {
  background-color: #f5f5f5;
}

.discard-btn:hover {
  background-color: #fafafa;
  color: #ff4d4f;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .aigc-creation {
    padding: 16px;
  }
  
  .main-card {
    border-radius: 8px;
  }
  
  .form-section, .result-section {
    padding: 16px;
  }
  
  .aigc-form {
    padding: 16px;
  }
  
  .result-card {
    padding: 16px;
  }
  
  .a-row {
    flex-direction: column;
  }
  
  .a-col {
    width: 100%;
    margin-bottom: 12px;
  }
  
  .result-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .result-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .save-btn, .regenerate-btn, .discard-btn {
    width: 100%;
  }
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

.result-section {
  animation: fadeIn 0.3s ease-in-out;
}

/* 加载状态 */
.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  background-color: #fafafa;
  border-radius: 8px;
}
</style>