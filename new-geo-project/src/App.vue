<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider
      collapsible
      :collapsed="collapsed"
      @collapse="onCollapse"
      theme="dark"
    >
      <div class="logo">
        {{ collapsed ? 'GEO' : '映盛GEO监测平台' }}
      </div>
      <a-menu
        theme="dark"
        mode="inline"
        :selectedKeys="[currentKey]"
        @click="handleMenuClick"
        style="marginTop: 16px"
      >
        <a-menu-item key="home">
          <a-icon type="dashboard" />
          <span>工作台</span>
        </a-menu-item>
        <a-menu-item key="brand-keyword-management">
          <a-icon type="key" />
          <span>关键词管理</span>
        </a-menu-item>
        <a-menu-item key="monitoring">
          <a-icon type="search" />
          <span>监测任务</span>
        </a-menu-item>
        <a-sub-menu key="content-publishing">
          <span slot="title">
            <a-icon type="file-text" />
            <span>内容管理</span>
          </span>
          <a-menu-item key="aigc-creation">
            <a-icon type="robot" />
            <span>AIGC创作</span>
          </a-menu-item>
          <a-menu-item key="content-list">
            <a-icon type="file-text" />
            <span>内容列表</span>
          </a-menu-item>
          <a-menu-item key="publishing-history">
            <a-icon type="history" />
            <span>发布记录</span>
          </a-menu-item>
        </a-sub-menu>
        <a-menu-item key="data-analysis">
          <a-icon type="bar-chart" />
          <span>数据分析</span>
        </a-menu-item>
        <a-sub-menu key="settings">
          <span slot="title">
            <a-icon type="setting" />
            <span>系统设置</span>
          </span>
          <a-menu-item key="settings-brand-model">
            <a-icon type="appstore" />
            <span>品牌管理</span>
          </a-menu-item>
          <a-menu-item key="settings-competitor">
            <a-icon type="line-chart" />
            <span>竞品管理</span>
          </a-menu-item>
          <a-menu-item key="settings-platform">
            <a-icon type="cloud" />
            <span>平台管理</span>
          </a-menu-item>
          <a-menu-item key="settings-user">
            <a-icon type="user" />
            <span>用户管理</span>
          </a-menu-item>
          <a-menu-item key="settings-role">
            <a-icon type="team" />
            <span>角色管理</span>
          </a-menu-item>
        </a-sub-menu>
      </a-menu>
    </a-layout-sider>
    <a-layout class="site-layout">
      <a-layout-header class="header-background">
        <div class="header-left">
          <a-button
            class="header-collapse-btn"
            type="text"
            @click="toggleCollapse"
          >
            <a-icon :type="collapsed ? 'menu-unfold' : 'menu-fold'" />
          </a-button>
          <h1 class="header-title">
            {{ pageTitles[currentKey] }}
          </h1>
        </div>
        <div class="header-right">
          <div class="header-notification">
            <a-badge :count="5">
              <a-icon type="bell" @click="handleNotificationClick" />
            </a-badge>
          </div>
          <a-dropdown>
            <div class="header-user">
              <a-avatar icon="user" />
              <span class="user-name">管理员</span>
              <a-icon type="down" style="margin-left: 4px;" />
            </div>
            <a-menu slot="overlay">
              <a-menu-item key="logout">
                <a-icon type="logout" />
                <span>退出登录</span>
              </a-menu-item>
            </a-menu>
          </a-dropdown>
        </div>
      </a-layout-header>
      <a-drawer
        title="通知中心"
        placement="right"
        :width="360"
        :visible="notificationVisible"
        @close="closeNotification"
      >
        <div class="notification-list">
          <div class="notification-item">
            <div class="notification-time">2026-02-03 19:00</div>
            <div class="notification-content">新的监测任务已完成</div>
          </div>
          <div class="notification-item">
            <div class="notification-time">2026-02-03 18:30</div>
            <div class="notification-content">AI创作内容已发布成功</div>
          </div>
          <div class="notification-item">
            <div class="notification-time">2026-02-03 18:00</div>
            <div class="notification-content">系统设置已更新</div>
          </div>
        </div>
      </a-drawer>
      <a-layout-content class="content-background">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script>
export default {
  data() {
    return {
      collapsed: false,
      currentKey: 'home',
      notificationVisible: false,
      pageTitles: {
        home: '工作台',
        'brand-keyword-management': '关键词管理',
        monitoring: '监测任务',
        'content-publishing': '内容管理',
        'aigc-creation': 'AIGC创作',
        'content-list': '内容列表',
        'publishing-history': '发布记录',
        'data-analysis': '数据分析',
        settings: '系统设置',
        'settings-brand-model': '品牌管理',
        'settings-competitor': '竞品管理',
        'settings-platform': '平台管理',
        'settings-user': '用户管理',
        'settings-role': '角色管理'
      }
    }
  },
  methods: {
    handleMenuClick(e) {
      this.currentKey = e.key
      // 处理路由跳转
      if (e.key === 'home') {
        this.$router.push('/')
      } else if (e.key === 'brand-keyword-management') {
        this.$router.push('/brand-keyword-management')
      } else if (e.key === 'monitoring') {
        this.$router.push('/monitoring')
      } else if (e.key === 'data-analysis') {
        this.$router.push('/data-analysis')
      } else if (e.key === 'aigc-creation') {
        this.$router.push('/aigc-creation')
      } else if (e.key === 'content-list') {
        this.$router.push('/content-list')
      } else if (e.key === 'publishing-history') {
        this.$router.push('/publishing-history')
      } else if (e.key === 'settings-brand-model') {
        this.$router.push('/settings/brand-model')
      } else if (e.key === 'settings-competitor') {
        this.$router.push('/settings/competitor')
      } else if (e.key === 'settings-platform') {
        this.$router.push('/settings/platform')
      } else if (e.key === 'settings-user') {
        this.$router.push('/settings/user')
      } else if (e.key === 'settings-role') {
        this.$router.push('/settings/role')
      }
    },
    toggleCollapse() {
      this.collapsed = !this.collapsed
    },
    onCollapse(collapsed) {
      this.collapsed = collapsed
    },
    handleNotificationClick() {
      this.notificationVisible = true
    },
    closeNotification() {
      this.notificationVisible = false
    }
  }
}
</script>

<style>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  padding: 0 16px;
}

.site-layout {
  background: #fff;
}

.header-background {
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  height: 60px;
  background: #1890ff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-collapse-btn {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
  font-family: 'Microsoft YaHei', sans-serif;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-notification {
  position: relative;
}

.header-notification .anticon {
  font-size: 18px;
  cursor: pointer;
  color: #ffffff;
}

.header-notification .ant-badge-count {
  background-color: #ff4d4f;
  font-weight: 600;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  font-size: 12px;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  color: #ffffff;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  white-space: nowrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-background {
    padding: 0 16px;
  }
  
  .header-left {
    gap: 12px;
  }
  
  .header-collapse-btn {
    width: 32px;
    height: 32px;
  }
  
  .brand-logo {
    width: 32px;
    height: 32px;
  }
  
  .logo-text {
    font-size: 14px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-right {
    gap: 12px;
  }
  
  .header-notification .anticon {
    font-size: 16px;
  }
  
  .header-user {
    gap: 8px;
    padding: 4px 8px;
  }
  
  .user-name {
    display: none;
  }
}

.content-background {
  padding: 24px;
  margin: 0;
  min-height: 280px;
  background-color: #f5f5f5;
}

/* 通知抽屉样式 */
.notification-list {
  padding: 0;
  margin: 0;
}

.notification-item {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

.notification-item:hover {
  background-color: #f5f5f5;
}

.notification-time {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.notification-content {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
}
</style>
