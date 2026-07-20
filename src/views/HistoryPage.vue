<template>
  <div class="history-page">
    <div class="page-header">
      <h2>Detection History</h2>
      <div class="header-stats">
        <el-tag type="info">Total {{ summary.total_tasks }}</el-tag>
        <el-tag type="success">Today {{ summary.today_tasks }}</el-tag>
        <el-tag type="warning"
          >Processing {{ summary.status_counts?.processing || 0 }}</el-tag
        >
      </div>
    </div>
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filters" @submit.prevent="loadTaskList">
        <el-form-item label="Type">
          <el-select
            v-model="filters.task_type"
            placeholder="All"
            clearable
            style="width: 120px"
          >
            <el-option label="Single Image" value="single" />
            <el-option label="Batch" value="batch" />
            <el-option label="ZIP Archive" value="zip" />
            <el-option label="Video" value="video" />
            <el-option label="Camera" value="camera" />
          </el-select>
        </el-form-item>
        <el-form-item label="Status">
          <el-select
            v-model="filters.status"
            placeholder="All"
            clearable
            style="width: 120px"
          >
            <el-option label="Completed" value="completed" />
            <el-option label="Processing" value="processing" />
            <el-option label="Failed" value="failed" />
            <el-option label="Pending" value="pending" />
          </el-select>
        </el-form-item>
        <el-form-item label="Scene">
          <el-select
            v-model="filters.scene_id"
            placeholder="All"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="scene in scenes"
              :key="scene.id"
              :label="scene.display_name"
              :value="scene.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Date">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="To"
            start-placeholder="Start Date"
            end-placeholder="End Date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadTaskList">Search</el-button>
          <el-button @click="resetFilters">Reset</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card shadow="never" class="table-card">
      <el-table :data="taskList" v-loading="loading" stripe width="100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="task_type" label="Type" width="100">
          <template #default="{ row }">
            <el-tag :type="typeTagMap[row.task_type] || 'info'" size="small">{{
              typeNameMap[row.task_type] || row.task_type
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="Status" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagMap[row.status]" size="small">{{
              statusNameMap[row.status] || row.status
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scene_name" label="Scene" width="130" />
        <el-table-column
          prop="total_objects"
          label="Objects"
          width="80"
          align="center"
        />
        <el-table-column
          prop="total_inference_time"
          label="Inference Time"
          width="100"
          align="center"
        >
          <template #default="{ row }">{{
            row.total_inference_time ? `${row.total_inference_time}ms` : "-"
          }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="Created At" width="170">
          <template #default="{ row }">{{
            formatDate(row.created_at)
          }}</template>
        </el-table-column>
        <el-table-column label="Actions" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetailDrawer(row.id)"
              >Detail</el-button
            >
            <el-button link type="danger" @click="deleteConfirm(row.id)"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.page_size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="loadTaskList"
          @size-change="loadTaskList"
        />
      </div>
    </el-card>
    <el-drawer v-model="drawerVisible" title="Task Detail" size="500px">
      <template v-if="detailLoading">
        <div style="text-align: center; padding: 40px">
          <el-icon class="is-loading" :size="32"><Loading /></el-icon>
        </div>
      </template>
      <template v-else-if="taskDetail">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="Task ID">{{
            taskDetail.task.id
          }}</el-descriptions-item>
          <el-descriptions-item label="Type"
            ><el-tag size="small">{{
              typeNameMap[taskDetail.task.task_type]
            }}</el-tag></el-descriptions-item
          >
          <el-descriptions-item label="Status"
            ><el-tag
              :type="statusTagMap[taskDetail.task.status]"
              size="small"
              >{{ statusNameMap[taskDetail.task.status] }}</el-tag
            ></el-descriptions-item
          >
          <el-descriptions-item label="Scene">{{
            taskDetail.task.scene_name || "-"
          }}</el-descriptions-item>
          <el-descriptions-item label="Image Count">{{
            taskDetail.task.total_images
          }}</el-descriptions-item>
          <el-descriptions-item label="Object Count">{{
            taskDetail.task.total_objects
          }}</el-descriptions-item>
          <el-descriptions-item label="Inference Time"
            >{{ taskDetail.task.total_inference_time }}ms</el-descriptions-item
          >
          <el-descriptions-item label="Confidence Threshold">{{
            taskDetail.task.conf_threshold
          }}</el-descriptions-item>
          <el-descriptions-item label="Created At" :span="2">{{
            formatDate(taskDetail.task.created_at)
          }}</el-descriptions-item>
          <el-descriptions-item label="Completed At" :span="2">{{
            formatDate(taskDetail.task.completed_at)
          }}</el-descriptions-item>
          <el-descriptions-item
            v-if="taskDetail.task.error_message"
            label="Error Message"
            :span="2"
            ><span style="color: #f56c6c">{{
              taskDetail.task.error_message
            }}</span></el-descriptions-item
          >
        </el-descriptions>
        <div
          v-if="Object.keys(taskDetail.class_counts).length"
          class="detail-section"
        >
          <h4>Class Distribution</h4>
          <div class="class-tags">
            <el-tag
              v-for="(count, name) in taskDetail.class_counts"
              :key="name"
              size="default"
              >{{ name }} × {{ count }}</el-tag
            >
          </div>
        </div>
        <div v-if="taskDetail.results.length" class="detail-section">
          <h4>Detection Results ({{ taskDetail.results.length }})</h4>
          <el-table
            :data="taskDetail.results"
            size="small"
            max-height="300"
            stripe
          >
            <el-table-column prop="class_name" label="Class" width="100" />
            <el-table-column label="Confidence" width="80">
              <template #default="{ row }"
                >{{ (row.confidence * 100).toFixed(1) }}%</template
              >
            </el-table-column>
            <el-table-column label="Bounding Box">
              <template #default="{ row }"
                ><span style="font-family: monospace; font-size: 11px"
                  >[{{ row.bbox.map((v) => Math.round(v)).join(", ") }}]</span
                ></template
              >
            </el-table-column>
          </el-table>
        </div>
      </template>
    </el-drawer>
  </div>
</template>
<script setup>
import {
  deleteTask,
  getHistorySummary,
  getScenes,
  getTaskDetail,
  getTaskList,
} from "@/api/history";
import { Loading } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { onMounted, reactive, ref } from "vue";
const typeNameMap = {
  single: "Single Image",
  batch: "Batch",
  zip: "ZIP Archive",
  video: "Video",
  camera: "Camera",
};
const typeTagMap = {
  single: "primary",
  batch: "success",
  zip: "warning",
  video: "danger",
  camera: "info",
};
const statusNameMap = {
  completed: "Completed",
  processing: "Processing",
  failed: "Failed",
  pending: "Pending",
};
const statusTagMap = {
  completed: "success",
  processing: "warning",
  failed: "danger",
  pending: "info",
};
const loading = ref(false);
const taskList = ref([]);
const scenes = ref([]);
const summary = ref({ total_tasks: 0, today_tasks: 0, status_counts: {} });
const dateRange = ref(null);
const filters = reactive({ task_type: null, status: null, scene_id: null });
const pagination = reactive({ page: 1, page_size: 10, total: 0 });
const drawerVisible = ref(false);
const detailLoading = ref(false);
const taskDetail = ref(null);
function formatDate(isoStr) {
  if (!isoStr) return "-";
  return new Date(isoStr).toLocaleString();
}
async function loadTaskList() {
  loading.value = true;
  try {
    const params = { page: pagination.page, page_size: pagination.page_size };
    if (filters.task_type) params.task_type = filters.task_type;
    if (filters.status) params.status = filters.status;
    if (filters.scene_id) params.scene_id = filters.scene_id;
    if (dateRange.value) {
      params.start_date = dateRange.value[0];
      params.end_date = dateRange.value[1];
    }
    const res = await getTaskList(params);
    taskList.value = res.items;
    pagination.total = res.total;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}
function resetFilters() {
  filters.task_type = null;
  filters.status = null;
  filters.scene_id = null;
  dateRange.value = null;
  pagination.page = 1;
  loadTaskList();
}
async function loadSummary() {
  try {
    summary.value = await getHistorySummary();
  } catch (err) {
    console.error(err);
  }
}
async function loadSceneOptions() {
  try {
    const res = await getScenes();
    scenes.value = res.scenes;
  } catch (err) {
    console.error(err);
  }
}
async function openDetailDrawer(taskId) {
  drawerVisible.value = true;
  detailLoading.value = true;
  taskDetail.value = null;
  try {
    taskDetail.value = await getTaskDetail(taskId);
  } catch (err) {
    ElMessage.error("Failed to load task detail");
    console.error(err);
  } finally {
    detailLoading.value = false;
  }
}
async function deleteConfirm(taskId) {
  try {
    await ElMessageBox.confirm(
      `Confirm delete task #${taskId}? This action cannot be undone.`,
      "Delete Confirm",
      {
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel",
        type: "warning",
      },
    );
    await deleteTask(taskId);
    ElMessage.success(`Task #${taskId} deleted`);
    loadTaskList();
    loadSummary();
  } catch (err) {
    if (err !== "cancel") ElMessage.error("Delete failed");
  }
}
onMounted(() => {
  loadTaskList();
  loadSummary();
  loadSceneOptions();
});
</script>
<style lang="scss" scoped>
.history-page {
  padding: 0;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  h2 {
    margin: 0;
  }
}
.header-stats {
  display: flex;
  gap: 8px;
}
.filter-card {
  margin-bottom: 16px;
  :deep(.el-card__body) {
    padding: 16px 16px 0;
  }
}
.table-card {
  margin-bottom: 16px;
}
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
.detail-section {
  margin-top: 20px;
  h4 {
    margin: 0 0 12px;
    font-size: 14px;
    color: #303133;
  }
}
.class-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
