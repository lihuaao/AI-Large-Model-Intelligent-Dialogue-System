import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: MainLayout,
      redirect: '/chat',
      children: [
        {
          path: 'chat',
          name: 'Chat',
          component: () => import('@/views/chat/ChatView.vue'),
        },
        {
          path: 'chat/:id',
          name: 'ChatDetail',
          component: () => import('@/views/chat/ChatView.vue'),
        },
        {
          path: 'knowledge',
          name: 'Knowledge',
          component: () => import('@/views/knowledge/KnowledgeList.vue'),
        },
        {
          path: 'knowledge/:id',
          name: 'KnowledgeDetail',
          component: () => import('@/views/knowledge/KnowledgeDetail.vue'),
        },
        {
          path: 'agent',
          name: 'Agent',
          component: () => import('@/views/agent/AgentList.vue'),
        },
        {
          path: 'agent/:id',
          name: 'AgentDetail',
          component: () => import('@/views/agent/AgentDetail.vue'),
        },
        {
          path: 'user/profile',
          name: 'UserProfile',
          component: () => import('@/views/user/UserProfile.vue'),
        },
        {
          path: 'user/favorites',
          name: 'UserFavorites',
          component: () => import('@/views/user/UserFavorites.vue'),
        },
        {
          path: 'user/settings',
          name: 'UserSettings',
          component: () => import('@/views/user/UserSettings.vue'),
        },
      ],
    },
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        {
          path: '',
          redirect: '/admin/users',
        },
        {
          path: 'users',
          name: 'AdminUsers',
          component: () => import('@/views/admin/UserManagement.vue'),
        },
        {
          path: 'models',
          name: 'AdminModels',
          component: () => import('@/views/admin/ModelGateway.vue'),
        },
        {
          path: 'logs',
          name: 'AdminLogs',
          component: () => import('@/views/admin/LogViewer.vue'),
        },
        {
          path: 'settings',
          name: 'AdminSettings',
          component: () => import('@/views/admin/SystemSettings.vue'),
        },
      ],
    },
  ],
})

export default router
