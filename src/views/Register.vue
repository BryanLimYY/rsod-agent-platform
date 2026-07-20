<template>
  <div class="register-page flex-center">
    <div class="register-card">
      <div class="card-header flex-center mb-6">
        <el-icon size="40" color="#409eff"><User /></el-icon>
        <h1 class="page-title">Create New Operator Account</h1>
      </div>
      <h2 class="sub-title text-center mb-6">
        Register for ADAS Perception Access
      </h2>
      <el-form
        ref="regFormRef"
        :model="regForm"
        label-width="110px"
        size="large"
      >
        <el-form-item label="Username">
          <el-input
            v-model="regForm.username"
            placeholder="Create unique operator name"
            prefix-icon="User"
          ></el-input>
        </el-form-item>
        <el-form-item label="Email Address">
          <el-input
            v-model="regForm.email"
            placeholder="Enter work email"
            prefix-icon="Message"
          ></el-input>
        </el-form-item>
        <el-form-item label="Password">
          <el-input
            v-model="regForm.password"
            type="password"
            placeholder="Create secure password"
            prefix-icon="Lock"
          ></el-input>
        </el-form-item>
        <el-form-item class="mt-6">
          <el-button
            type="primary"
            size="large"
            class="register-btn w-full"
            @click="handleRegister"
            >Register Account</el-button
          >
        </el-form-item>
      </el-form>
      <div class="text-center mt-4">
        <span class="text-secondary">Already have an account?</span>
        <el-link type="primary" @click="$router.push('/login')">Log In</el-link>
      </div>
    </div>
  </div>
</template>
<script setup>
import { registerApi } from "@/api/auth";
import { useUserStore } from "@/stores/user";
import { User } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = useUserStore();
const regFormRef = ref(null);
const regForm = ref({
  username: "",
  email: "",
  password: "",
});

async function handleRegister() {
  const form = regForm.value;
  if (!form.username || !form.email || !form.password) {
    ElMessage.warning("All fields are required for registration");
    return;
  }
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await registerApi(form);
    localStorage.setItem("rsod_token", res.access_token);
    userStore.token = res.access_token;
    userStore.user = res.user;
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // ElMessage.success("Account created, please log in");
    // =========================================================================================

    ElMessage.success("Account created, please log in");
    router.push("/login");
  } catch (err) {
    ElMessage.error("Registration failed, try different credentials");
  }
}
</script>
<style lang="scss" scoped>
.register-page {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f4ff 0%, #d0e7ff 100%);
}
.register-card {
  width: 520px;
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
.register-btn {
  background: linear-gradient(90deg, #409eff, #2688e6);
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
