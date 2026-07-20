<template>
  <div class="settings-page">
    <h2>System Settings</h2>
    <el-row :gutter="24">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>Personal Profile</span>
          </template>
          <el-form :model="profileForm" label-width="80px">
            <el-form-item label="Username">
              <el-input :model-value="profileForm.username" disabled />
            </el-form-item>
            <el-form-item label="Email">
              <el-input
                v-model="profileForm.email"
                placeholder="Input your email"
              />
            </el-form-item>
            <el-form-item label="Phone">
              <el-input
                v-model="profileForm.phone"
                placeholder="Input your phone number"
              />
            </el-form-item>
            <el-form-item label="Register Date">
              <el-input
                :model-value="formatDate(profileForm.created_at)"
                disabled
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="saveProfile"
                :loading="profileLoading"
                >Save Changes</el-button
              >
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>Change Password</span>
          </template>
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="100px"
          >
            <el-form-item label="Current Password" prop="old_password">
              <el-input
                v-model="passwordForm.old_password"
                type="password"
                show-password
                placeholder="Input current password"
              />
            </el-form-item>
            <el-form-item label="New Password" prop="new_password">
              <el-input
                v-model="passwordForm.new_password"
                type="password"
                show-password
                placeholder="New password (min 6 digits)"
              />
            </el-form-item>
            <el-form-item label="Confirm New Password" prop="confirm_password">
              <el-input
                v-model="passwordForm.confirm_password"
                type="password"
                show-password
                placeholder="Re-enter new password"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="submitPasswordChange"
                :loading="passwordLoading"
                >Update Password</el-button
              >
              <el-button @click="resetPasswordForm">Reset</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
    <el-card shadow="hover" style="margin-top: 24px">
      <template #header>
        <span>System Info</span>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="System Name"
          >RSOD Agent Platform</el-descriptions-item
        >
        <el-descriptions-item label="Version">v0.1.0</el-descriptions-item>
        <el-descriptions-item label="Model">YOLO11n</el-descriptions-item>
        <el-descriptions-item label="Frontend Stack"
          >Vue3 + Element Plus</el-descriptions-item
        >
        <el-descriptions-item label="Backend Stack"
          >FastAPI + SQLAlchemy</el-descriptions-item
        >
        <el-descriptions-item label="Database"
          >PostgreSQL + Redis + MinIO</el-descriptions-item
        >
      </el-descriptions>
    </el-card>
  </div>
</template>
<script setup>
import { useUserStore } from "@/stores";
import request from "@/utils/request";
import { ElMessage } from "element-plus";
import { onMounted, reactive, ref } from "vue";
const userStore = useUserStore();
const profileForm = reactive({
  username: "",
  email: "",
  phone: "",
  created_at: null,
});
const profileLoading = ref(false);
const passwordFormRef = ref(null);
const passwordForm = reactive({
  old_password: "",
  new_password: "",
  confirm_password: "",
});
const passwordLoading = ref(false);
const passwordRules = {
  old_password: [
    {
      required: true,
      message: "Please input current password",
      trigger: "blur",
    },
  ],
  new_password: [
    { required: true, message: "Please input new password", trigger: "blur" },
    { min: 6, message: "Password min length 6", trigger: "blur" },
  ],
  confirm_password: [
    { required: true, message: "Please confirm new password", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.new_password)
          callback(new Error("Password mismatch"));
        else callback();
      },
      trigger: "blur",
    },
  ],
};
function formatDate(dateStr) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleString();
}
async function loadUserInfo() {
  try {
    const res = await request.get("/auth/me");
    profileForm.username = res.username;
    profileForm.email = res.email;
    profileForm.phone = res.phone || "";
    profileForm.created_at = res.created_at;
  } catch (err) {
    console.error(err);
  }
}
async function saveProfile() {
  profileLoading.value = true;
  try {
    await request.put("/user/profile", null, {
      params: { email: profileForm.email, phone: profileForm.phone },
    });
    ElMessage.success("Profile updated successfully");
  } catch (err) {
    console.error(err);
  } finally {
    profileLoading.value = false;
  }
}
async function submitPasswordChange() {
  const valid = await passwordFormRef.value.validate().catch(() => false);
  if (!valid) return;
  passwordLoading.value = true;
  try {
    await request.put("/user/password", null, {
      params: {
        old_password: passwordForm.old_password,
        new_password: passwordForm.new_password,
      },
    });
    ElMessage.success("Password changed, please re-login");
    resetPasswordForm();
  } catch (err) {
    console.error(err);
  } finally {
    passwordLoading.value = false;
  }
}
function resetPasswordForm() {
  passwordForm.old_password = "";
  passwordForm.new_password = "";
  passwordForm.confirm_password = "";
  passwordFormRef.value?.resetFields();
}
onMounted(() => {
  loadUserInfo();
});
</script>
<style lang="scss" scoped>
.settings-page {
  h2 {
    margin: 0 0 20px;
  }
}
</style>
