<template>
  <aside class="sidebar">
    <el-menu
      router
      :default-active="$route.path.split('/')[1]"
      background-color="#304156"
      text-color="#bfcbd9"
    >
      <el-menu-item
        v-for="item in menuList"
        :key="item.path"
        :index="item.path"
      >
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.title }}</span>
      </el-menu-item>
    </el-menu>
  </aside>
</template>
<script setup>
import {
  Camera,
  ChatDotRound,
  Clock,
  DataAnalysis,
  Document,
  Setting,
  VideoPlay,
} from "@element-plus/icons-vue";
import { useRoute } from "vue-router";
const route = useRoute();
const menuList = [
  { path: "monitor", title: "Detection Monitor", icon: Camera },
  { path: "chat", title: "Detection Chat", icon: ChatDotRound },
  { path: "camera", title: "Camera Detection", icon: VideoPlay },
  { path: "training", title: "YOLO Training Monitor", icon: DataAnalysis },
  { path: "config", title: "Model Settings", icon: Setting },
  { path: "logs", title: "History Logs", icon: Document },
  { path: "stats", title: "Dataset Statistics", icon: DataAnalysis },
  { path: "dashboard", title: "Data Dashboard", icon: DataAnalysis },
  { path: "history", title: "Detection History", icon: Clock },
  { path: "settings", title: "System Settings", icon: Setting },
];
</script>
<style lang="scss" scoped>
.sidebar {
  width: $sidebar-width;
  height: 100%;
  background: $sidebar-bg;
}
.el-menu-item {
  height: 50px;
}
</style>
