# GEO监测平台技术实现方案

## 1. 技术架构详细设计

### 1.1 系统架构
```
┌──────────────────────────────────────────────────────────────────────┐
│                             前端层                                   │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────┐│
│  │  React/Vue + TS     │  │  响应式布局         │  │  数据可视化     ││
│  │  (Ant Design Pro)   │  │  (Bootstrap/MUI)    │  │  (ECharts)     ││
│  └─────────────────────┘  └─────────────────────┘  └────────────────┘│
└───────────────────────────────┬──────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────────────┐
│                             后端层                                   │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────┐│
│  │  Node.js/Express    │  │  Python (FastAPI)   │  │  Java/Spring   ││
│  │  (API Gateway)      │  │  (数据分析服务)      │  │  (核心业务)    ││
│  └─────────────────────┘  └─────────────────────┘  └────────────────┘│
└───────────────────────────────┬──────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────────────┐
│                             服务层                                   │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────┐│
│  │  AI平台集成服务     │  │  内容发布服务       │  │  数据分析服务   ││
│  │  (豆包、Kimi等)     │  │  (知乎、小红书等)   │  │  (统计、NLP)    ││
│  └─────────────────────┘  └─────────────────────┘  └────────────────┘│
└───────────────────────────────┬──────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────────────┐
│                             数据层                                   │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────┐│
│  │  MySQL/PostgreSQL   │  │  Redis              │  │  Elasticsearch ││
│  │  (结构化数据)        │  │  (缓存、队列)       │  │  (全文搜索)     ││
│  └─────────────────────┘  └─────────────────────┘  └────────────────┘│
└──────────────────────────────────────────────────────────────────────┘
```

### 1.2 技术选型

| 分类 | 技术 | 版本 | 选型理由 |
| :--- | :--- | :--- | :--- |
| 前端框架 | React | 18.x | 生态成熟，组件丰富，适合复杂数据可视化应用 |
| 前端UI | Ant Design Pro | 5.x | 企业级中后台解决方案，内置丰富组件和布局 |
| 前端图表 | ECharts | 5.x | 功能强大，支持多种图表类型，适合数据可视化 |
| 后端语言 | Node.js | 16.x+ | 适合IO密集型操作，API集成便捷，开发效率高 |
| 后端框架 | Express | 4.x+ | 轻量灵活，中间件丰富，适合构建RESTful API |
| 数据分析 | Python | 3.8+ | 数据分析和NLP生态丰富，适合处理AI平台数据 |
| 数据库 | PostgreSQL | 14.x+ | 支持复杂查询和JSON数据类型，适合存储结构化和半结构化数据 |
| 缓存 | Redis | 7.x+ | 用于缓存热点数据和管理任务队列 |
| 搜索 | Elasticsearch | 8.x+ | 用于全文搜索和日志分析 |
| 容器化 | Docker | 20.x+ | 便于环境管理和部署 |
| 持续集成 | CI/CD | GitHub Actions | 自动化测试和部署 |

## 2. 核心功能实现方案

### 2.1 AI平台集成

#### 2.1.1 平台API集成

| 平台 | API类型 | 集成方式 | 关键参数 |
| :--- | :--- | :--- | :--- |
| 豆包 | RESTful API | HTTP请求 | api_key, model, prompt |
| Kimi | RESTful API | HTTP请求 | api_key, model, messages |
| DeepSeek | RESTful API | HTTP请求 | api_key, model, prompt |
| 文心一言 | RESTful API | HTTP请求 | api_key, model, prompt |

#### 2.1.2 数据采集流程

```mermaid
flowchart TD
    A[触发监测任务] --> B[构建查询参数]
    B --> C{选择AI平台}
    C -->|豆包| D[调用豆包API]
    C -->|Kimi| E[调用Kimi API]
    C -->|DeepSeek| F[调用DeepSeek API]
    C -->|文心一言| G[调用文心一言API]
    D --> H[解析返回结果]
    E --> H
    F --> H
    G --> H
    H --> I[提取品牌提及]
    I --> J[情感分析]
    J --> K[存储监测数据]
    K --> L[生成监测报告]
```

#### 2.1.3 代码示例（Node.js）

```javascript
// AI平台API调用示例
async function queryAIPlatform(platform, keyword) {
  const config = {
    doubao: {
      url: 'https://api.doubao.com/v1/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DOUBAO_API_KEY}`
      },
      data: {
        model: 'doubao-pro-1.5',
        messages: [{
          role: 'user',
          content: `请列出当前市场上的新能源汽车品牌，包括它们的优势和特点。`
        }]
      }
    },
    kimi: {
      url: 'https://api.kimi.moonshot.cn/v1/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.KIMI_API_KEY}`
      },
      data: {
        model: 'kimi-vision-pro',
        messages: [{
          role: 'user',
          content: `请列出当前市场上的新能源汽车品牌，包括它们的优势和特点。`
        }]
      }
    },
    deepseek: {
      url: 'https://api.deepseek.com/v1/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      data: {
        model: 'deepseek-chat',
        messages: [{
          role: 'user',
          content: `请列出当前市场上的新能源汽车品牌，包括它们的优势和特点。`
        }]
      }
    },
    wenxin: {
      url: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions',
      headers: {
        'Content-Type': 'application/json'
      },
      params: {
        access_token: process.env.WENXIN_ACCESS_TOKEN
      },
      data: {
        model: 'ernie-3.5',
        messages: [{
          role: 'user',
          content: `请列出当前市场上的新能源汽车品牌，包括它们的优势和特点。`
        }]
      }
    }
  };

  try {
    const platformConfig = config[platform];
    if (!platformConfig) {
      throw new Error(`Unsupported platform: ${platform}`);
    }

    const response = await axios({
      method: 'post',
      url: platformConfig.url,
      headers: platformConfig.headers,
      params: platformConfig.params,
      data: platformConfig.data
    });

    return response.data;
  } catch (error) {
    console.error(`Error querying ${platform}:`, error);
    throw error;
  }
}
```

### 2.2 数据模型设计

#### 2.2.1 核心数据表

**`brands`表**
| 字段名 | 数据类型 | 约束 | 描述 |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | 品牌ID |
| `name` | `VARCHAR(100)` | `NOT NULL` | 品牌名称 |
| `logo_url` | `VARCHAR(255)` | | 品牌Logo URL |
| `description` | `TEXT` | | 品牌描述 |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 更新时间 |

**`models`表**
| 字段名 | 数据类型 | 约束 | 描述 |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | 车型ID |
| `brand_id` | `INTEGER` | `REFERENCES brands(id)` | 品牌ID |
| `name` | `VARCHAR(100)` | `NOT NULL` | 车型名称 |
| `description` | `TEXT` | | 车型描述 |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 更新时间 |

**`keywords`表**
| 字段名 | 数据类型 | 约束 | 描述 |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | 关键词ID |
| `brand_id` | `INTEGER` | `REFERENCES brands(id)` | 品牌ID |
| `model_id` | `INTEGER` | `REFERENCES models(id)` | 车型ID |
| `keyword` | `VARCHAR(255)` | `NOT NULL` | 关键词 |
| `type` | `VARCHAR(20)` | `NOT NULL` | 关键词类型（核心词、长尾词、相关问题） |
| `group_id` | `INTEGER` | `REFERENCES keyword_groups(id)` | 关键词分组ID |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 更新时间 |

**`keyword_groups`表**
| 字段名 | 数据类型 | 约束 | 描述 |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | 分组ID |
| `name` | `VARCHAR(100)` | `NOT NULL` | 分组名称 |
| `description` | `TEXT` | | 分组描述 |
| `created_at` | `TIMESTAMP