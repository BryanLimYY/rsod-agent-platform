<template>
  <div class="login-page flex-center">
    <div class="login-card">
      <div class="card-header flex-center mb-6">
        <el-icon size="40" color="#409eff"><Camera /></el-icon>
        <h1 class="page-title">ADAS Perception System</h1>
      </div>
      <h2 class="sub-title text-center mb-6">Operator Login Panel</h2>
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        label-width="110px"
        size="large"
      >
        <el-form-item label="Username">
          <el-input
            v-model="loginForm.username"
            placeholder="Enter operator username"
            prefix-icon="User"
          ></el-input>
        </el-form-item>
        <el-form-item label="Password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="Enter secure password"
            prefix-icon="Lock"
          ></el-input>
        </el-form-item>
        <el-form-item class="mt-6">
          <el-button
            type="primary"
            size="large"
            class="login-btn w-full"
            @click="handleLogin"
            >Sign In to System</el-button
          >
        </el-form-item>
      </el-form>
      <el-divider content-position="center">Offline Test Access</el-divider>
      <el-button
        type="success"
        size="large"
        class="mock-login-btn w-full mb-6"
        @click="mockLogin"
        >Quick Offline Login (No Backend)</el-button
      >
      <div class="text-center mt-4">
        <span class="text-secondary">No registered account yet?</span>
        <el-link type="primary" @click="$router.push('/register')"
          >Create New Operator Account</el-link
        >
      </div>
    </div>
  </div>
</template>
<script setup>
import { loginApi } from "@/api/auth";
import { useUserStore } from "@/stores/user";
import { Camera } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = useUserStore();
const loginFormRef = ref(null);
const loginForm = ref({
  username: "",
  password: "",
});

async function handleLogin() {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.warning("Please fill all required login fields");
    return;
  }
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await loginApi(loginForm.value);
    localStorage.setItem("rsod_token", res.access_token);
    userStore.token = res.access_token;
    userStore.user = res.user;
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // ElMessage.success("Offline test session activated, all pages unlocked");
    // userStore.token = "offline-test-token-roboflow-adas";
    // userStore.user = { username: "TestOfflineOperator" };
    // localStorage.setItem("rsod_token", userStore.token);
    // localStorage.setItem("rsod_user", JSON.stringify(userStore.user));
    // =========================================================================================

    ElMessage.success("Login successful, redirecting to detection monitor");
    router.push("/monitor");
  } catch (err) {
    ElMessage.error("Invalid username or password, check credentials");
  }
}

function mockLogin() {
  userStore.token = "offline-test-token-roboflow-adas";
  userStore.user = { username: "TestOfflineOperator" };
  localStorage.setItem("rsod_token", userStore.token);
  localStorage.setItem("rsod_user", JSON.stringify(userStore.user));
  router.push("/monitor");
  ElMessage.success("Offline test session activated, all pages unlocked");
}
</script>
<style lang="scss" scoped>
.login-page {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f4ff 0%, #d0e7ff 100%);
}
.login-card {
  width: 480px;
  background: #ffffff;
  padding: 40px 36px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(64, 158, 255, 0.15);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-title {
  font-size: 26px;
  font-weight: 700;
  color: #304156;
  margin: 0;
}
.sub-title {
  font-size: 18px;
  color: $text-secondary;
  font-weight: 500;
}
.login-btn {
  background: linear-gradient(90deg, #409eff, #2688e6);
  border: none;
}
.mock-login-btn {
  background: linear-gradient(90deg, #67c23a, #52a82c);
  border: none;
}
.w-full {
  width: 100%;
}
.mb-6 {
  margin-bottom: 24px;
}
.mt-6 {
  margin-top: 24px;
}
.mt-4 {
  margin-top: 16px;
}
.text-center {
  text-align: center;
}
.text-secondary {
  color: $text-secondary;
  margin-right: 8px;
}
</style>
