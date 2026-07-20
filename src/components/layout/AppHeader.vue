<template>
  <header class="app-header flex-between">
    <div class="header-left">
      <h2>ADAS Perception | Roboflow Dataset Detector</h2>
    </div>
    <div class="header-right">
      <el-dropdown trigger="click" @command="handleCommand">
        <span class="user-box">
          <el-icon><User /></el-icon>
          {{ userStore.username }}
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="logout">Log Out</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>
<script setup>
import { useUserStore } from "@/stores/user";
import { User } from "@element-plus/icons-vue";
import { ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = useUserStore();

/** Handle dropdown menu action commands */
function handleCommand(cmd) {
  if (cmd === "logout") {
    ElMessageBox.confirm("Are you sure you want to log out?").then(() => {
      userStore.logout();
      router.push("/login");
    });
  }
}
</script>
<style lang="scss" scoped>
.app-header {
  height: $header-height;
  padding: 0 $spacing-lg;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}
.user-box {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
</style>
