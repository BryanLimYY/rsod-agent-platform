import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
    meta: { title: "Login Page", auth: false },
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("@/views/Register.vue"),
    meta: { title: "Register Account", auth: false },
  },
  {
    path: "/",
    redirect: "/chat",
    component: () => import("@/components/layout/MainLayout.vue"),
    meta: { auth: true },
    children: [
      {
        path: "chat",
        name: "Chat",
        component: () => import("@/views/ChatPage.vue"),
        meta: { title: "Detection Assistant Chat", icon: "ChatDotRound" },
      },
      {
        path: "camera",
        name: "CameraDetection",
        component: () => import("@/views/DetectionPage.vue"),
        meta: { title: "Camera Live Detection", icon: "VideoPlay" },
      },
      {
        path: "monitor",
        name: "Monitor",
        component: () => import("@/views/Monitor.vue"),
        meta: { title: "Detection Monitor", icon: "Camera" },
      },
      {
        path: "training",
        name: "TrainingMonitor",
        component: () => import("@/views/TrainingPage.vue"),
        meta: { title: "YOLO Training Monitor", icon: "DataAnalysis" },
      },
      {
        path: "config",
        name: "Config",
        component: () => import("@/views/Config.vue"),
        meta: { title: "Model Settings", icon: "Setting" },
      },
      {
        path: "logs",
        name: "Logs",
        component: () => import("@/views/Logs.vue"),
        meta: { title: "Detection History Logs", icon: "Document" },
      },
      {
        path: "stats",
        name: "Stats",
        component: () => import("@/views/Stats.vue"),
        meta: { title: "Roboflow Dataset Statistics", icon: "DataAnalysis" },
      },
      {
        path: "dashboard",
        name: "Dashboard",
        component: () => import("@/views/DashboardPage.vue"),
        meta: { title: "Data Dashboard", icon: "DataAnalysis" },
      },
      {
        path: "history",
        name: "History",
        component: () => import("@/views/HistoryPage.vue"),
        meta: { title: "Detection History", icon: "Clock" },
      },
      {
        path: "settings",
        name: "Settings",
        component: () => import("@/views/SettingsPage.vue"),
        meta: { title: "System Settings", icon: "Setting" },
      },
      {
        path: "/dashboard",
        name: "Dashboard",
        component: () => import("@/views/DashboardPage.vue"),
        meta: { title: "Дашборд статистики", icon: "DataAnalysis", auth: true },
      },
      {
        path: "/history",
        name: "History",
        component: () => import("@/views/HistoryPage.vue"),
        meta: { title: "История детекции", icon: "Clock", auth: true },
      },
      {
        path: "/settings",
        name: "Settings",
        component: () => import("@/views/SettingsPage.vue"),
        meta: { title: "Системные настройки", icon: "Setting", auth: true },
      },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: "/login" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title} | ADAS Perception System`;
  const token = localStorage.getItem("rsod_token");
  const requireAuth = to.matched.some((route) => route.meta.auth !== false);

  if (requireAuth && !token) {
    next({ path: "/login", query: { redirect: to.fullPath } });
  } else if ((to.path === "/login" || to.path === "/register") && token) {
    next("/chat");
  } else {
    next();
  }
});

export default router;
