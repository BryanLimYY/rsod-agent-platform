<template>
  <div class="main-card">
    <div class="header-row flex-between mb-6">
      <div class="title-block flex-center gap-3">
        <el-icon size="32" color="#409eff"><Setting /></el-icon>
        <h1 class="page-heading">ADAS Model & Scene Configuration Panel</h1>
      </div>
      <el-select
        v-model="activeSceneId"
        placeholder="Filter Scene"
        size="large"
        disabled
      />
    </div>
    <el-divider />
    <div class="config-block mb-6">
      <h2 class="block-title flex-center gap-2">
        <el-icon><Filter /></el-icon>
        Object Detection Confidence Threshold Filter
      </h2>
      <el-slider
        v-model.number="confThreshold"
        min="0.1"
        max="0.95"
        step="0.05"
        show-stops
        show-tooltip
        class="mt-4"
      ></el-slider>
      <div class="threshold-value flex-center mt-4">
        <el-statistic
          title="Active Confidence Cutoff"
          :value="(confThreshold * 100).toFixed(0)"
          suffix="%"
        ></el-statistic>
      </div>
    </div>
    <div class="config-block mb-6">
      <h2 class="block-title flex-center gap-2">
        <el-icon><VideoPlay /></el-icon>
        All Detection Scene List
      </h2>
      <el-table :data="sceneList" border stripe class="mt-4">
        <el-table-column
          prop="id"
          label="Scene ID"
          width="120"
          align="center"
        />
        <el-table-column
          prop="display_name"
          label="Scene Display Name"
          width="220"
          align="center"
        />
        <el-table-column
          prop="category"
          label="Scene Category"
          width="160"
          align="center"
        />
        <el-table-column
          prop="is_active"
          label="Scene Status"
          width="140"
          align="center"
        >
          <template #default="scope">
            <el-tag
              :type="scope.row.is_active ? 'success' : 'danger'"
              size="large"
            >
              {{ scope.row.is_active ? "Active" : "Disabled" }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script setup>
import { getSceneListApi } from "@/api/scene";
import { Filter, Setting, VideoPlay } from "@element-plus/icons-vue";
import { onMounted, ref } from "vue";

const sceneList = ref([]);
const activeSceneId = ref(null);
const confThreshold = ref(0.25);

async function loadSceneList() {
  loading.value = true;
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await getSceneListApi();
    sceneList.value = res;
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // sceneList.value = [
    //   { id: 1, name: "traffic", display_name: "Traffic Road Scene", category: "traffic", is_active: true },
    //   { id: 2, name: "night_scene", display_name: "Night Driving Scene", category: "traffic", is_active: false }
    // ];
    // =========================================================================================
  } catch (err) {
  } finally {
    loading.value = false;
  }
}

onMounted(() => loadSceneList());
</script>
<style lang="scss" scoped>
.main-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  padding: 32px;
}
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.title-block {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-heading {
  font-size: 22px;
  font-weight: 600;
  color: #304156;
  margin: 0;
}
.config-block {
  padding: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background: #fafbfc;
}
.block-title {
  font-size: 18px;
  font-weight: 600;
  gap: 8px;
  display: flex;
  align-items: center;
}
.mb-6 {
  margin-bottom: 24px;
}
.mt-4 {
  margin-top: 16px;
}
.gap-3 {
  gap: 12px;
}
.gap-2 {
  gap: 8px;
}
</style>
