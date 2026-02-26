import Vue from 'vue'
import Router from 'vue-router'
import HomePage from '../views/HomePage.vue'
import ContentPublishing from '../views/ContentPublishing.vue'
import AIGCCreation from '../views/AIGCCreation.vue'
import ContentList from '../views/ContentList.vue'
import PublishingHistory from '../views/PublishingHistory.vue'
import BrandKeywordManagement from '../views/BrandKeywordManagement.vue'
import DataAnalysis from '../views/DataAnalysis.vue'
import MonitoringPage from '../views/MonitoringPage.vue'
import TaskDetailPage from '../views/TaskDetailPage.vue'
import TestPage from '../views/TestPage.vue'

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage
    },
    {
      path: '/brand-keyword-management',
      name: 'brand-keyword-management',
      component: BrandKeywordManagement
    },
    {
      path: '/monitoring',
      name: 'monitoring',
      component: MonitoringPage
    },
    {
      path: '/content-publishing',
      name: 'content-publishing',
      component: ContentPublishing
    },
    {
      path: '/aigc-creation',
      name: 'aigc-creation',
      component: AIGCCreation
    },
    {
      path: '/content-list',
      name: 'content-list',
      component: ContentList
    },
    {
      path: '/publishing-history',
      name: 'publishing-history',
      component: PublishingHistory
    },
    {
      path: '/data-analysis',
      name: 'data-analysis',
      component: DataAnalysis
    },
    {
      path: '/settings/brand-model',
      name: 'settings-brand-model',
      component: BrandKeywordManagement
    },
    {
      path: '/settings/competitor',
      name: 'settings-competitor',
      component: BrandKeywordManagement
    },
    {
      path: '/settings/keyword',
      name: 'settings-keyword',
      component: BrandKeywordManagement
    },
    {
      path: '/settings/platform',
      name: 'settings-platform',
      component: BrandKeywordManagement
    },
    {
      path: '/settings/user',
      name: 'settings-user',
      component: BrandKeywordManagement
    },
    {
      path: '/settings/role',
      name: 'settings-role',
      component: BrandKeywordManagement
    },
    {
      path: '/task-detail/:id',
      name: 'task-detail',
      component: TaskDetailPage
    },
    {
      path: '/test',
      name: 'test',
      component: TestPage
    }
  ]
})
