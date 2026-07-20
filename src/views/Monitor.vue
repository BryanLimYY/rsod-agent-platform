<template>
  <div class="main-card">
    <div class="header-row flex-between mb-6">
      <div class="title-block flex-center gap-3">
        <el-icon size="32" color="#409eff"><VideoPlay /></el-icon>
        <h1 class="page-heading">Real-Time Object Detection Monitor</h1>
      </div>
      <el-select
        v-model="activeSceneId"
        placeholder="Select Scene"
        size="large"
      />
    </div>
    <el-divider />
    <div class="upload-area mt-4">
      <el-upload action="" :http-request="handleUploadImage">
        <el-button type="primary">Upload Image For Detection</el-button>
      </el-upload>
    </div>
    <div class="canvas-box mt-4">
      <img
        v-if="annotatedImg"
        :src="`data:image/jpeg;base64,${annotatedImg}`"
        class="preview-img"
      />
    </div>
    <div class="alert-block mt-6" v-if="dangerList.length > 0">
      <el-alert
        v-for="item in dangerList"
        :key="item.taskId"
        type="error"
        closable
      >
        {{ item.class_name }} | Confidence:
        {{ (item.confidence * 100).toFixed(1) }}%
      </el-alert>
    </div>
  </div>
</template>
<script setup>
import { singleDetectApi } from "@/api/detection";
import { getSceneListApi } from "@/api/scene";
import { VideoPlay } from "@element-plus/icons-vue";
import { onMounted, ref } from "vue";

const sceneList = ref([]);
const activeSceneId = ref(null);
const annotatedImg = ref("");
const dangerList = ref([]);
const confThreshold = ref(0.25);

async function loadSceneList() {
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await getSceneListApi();
    sceneList.value = res;
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // sceneList.value = [
    //   { id: 1, display_name: "Traffic Scene" },
    //   { id: 2, display_name: "Night Scene" }
    // ]
    // =========================================================================================
  } catch (err) {}
}

async function handleUploadImage(formData) {
  formData.append("conf", confThreshold.value);
  if (activeSceneId.value) formData.append("scene_id", activeSceneId.value);
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await singleDetectApi(formData);
    annotatedImg.value = res.annotated_image_base64;
    dangerList.value = res.detections.filter(
      (item) => item.class_name === "pedestrian",
    );
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // annotatedImg.value = "";
    // dangerList.value = [
    //   { class_name: "pedestrian", confidence: 0.88, taskId: 1 }
    // ];
    // =========================================================================================
  } catch (err) {}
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
.preview-img {
  width: 100%;
  border: 1px solid #e4e7ed;
}
.mb-6 {
  margin-bottom: 24px;
}
.mt-4 {
  margin-top: 16px;
}
.mt-6 {
  margin-top: 24px;
}
.gap-3 {
  gap: 12px;
}
</style>
