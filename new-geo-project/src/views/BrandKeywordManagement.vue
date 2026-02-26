<template>
  <div class="brand-keyword-management">
    <!-- 品牌管理 -->
    <div v-if="$route.path === '/settings/brand-model'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">品牌管理</h2>
          <a-button type="primary" icon="plus">添加品牌</a-button>
        </div>
        
        <a-tabs v-model="activeTab">
          <a-tab-pane tab="品牌管理" key="brand-management">
            <a-table 
              :columns="brandColumns" 
              :data-source="brands" 
              row-key="id"
              :pagination="{
                current: pagination.brand.current,
                pageSize: pagination.brand.pageSize,
                total: pagination.brand.total,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                showTotal: total => `共 ${total} 条记录`,
                onChange: (page, pageSize) => {
                  pagination.brand.current = page
                  pagination.brand.pageSize = pageSize
                }
              }"
            >
              <template slot="action" slot-scope="record">
                <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
                <a-button type="text" danger icon="delete">删除</a-button>
              </template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane tab="车型管理" key="model-management">
            <a-table 
              :columns="modelColumns" 
              :data-source="models" 
              row-key="id"
              :pagination="{
                current: pagination.model.current,
                pageSize: pagination.model.pageSize,
                total: pagination.model.total,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                showTotal: total => `共 ${total} 条记录`,
                onChange: (page, pageSize) => {
                  pagination.model.current = page
                  pagination.model.pageSize = pageSize
                }
              }"
            >
              <template slot="action" slot-scope="record">
                <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
                <a-button type="text" danger icon="delete">删除</a-button>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </div>
    
    <!-- 关键词管理 -->
    <div v-else-if="$route.path === '/settings/keyword' || $route.path === '/brand-keyword-management'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">关键词管理</h2>
          <a-button type="primary" icon="plus">添加关键词</a-button>
        </div>
        
        <a-tabs v-model="activeKeywordType" style="marginBottom: 16px">
          <a-tab-pane tab="全部" key="all"></a-tab-pane>
          <a-tab-pane tab="核心词" key="核心词"></a-tab-pane>
          <a-tab-pane tab="长尾词" key="长尾词"></a-tab-pane>
          <a-tab-pane tab="相关问题" key="相关问题"></a-tab-pane>
        </a-tabs>
        <a-table 
          :columns="keywordColumns" 
          :data-source="getFilteredKeywords()" 
          row-key="id"
          :pagination="{
            current: pagination.keyword.current,
            pageSize: pagination.keyword.pageSize,
            total: pagination.keyword.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: total => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              pagination.keyword.current = page
              pagination.keyword.pageSize = pageSize
            }
          }"
        >
          <template slot="type" slot-scope="text">
            <a-tag :color="text === '核心词' ? 'blue' : text === '长尾词' ? 'green' : 'orange'">
              {{ text }}
            </a-tag>
          </template>
          <template slot="action" slot-scope="record">
            <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
            <a-button type="text" icon="export" style="marginRight: 8px" @click="extendKeyword(record)">延伸</a-button>
            <a-button type="text" danger icon="delete">删除</a-button>
          </template>
        </a-table>
      </a-card>
    </div>
    
    <!-- 平台管理 -->
    <div v-else-if="$route.path === '/settings/platform'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">平台管理</h2>
          <a-button type="primary" icon="plus">添加平台</a-button>
        </div>
        
        <a-tabs v-model="activePlatformTab">
          <a-tab-pane tab="发布平台" key="content-platforms">
            <a-table 
              :columns="platformColumns" 
              :data-source="contentPlatforms" 
              row-key="id"
              :pagination="{
                current: pagination.contentPlatform.current,
                pageSize: pagination.contentPlatform.pageSize,
                total: pagination.contentPlatform.total,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                showTotal: total => `共 ${total} 条记录`,
                onChange: (page, pageSize) => {
                  pagination.contentPlatform.current = page
                  pagination.contentPlatform.pageSize = pageSize
                }
              }"
            >
              <template slot="status" slot-scope="text">
                <a-badge :status="text === '启用' ? 'success' : 'error'" :text="text" />
              </template>
              <template slot="action" slot-scope="record">
                <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
                <a-button type="text" danger icon="delete">删除</a-button>
              </template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane tab="AI平台" key="ai-platforms">
            <a-table 
              :columns="platformColumns" 
              :data-source="aiPlatforms" 
              row-key="id"
              :pagination="{
                current: pagination.aiPlatform.current,
                pageSize: pagination.aiPlatform.pageSize,
                total: pagination.aiPlatform.total,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                showTotal: total => `共 ${total} 条记录`,
                onChange: (page, pageSize) => {
                  pagination.aiPlatform.current = page
                  pagination.aiPlatform.pageSize = pageSize
                }
              }"
            >
              <template slot="status" slot-scope="text">
                <a-badge :status="text === '启用' ? 'success' : 'error'" :text="text" />
              </template>
              <template slot="action" slot-scope="record">
                <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
                <a-button type="text" danger icon="delete">删除</a-button>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </div>
    
    <!-- 用户管理 -->
    <div v-else-if="$route.path === '/settings/user'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">用户管理</h2>
          <a-button type="primary" icon="plus">添加用户</a-button>
        </div>
        
        <a-table 
          :columns="userColumns" 
          :data-source="users" 
          row-key="id"
          :pagination="{
            current: pagination.user.current,
            pageSize: pagination.user.pageSize,
            total: pagination.user.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: total => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              pagination.user.current = page
              pagination.user.pageSize = pageSize
            }
          }"
        >
          <template slot="status" slot-scope="text">
            <a-badge :status="text === '启用' ? 'success' : 'error'" :text="text" />
          </template>
          <template slot="action" slot-scope="record">
            <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
            <a-button type="text" danger icon="delete">删除</a-button>
          </template>
        </a-table>
      </a-card>
    </div>
    
    <!-- 角色管理 -->
    <div v-else-if="$route.path === '/settings/role'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">角色管理</h2>
          <a-button type="primary" icon="plus">添加角色</a-button>
        </div>
        
        <a-table 
          :columns="roleColumns" 
          :data-source="roles" 
          row-key="id"
          :pagination="{
            current: pagination.role.current,
            pageSize: pagination.role.pageSize,
            total: pagination.role.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: total => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              pagination.role.current = page
              pagination.role.pageSize = pageSize
            }
          }"
        >
          <template slot="action" slot-scope="record">
            <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
            <a-button type="text" danger icon="delete">删除</a-button>
          </template>
        </a-table>
      </a-card>
    </div>
    
    <!-- 竞品管理 -->
    <div v-else-if="$route.path === '/settings/competitor'">
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">竞品管理</h2>
          <a-button type="primary" icon="plus">添加竞品</a-button>
        </div>
        
        <a-tabs v-model="activeBrandId" style="marginBottom: 16px">
          <a-tab-pane tab="全部" key="all"></a-tab-pane>
          <a-tab-pane v-for="brand in brands" :key="brand.id" :tab="brand.name"></a-tab-pane>
        </a-tabs>
        
        <a-table 
          :columns="competitorColumns" 
          :data-source="getFilteredCompetitors()" 
          row-key="id"
          :pagination="{
            current: pagination.competitor.current,
            pageSize: pagination.competitor.pageSize,
            total: pagination.competitor.total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: total => `共 ${total} 条记录`,
            onChange: (page, pageSize) => {
              pagination.competitor.current = page
              pagination.competitor.pageSize = pageSize
            }
          }"
        >
          <template slot="action" slot-scope="record">
            <a-button type="text" icon="edit" style="marginRight: 8px">编辑</a-button>
            <a-button type="text" danger icon="delete">删除</a-button>
          </template>
        </a-table>
      </a-card>
    </div>
    
    <!-- 默认显示 -->
    <div v-else>
      <a-card style="marginBottom: 16px">
        <div style="display: flex; justifyContent: space-between; alignItems: center; marginBottom: 16px">
          <h2 style="margin: 0">系统设置</h2>
        </div>
        <p style="textAlign: center; padding: 60px 0; backgroundColor: '#fafafa'; borderRadius: 8">
          请从左侧导航栏选择具体的设置项
        </p>
      </a-card>
    </div>
    
    <!-- 关键词延伸对话框 -->
    <a-modal
      title="延伸关键词"
      v-model="extendKeywordVisible"
      @ok="handleExtendKeyword"
      @cancel="handleExtendKeywordCancel"
      width="500px"
    >
      <div style="marginBottom: 16px">
        <p>关键词: {{ currentKeyword ? currentKeyword.keyword : '' }}</p>
      </div>
      <div style="marginBottom: 16px">
        <a-form-item label="长尾词数量">
          <a-input-number v-model="extendConfig.longTailCount" :min="1" :max="20" style="width: 100%" />
        </a-form-item>
      </div>
      <div style="marginBottom: 16px">
        <a-form-item label="关联问题数量">
          <a-input-number v-model="extendConfig.relatedQuestionsCount" :min="1" :max="20" style="width: 100%" />
        </a-form-item>
      </div>
    </a-modal>
  </div>
</template>

<script>
export default {
  methods: {
    // 打开关键词延伸对话框
    extendKeyword(record) {
      this.currentKeyword = record;
      this.extendConfig = {
        longTailCount: 5,
        relatedQuestionsCount: 5
      };
      this.extendKeywordVisible = true;
    },
    
    // 处理关键词延伸
    handleExtendKeyword() {
      const { longTailCount, relatedQuestionsCount } = this.extendConfig;
      const keyword = this.currentKeyword.keyword;
      
      // 生成长尾词
      for (let i = 0; i < longTailCount; i++) {
        const longTailKeyword = this.generateLongTailKeyword(keyword, i);
        this.keywords.push({
          id: this.keywords.length + 1,
          primaryCategory: this.currentKeyword.primaryCategory,
          secondaryCategory: this.currentKeyword.secondaryCategory,
          keyword: longTailKeyword,
          type: '长尾词',
          groupId: this.currentKeyword.groupId
        });
      }
      
      // 生成相关问题
      for (let i = 0; i < relatedQuestionsCount; i++) {
        const relatedQuestion = this.generateRelatedQuestion(keyword, i);
        this.keywords.push({
          id: this.keywords.length + 1,
          primaryCategory: this.currentKeyword.primaryCategory,
          secondaryCategory: this.currentKeyword.secondaryCategory,
          keyword: relatedQuestion,
          type: '相关问题',
          groupId: this.currentKeyword.groupId
        });
      }
      
      this.extendKeywordVisible = false;
    },
    
    // 取消关键词延伸
    handleExtendKeywordCancel() {
      this.extendKeywordVisible = false;
      this.currentKeyword = null;
    },
    
    // 生成长尾词
    generateLongTailKeyword(keyword, index) {
      const suffixes = ['价格', '怎么样', '评测', '优缺点', '对比', '推荐', '购买指南', '使用体验', '口碑', '参数配置'];
      const prefixes = ['最新', '2024款', '2025款', '豪华版', '标准版', '入门级', '高端', '性价比高的', '适合年轻人的', '适合家庭的'];
      
      const randomSuffix = suffixes[index % suffixes.length];
      const randomPrefix = prefixes[index % prefixes.length];
      
      if (index % 2 === 0) {
        return `${keyword} ${randomSuffix}`;
      } else {
        return `${randomPrefix} ${keyword}`;
      }
    },
    
    // 生成相关问题
    generateRelatedQuestion(keyword, index) {
      const questionStarters = ['什么是', '如何选择', '为什么', '哪个好', '怎么样', '值得买吗', '如何评价', '有哪些', '多少钱', '哪里买'];
      const questionEndings = ['？', '呢？', '呀？', '啊？'];
      
      const randomStarter = questionStarters[index % questionStarters.length];
      const randomEnding = questionEndings[index % questionEndings.length];
      
      return `${randomStarter} ${keyword}${randomEnding}`;
    },
    
    // 获取筛选后的关键词
    getFilteredKeywords() {
      let filteredKeywords = [];
      if (this.activeKeywordType === 'all') {
        filteredKeywords = this.keywords;
      } else {
        filteredKeywords = this.keywords.filter(keyword => keyword.type === this.activeKeywordType);
      }
      this.pagination.keyword.total = filteredKeywords.length;
      return filteredKeywords;
    },
    
    // 获取筛选后的竞品
    getFilteredCompetitors() {
      let filteredCompetitors = [];
      if (this.activeBrandId === 'all') {
        filteredCompetitors = this.competitors;
      } else {
        filteredCompetitors = this.competitors.filter(competitor => competitor.brandId == this.activeBrandId);
      }
      this.pagination.competitor.total = filteredCompetitors.length;
      return filteredCompetitors;
    }
  },
  
  mounted() {
    // 初始化分页总条数
    this.pagination.brand.total = this.brands.length;
    this.pagination.model.total = this.models.length;
    this.pagination.keyword.total = this.keywords.length;
    this.pagination.contentPlatform.total = this.contentPlatforms.length;
    this.pagination.aiPlatform.total = this.aiPlatforms.length;
    this.pagination.user.total = this.users.length;
    this.pagination.role.total = this.roles.length;
    this.pagination.competitor.total = this.competitors.length;
  },
  
  data() {
    return {
      activeTab: 'brand-management',
      activePlatformTab: 'content-platforms',
      extendKeywordVisible: false,
      currentKeyword: null,
      extendConfig: {
        longTailCount: 5,
        relatedQuestionsCount: 5
      },
      activeKeywordType: 'all',
      activeBrandId: 'all',
      // 分页配置
      pagination: {
        brand: { current: 1, pageSize: 10, total: 0 },
        model: { current: 1, pageSize: 10, total: 0 },
        keyword: { current: 1, pageSize: 10, total: 0 },
        contentPlatform: { current: 1, pageSize: 10, total: 0 },
        aiPlatform: { current: 1, pageSize: 10, total: 0 },
        user: { current: 1, pageSize: 10, total: 0 },
        role: { current: 1, pageSize: 10, total: 0 },
        competitor: { current: 1, pageSize: 10, total: 0 }
      },
      brands: [
        { id: 1, name: '领克', logoUrl: '', description: '吉利汽车旗下高端品牌' },
        { id: 2, name: '特斯拉', logoUrl: '', description: '美国电动汽车品牌' },
        { id: 3, name: '比亚迪', logoUrl: '', description: '中国新能源汽车品牌' }
      ],
      models: [
        { id: 1, brandId: 1, name: '领克01', description: '紧凑型SUV' },
        { id: 2, brandId: 1, name: '领克02', description: '跨界SUV' },
        { id: 3, brandId: 1, name: '领克03', description: '紧凑型轿车' },
        { id: 4, brandId: 2, name: 'Model 3', description: '中型轿车' },
        { id: 5, brandId: 2, name: 'Model Y', description: '紧凑型SUV' },
        { id: 6, brandId: 3, name: '汉', description: '中大型轿车' },
        { id: 7, brandId: 3, name: '唐', description: '中型SUV' }
      ],
      keywords: [
        { id: 1, primaryCategory: '战略', secondaryCategory: '品牌', keyword: '新能源汽车', type: '核心词', groupId: 1 },
        { id: 2, primaryCategory: '场景', secondaryCategory: '人群', keyword: '领克01续航里程', type: '长尾词', groupId: 2 },
        { id: 3, primaryCategory: '竞品', secondaryCategory: '品牌', keyword: '领克新能源汽车价格', type: '长尾词', groupId: 2 },
        { id: 4, primaryCategory: '场景', secondaryCategory: '人群', keyword: '领克新能源汽车怎么样？', type: '相关问题', groupId: 3 },
        { id: 5, primaryCategory: '竞品', secondaryCategory: '品牌', keyword: '领克和特斯拉哪个好？', type: '相关问题', groupId: 3 }
      ],
      contentPlatforms: [
        { id: 1, name: '知乎', url: 'https://www.zhihu.com', status: '启用', apiKey: 'zhihu_api_key', createdAt: '2024-01-20', type: 'content' },
        { id: 2, name: '小红书', url: 'https://www.xiaohongshu.com', status: '启用', apiKey: 'xiaohongshu_api_key', createdAt: '2024-01-19', type: 'content' },
        { id: 3, name: '抖音', url: 'https://www.douyin.com', status: '启用', apiKey: 'douyin_api_key', createdAt: '2024-01-18', type: 'content' },
        { id: 4, name: '今日头条', url: 'https://www.toutiao.com', status: '启用', apiKey: 'toutiao_api_key', createdAt: '2024-01-17', type: 'content' }
      ],
      aiPlatforms: [
        { id: 1, name: '豆包', url: 'https://www.doubao.com', status: '启用', apiKey: 'doubao_api_key', createdAt: '2024-01-10', type: 'ai' },
        { id: 2, name: 'Kimi', url: 'https://kimi.moonshot.cn', status: '启用', apiKey: 'kimi_api_key', createdAt: '2024-01-09', type: 'ai' },
        { id: 3, name: '文心一言', url: 'https://yiyan.baidu.com', status: '启用', apiKey: 'wenxin_api_key', createdAt: '2024-01-08', type: 'ai' },
        { id: 4, name: '元宝', url: 'https://yuanbao.baidu.com', status: '启用', apiKey: 'yuanbao_api_key', createdAt: '2024-01-07', type: 'ai' },
        { id: 5, name: 'DeepSeek', url: 'https://www.deepseek.com', status: '启用', apiKey: 'deepseek_api_key', createdAt: '2024-01-06', type: 'ai' }
      ],
      users: [
        { id: 1, username: 'admin', realName: '管理员', email: 'admin@example.com', role: '管理员', status: '启用', createdAt: '2024-01-01' },
        { id: 2, username: 'editor', realName: '运营者', email: 'editor@example.com', role: '运营者', status: '启用', createdAt: '2024-01-02' },
        { id: 3, username: 'viewer', realName: '查看者', email: 'viewer@example.com', role: '查看者', status: '禁用', createdAt: '2024-01-03' }
      ],
      roles: [
        { id: 1, name: '管理员', description: '拥有所有权限', createdAt: '2024-01-01' },
        { id: 2, name: '运营者', description: '拥有内容管理和数据分析权限', createdAt: '2024-01-01' },
        { id: 3, name: '查看者', description: '仅拥有查看权限', createdAt: '2024-01-01' }
      ],
      competitors: [
        { id: 1, brandId: 1, name: '特斯拉', description: '美国电动汽车品牌', productLines: 'Model 3, Model Y, Model S, Model X', marketShare: '15%', createdAt: '2024-01-01' },
        { id: 2, brandId: 1, name: '比亚迪', description: '中国新能源汽车品牌', productLines: '汉,唐,宋,元', marketShare: '20%', createdAt: '2024-01-01' },
        { id: 3, brandId: 1, name: '小鹏', description: '中国智能电动汽车品牌', productLines: 'P7, P5, G3', marketShare: '8%', createdAt: '2024-01-01' },
        { id: 4, brandId: 1, name: '蔚来', description: '中国高端电动汽车品牌', productLines: 'ES6, ES8, EC6', marketShare: '5%', createdAt: '2024-01-01' }
      ],
      brandColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '品牌名称', dataIndex: 'name', key: 'name' },
        { title: '描述', dataIndex: 'description', key: 'description' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      modelColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '品牌', dataIndex: 'brandId', key: 'brandId', customRender: (text) => {
          const brand = this.brands.find(b => b.id === text)
          return brand ? brand.name : '-'}
        },
        { title: '车型名称', dataIndex: 'name', key: 'name' },
        { title: '描述', dataIndex: 'description', key: 'description' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      keywordColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '一级分类', dataIndex: 'primaryCategory', key: 'primaryCategory' },
        { title: '二级分类', dataIndex: 'secondaryCategory', key: 'secondaryCategory' },
        { title: '核心词', dataIndex: 'keyword', key: 'keyword' },
        { title: '类型', dataIndex: 'type', key: 'type', scopedSlots: { customRender: 'type' } },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      platformColumns: [
        { title: '平台ID', dataIndex: 'id', key: 'id' },
        { title: '平台名称', dataIndex: 'name', key: 'name' },
        { title: '状态', dataIndex: 'status', key: 'status', scopedSlots: { customRender: 'status' } },
        { title: 'API Key', dataIndex: 'apiKey', key: 'apiKey' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      userColumns: [
        { title: '用户ID', dataIndex: 'id', key: 'id' },
        { title: '用户名', dataIndex: 'username', key: 'username' },
        { title: '真实姓名', dataIndex: 'realName', key: 'realName' },
        { title: '邮箱', dataIndex: 'email', key: 'email' },
        { title: '角色', dataIndex: 'role', key: 'role' },
        { title: '状态', dataIndex: 'status', key: 'status', scopedSlots: { customRender: 'status' } },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      roleColumns: [
        { title: '角色ID', dataIndex: 'id', key: 'id' },
        { title: '角色名称', dataIndex: 'name', key: 'name' },
        { title: '描述', dataIndex: 'description', key: 'description' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ],
      competitorColumns: [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: '品牌', dataIndex: 'brandId', key: 'brandId', customRender: (text) => {
          const brand = this.brands.find(b => b.id === text)
          return brand ? brand.name : '-'
        }},
        { title: '竞品名称', dataIndex: 'name', key: 'name' },
        { title: '描述', dataIndex: 'description', key: 'description' },
        { title: '产品线', dataIndex: 'productLines', key: 'productLines' },
        { title: '市场份额', dataIndex: 'marketShare', key: 'marketShare' },
        { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
        { title: '操作', key: 'action', scopedSlots: { customRender: 'action' } }
      ]
    }
  }
}
</script>

<style scoped>
.brand-keyword-management {
  padding: 0 24px;
}
</style>
