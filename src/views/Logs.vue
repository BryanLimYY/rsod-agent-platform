<template>
  <div class="main-card">
    <div class="header-row flex-between mb-6">
      <div class="title-block flex-center gap-3">
        <el-icon size="32" color="#409eff"><Document /></el-icon>
        <h1 class="page-heading">Historical Object Detection Log Records</h1>
      </div>
      <el-button type="success" size="large" @click="exportLogFile">
        <el-icon><Download /></el-icon>
        Export Full Logs as Excel File
      </el-button>
    </div>
    <el-divider />
    <el-table :data="logList" border stripe v-loading="loading" class="mt-4">
      <el-table-column
        prop="timestamp"
        label="Detection Timestamp"
        width="220"
        align="center"
      />
      <el-table-column
        prop="scene_name"
        label="Scene Name"
        width="200"
        align="center"
      />
      <el-table-column
        prop="class_name"
        label="Detected Object Class"
        width="200"
        align="center"
      />
      <el-table-column
        prop="confidence"
        label="Confidence Score"
        width="180"
        align="center"
      >
        <template #default="scope">
          <el-tag :type="scope.row.confidence >= 0.7 ? 'success' : 'warning'">
            {{ (scope.row.confidence * 100).toFixed(1) }}%
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="isDanger"
        label="Hazard Risk Flag"
        width="160"
        align="center"
      >
        <template #default="scope">
          <el-tag :type="scope.row.isDanger ? 'error' : 'info'" size="large">
            {{ scope.row.isDanger ? "HIGH RISK" : "Normal Object" }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="page"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next"
      :total="totalRecords"
      @change="loadLogs"
      class="mt-6"
    />
  </div>
</template>
<script setup>
import { exportLogsApi, getDetectionHistoryApi } from "@/api/detection";
import { Document, Download } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { onMounted, ref } from "vue";

const loading = ref(false);
const logList = ref([]);
const page = ref(1);
const pageSize = ref(10);
const totalRecords = ref(0);

async function loadLogs() {
  loading.value = true;
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await getDetectionHistoryApi({
      page: page.value,
      page_size: pageSize.value,
    });
    logList.value = res.items;
    totalRecords.value = res.total;
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // logList.value = [
    //   { timestamp: "2026-07-10 15:30:12", scene_name: "Front Windshield Camera", className: "car", confidence: 0.91, isDanger: false },
    //   { timestamp: "2026-07-10 15:30:14", scene_name: "Front Windshield Camera", className: "pedestrian", confidence: 0.86, isDanger: true }
    // ]
    // totalRecords.value = 2
    // =========================================================================================
  } catch (err) {
    ElMessage.error("Failed to load detection history logs");
  } finally {
    loading.value = false;
  }
}

async function exportLogFile() {
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const blob = await exportLogsApi({});
    const url = URL.createObjectURL(blob);
    // =========================================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // ElMessage.success('Offline mode: mock log export file downloaded')
    // const mockBlob = new Blob([JSON.stringify(logList.value)], {
    //   type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    // })
    // const url = URL.createObjectURL(mockBlob)
    // ====================================================================

    const a = document.createElement("a");
    a.href = url;
    a.download = `adas-detection-logs-${new Date().toISOString().slice(0, 10)}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    ElMessage.success("Export file downloaded successfully");
  } catch (err) {
    ElMessage.error("Export failed");
  }
}

onMounted(() => loadLogs());
</script>
<style lang="scss" scoped>
.main-card {
  background: #ffffff;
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
