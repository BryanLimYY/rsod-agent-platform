<template>
  <div class="training-page">
    <div class="page-header">
      <h2>YOLOv11 Training Monitor</h2>
      <el-button type="primary" @click="openCreateDialog">
        <el-icon><Plus /></el-icon> New Training Task
      </el-button>
    </div>

    <el-card class="task-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>Training Task List</span>
          <el-button text @click="loadTaskList">
            <el-icon><Refresh /></el-icon> Refresh
          </el-button>
        </div>
      </template>
      <el-table :data="taskList" v-loading="loadingTasks" stripe border>
        <el-table-column label="Task UUID" prop="task_uuid" width="110" />
        <el-table-column label="Model" prop="model_name" width="100" />
        <el-table-column label="Device" prop="device" width="90" />
        <el-table-column label="Progress">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :status="getProgressStatus(row.status)"
              stroke-width="14"
            />
          </template>
        </el-table-column>
        <el-table-column label="Epochs" width="90">
          <template #default="{ row }">
            {{ row.current_epoch }}/{{ row.epochs }}
          </template>
        </el-table-column>
        <el-table-column label="Status" width="110">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Created At" prop="created_at" width="170" />
        <el-table-column label="Actions" fixed="right" width="200">
          <template #default="{ row }">
            <el-button text type="primary" @click="selectTask(row)">
              Open Monitor
            </el-button>
            <el-button
              v-if="row.status === 'running'"
              text
              type="danger"
              @click="stopTask(row.id)"
            >
              Stop
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-if="selectedTask" class="monitor-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>
            Task Monitor {{ selectedTask.task_uuid }}
            <el-tag
              :type="getTagType(selectedTask.status)"
              style="margin-left: 10px"
            >
              {{ getStatusText(selectedTask.status) }}
            </el-tag>
          </span>
          <div class="info-row">
            <span>Model: {{ selectedTask.model_name }}</span>
            <span>Device: {{ selectedTask.device }}</span>
            <span
              >Epoch: {{ selectedTask.current_epoch }}/{{
                selectedTask.epochs
              }}</span
            >
          </div>
        </div>
      </template>

      <el-row :gutter="16" class="metric-row">
        <el-col :span="4" v-for="item in metricCards" :key="item.label">
          <el-card shadow="hover" class="metric-item">
            <div class="metric-value">{{ item.value }}</div>
            <div class="metric-label">{{ item.label }}</div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16" style="margin-top: 20px">
        <el-col :span="12">
          <div ref="lossChartRef" class="chart-box"></div>
        </el-col>
        <el-col :span="12">
          <div ref="mapChartRef" class="chart-box"></div>
        </el-col>
      </el-row>
    </el-card>

    <el-card
      v-if="selectedTask && selectedTask.status === 'completed'"
      class="action-card"
      shadow="never"
    >
      <template #header>
        <div class="card-header">
          <span>Model Operations</span>
        </div>
      </template>
      <el-space wrap>
        <el-button type="primary" @click="runValidate" :loading="validating">
          Run Evaluation
        </el-button>
        <el-button type="success" @click="openExportDialog">
          Export Model Version
        </el-button>
        <el-button @click="downloadModelWeights"> Download Weights </el-button>
        <el-button type="warning" @click="openPredictDialog">
          Test Image Inference
        </el-button>
      </el-space>
    </el-card>

    <el-card v-if="evalReport" class="eval-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span
            >Evaluation Report
            <el-tag size="small" style="margin-left: 8px">
              {{ evalReport.split === "val" ? "Validation Set" : "Test Set" }}
            </el-tag>
          </span>
        </div>
      </template>
      <el-row :gutter="16" class="eval-metric-row">
        <el-col :span="6" v-for="item in evalMetricCards" :key="item.label">
          <el-card shadow="hover" class="metric-item">
            <div class="metric-value" :style="{ color: item.color }">
              {{ item.value }}
            </div>
            <div class="metric-label">{{ item.label }}</div>
          </el-card>
        </el-col>
      </el-row>
      <el-table
        :data="perClassMetrics"
        stripe
        style="width: 100%; margin-top: 16px"
        :row-class-name="weakClassRow"
      >
        <el-table-column prop="class_name" label="Class Name" width="200" />
        <el-table-column label="AP@50" width="120">
          <template #default="{ row }">
            <span :style="{ color: row.ap50 < 0.5 ? '#f56c6c' : '#67c23a' }">
              {{ (row.ap50 * 100).toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="AP@50-95" width="120">
          <template #default="{ row }">
            {{ (row.ap50_95 * 100).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column label="Rating">
          <template #default="{ row }">
            <el-tag
              :type="
                row.ap50 >= 0.7
                  ? 'success'
                  : row.ap50 >= 0.5
                    ? 'warning'
                    : 'danger'
              "
              size="small"
            >
              {{
                row.ap50 >= 0.7
                  ? "Excellent"
                  : row.ap50 >= 0.5
                    ? "Good"
                    : "Needs Improvement"
              }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="exportDialogVisible"
      title="Export Model Version"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-form :model="exportForm" label-width="110px">
        <el-form-item label="Version Tag">
          <el-input
            v-model="exportForm.version"
            placeholder="Auto generate vX.X.X if empty"
          />
        </el-form-item>
        <el-form-item label="Description">
          <el-input
            v-model="exportForm.description"
            type="textarea"
            :rows="3"
            placeholder="Write training changes & improvements"
          />
        </el-form-item>
        <el-form-item label="Set As Default">
          <el-switch v-model="exportForm.set_default" />
          <span style="margin-left: 8px; font-size: 12px; color: #909399"
            >Set as default detection model for scene</span
          >
        </el-form-item>
        <el-form-item label="Upload To MinIO">
          <el-switch v-model="exportForm.upload_minio" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exportDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="submitExport" :loading="exporting"
          >Confirm Export</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="predictDialogVisible"
      title="Test Image Inference"
      width="920px"
    >
      <el-row :gutter="16">
        <el-col :span="10">
          <el-upload
            class="predict-upload"
            drag
            action=""
            :auto-upload="false"
            :on-change="handleUploadFile"
            accept="image/*"
            :limit="1"
          >
            <el-icon style="font-size: 40px; color: #909399"
              ><UploadFilled
            /></el-icon>
            <div>Drag image here or click to upload</div>
            <template #tip>
              <div class="el-upload__tip">
                Supported formats: JPG, PNG, BMP, WEBP
              </div>
            </template>
          </el-upload>
          <el-form label-width="80px" style="margin-top: 16px">
            <el-form-item label="Confidence">
              <el-slider
                v-model="predictConf"
                :min="0.05"
                :max="0.95"
                step="0.05"
                show-input
              />
            </el-form-item>
            <el-form-item label="NMS IoU">
              <el-slider
                v-model="predictIou"
                :min="0.1"
                :max="0.9"
                step="0.05"
                show-input
              />
            </el-form-item>
          </el-form>
          <el-button
            type="primary"
            style="width: 100%; margin-top: 8px"
            @click="runImagePredict"
            :loading="predicting"
            :disabled="!uploadFileRaw"
          >
            Run Detection
          </el-button>
        </el-col>
        <el-col :span="14">
          <div v-if="predictResult">
            <img
              :src="`data:image/jpeg;base64,${predictResult.annotated_image}`"
              style="width: 100%; border-radius: 8px; margin-bottom: 12px"
            />
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="Detected Objects">{{
                predictResult.total_objects
              }}</el-descriptions-item>
              <el-descriptions-item label="Inference Time"
                >{{ predictResult.inference_time }} ms</el-descriptions-item
              >
            </el-descriptions>
            <el-table
              :data="predictResult.detections"
              stripe
              size="small"
              style="margin-top: 8px; max-height: 200px"
            >
              <el-table-column prop="class_name" label="Class" width="120" />
              <el-table-column label="Confidence" width="100">
                <template #default="{ row }"
                  >{{ (row.confidence * 100).toFixed(1) }}%</template
                >
              </el-table-column>
              <el-table-column label="Bounding Box">
                <template #default="{ row }"
                  >[{{
                    row.bbox.map((v) => v.toFixed(0)).join(", ")
                  }}]</template
                >
              </el-table-column>
            </el-table>
          </div>
          <el-empty v-else description="Upload image and run detection" />
        </el-col>
      </el-row>
    </el-dialog>

    <el-dialog
      v-model="dialogVisible"
      title="New Training Config"
      width="620px"
      :close-on-click-modal="false"
    >
      <el-form :model="trainForm" label-width="130px">
        <el-form-item label="Scene ID">
          <el-select v-model="trainForm.scene_id" placeholder="Select Scene">
            <el-option label="RSOD Remote Sensing" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="YOLO Model">
          <el-select v-model="trainForm.model_name">
            <el-option label="yolov11n (Fast)" value="yolov11n" />
            <el-option label="yolov11s" value="yolov11s" />
            <el-option label="yolov11m" value="yolov11m" />
          </el-select>
        </el-form-item>
        <el-form-item label="Total Epochs">
          <el-slider
            v-model="trainForm.epochs"
            :min="5"
            :max="300"
            step="10"
            show-input
          />
        </el-form-item>
        <el-form-item label="Batch Size">
          <el-input-number v-model="trainForm.batch_size" :min="1" :max="64" />
        </el-form-item>
        <el-form-item label="Image Size">
          <el-select v-model="trainForm.img_size">
            <el-option label="640 (Default)" :value="640" />
            <el-option label="768" :value="768" />
          </el-select>
        </el-form-item>
        <el-form-item label="Device">
          <el-radio-group v-model="trainForm.device">
            <el-radio label="CPU" value="cpu" />
            <el-radio label="GPU 0" value="0" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="Optimizer">
          <el-select v-model="trainForm.optimizer">
            <el-option label="SGD (Recommended)" value="SGD" />
            <el-option label="Adam" value="Adam" />
          </el-select>
        </el-form-item>
        <el-form-item label="Initial Learning Rate lr0">
          <el-input-number
            v-model="trainForm.lr0"
            step="0.001"
            :precision="4"
            :min="0.0001"
            :max="0.1"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="createTask" :loading="creating"
          >Start Training</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  exportModelApi,
  getTrainingTaskListApi,
  getTrainMetricsApi,
  getTrainStatusApi,
  predictTestImageApi,
  startTrainApi,
  stopTrainApi,
  validateModelApi,
} from "@/api/training";
import { Plus, Refresh, UploadFilled } from "@element-plus/icons-vue";
import * as echarts from "echarts";
import { ElMessage, ElMessageBox } from "element-plus";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";

const taskList = ref([]);
const loadingTasks = ref(false);
const dialogVisible = ref(false);
const creating = ref(false);
const selectedTask = ref(null);

const lossChartRef = ref(null);
const mapChartRef = ref(null);
let lossChart = null;
let mapChart = null;
let pollTimer = null;

const trainForm = ref({
  scene_id: 1,
  model_name: "yolov11n",
  epochs: 50,
  batch_size: 8,
  img_size: 640,
  device: "cpu",
  optimizer: "SGD",
  lr0: 0.01,
});

const metricCards = computed(() => {
  if (!selectedTask.value?.latest_metric)
    return [
      {
        label: "Epoch",
        value: `${selectedTask.value.current_epoch}/${selectedTask.value.epochs}`,
      },
      { label: "Box Loss", value: "-" },
      { label: "Cls Loss", value: "-" },
      { label: "Precision", value: "-" },
      { label: "mAP@50", value: "-" },
      { label: "mAP50-95", value: "-" },
    ];
  const m = selectedTask.value.latest_metric;
  return [
    { label: "Epoch", value: `${m.epoch}/${selectedTask.value.epochs}` },
    { label: "Box Loss", value: m.box_loss?.toFixed(4) },
    { label: "Cls Loss", value: m.cls_loss?.toFixed(4) },
    { label: "Precision", value: (m.precision * 100).toFixed(1) + "%" },
    { label: "mAP@50", value: (m.map50 * 100).toFixed(1) + "%" },
    { label: "mAP50-95", value: (m.map50_95 * 100).toFixed(1) + "%" },
  ];
});

const getStatusText = (status) => {
  const map = {
    pending: "Pending",
    running: "Training",
    completed: "Completed",
    failed: "Failed",
    cancelled: "Stopped",
  };
  return map[status] || status;
};
const getTagType = (status) => {
  const map = {
    pending: "info",
    running: "warning",
    completed: "success",
    failed: "danger",
    cancelled: "info",
  };
  return map[status];
};
const getProgressStatus = (status) => {
  if (status === "completed") return "success";
  if (status === "failed") return "exception";
  return "";
};

const loadTaskList = async () => {
  loadingTasks.value = true;
  try {
    const res = await getTrainingTaskListApi();
    taskList.value = res.items || [];
  } catch (err) {
    ElMessage.error("Failed to load task list");
  } finally {
    loadingTasks.value = false;
  }
};

const selectTask = async (row) => {
  selectedTask.value = row;
  await nextTick();
  initCharts();
  loadAllMetrics();
  startPolling();
};

const initCharts = () => {
  if (lossChart) lossChart.dispose();
  if (mapChart) mapChart.dispose();
  if (lossChartRef.value) lossChart = echarts.init(lossChartRef.value);
  if (mapChartRef.value) mapChart = echarts.init(mapChartRef.value);
};

const loadAllMetrics = async () => {
  if (!selectedTask.value) return;
  try {
    const statRes = await getTrainStatusApi(selectedTask.value.id);
    selectedTask.value = { ...selectedTask.value, ...statRes.task };
    const metricRes = await getTrainMetricsApi(selectedTask.value.id);
    if (metricRes.metrics.length) updateChartData(metricRes.metrics);
  } catch (err) {
    console.error("Failed to load metrics", err);
  }
};

const updateChartData = (metrics) => {
  const epochs = metrics.map((m) => m.epoch);
  lossChart.setOption({
    title: { text: "Loss Curve", left: "center" },
    tooltip: { trigger: "axis" },
    legend: { data: ["Box Loss", "Cls Loss", "DFL Loss"], bottom: 0 },
    xAxis: { type: "category", data: epochs },
    yAxis: { name: "Loss Value" },
    series: [
      {
        name: "Box Loss",
        type: "line",
        data: metrics.map((m) => m.box_loss),
        smooth: true,
      },
      {
        name: "Cls Loss",
        type: "line",
        data: metrics.map((m) => m.cls_loss),
        smooth: true,
      },
      {
        name: "DFL Loss",
        type: "line",
        data: metrics.map((m) => m.dfl_loss),
        smooth: true,
      },
    ],
  });
  mapChart.setOption({
    title: { text: "Evaluation Metrics Curve", left: "center" },
    tooltip: { trigger: "axis" },
    legend: { data: ["mAP@50", "mAP@50-95", "Precision", "Recall"], bottom: 0 },
    xAxis: { type: "category", data: epochs },
    yAxis: { max: 1 },
    series: [
      {
        name: "mAP@50",
        type: "line",
        data: metrics.map((m) => m.map50),
        smooth: true,
      },
      {
        name: "mAP@50-95",
        type: "line",
        data: metrics.map((m) => m.map50_95),
        smooth: true,
      },
      {
        name: "Precision",
        type: "line",
        data: metrics.map((m) => m.precision),
        smooth: true,
      },
      {
        name: "Recall",
        type: "line",
        data: metrics.map((m) => m.recall),
        smooth: true,
      },
    ],
  });
};

const startPolling = () => {
  stopPolling();
  pollTimer = setInterval(() => loadAllMetrics(), 5000);
};
const stopPolling = () => {
  if (pollTimer) clearInterval(pollTimer);
};

const createTask = async () => {
  creating.value = true;
  try {
    const res = await startTrainApi(trainForm.value);
    ElMessage.success(`Task created, UUID: ${res.task_uuid}`);
    dialogVisible = false;
    await loadTaskList();
    const newTask = taskList.value.find((t) => t.id === res.id);
    if (newTask) selectTask(newTask);
  } catch (err) {
    ElMessage.error(
      err.response?.data?.detail || "Failed to create training task",
    );
  } finally {
    creating.value = false;
  }
};

const stopTask = async (taskId) => {
  await ElMessageBox.confirm(
    "Are you sure to stop training? Progress will be saved.",
    "Confirm",
    { type: "warning" },
  );
  await stopTrainApi(taskId);
  ElMessage.success("Training stopped");
  loadTaskList();
};

onMounted(() => loadTaskList());
onBeforeUnmount(() => {
  stopPolling();
  if (lossChart) lossChart.dispose();
  if (mapChart) mapChart.dispose();
});

const openCreateDialog = () => (dialogVisible.value = true);

const evalReport = ref(null);
const validating = ref(false);
const evalMetricCards = computed(() => {
  if (!evalReport.value) return [];
  const o = evalReport.value.overall;
  return [
    {
      label: "Precision",
      value: (o.precision * 100).toFixed(1) + "%",
      color: o.precision > 0.7 ? "#67c23a" : "#e6a23c",
    },
    {
      label: "Recall",
      value: (o.recall * 100).toFixed(1) + "%",
      color: o.recall > 0.7 ? "#67c23a" : "#e6a23c",
    },
    {
      label: "mAP@50",
      value: (o.map50 * 100).toFixed(1) + "%",
      color: o.map50 > 0.5 ? "#67c23a" : "#f56c6c",
    },
    {
      label: "mAP@50-95",
      value: (o.map50_95 * 100).toFixed(1) + "%",
      color: o.map50_95 > 0.3 ? "#67c23a" : "#f56c6c",
    },
  ];
});
const perClassMetrics = computed(() => {
  if (!evalReport.value || !evalReport.value.per_class) return [];
  return Object.entries(evalReport.value.per_class)
    .map(([name, m]) => ({
      class_name: name,
      ap50: m.ap50,
      ap50_95: m.ap50_95,
    }))
    .sort((a, b) => b.ap50 - a.ap50);
});
const weakClassRow = ({ row }) => (row.ap50 < 0.5 ? "weak-row" : "");
const runValidate = async () => {
  if (!selectedTask.value) return;
  validating.value = true;
  try {
    const res = await validateModelApi(
      selectedTask.value.id,
      { split: "val", conf: 0.001, iou: 0.6 },
      { timeout: 300000 },
    );
    evalReport.value = res;
    ElMessage.success(
      `Evaluation finished, mAP50: ${(res.overall.map50 * 100).toFixed(1)}%`,
    );
  } catch (e) {
    ElMessage.error("Evaluation request failed");
  } finally {
    validating.value = false;
  }
};

const exportDialogVisible = ref(false);
const exporting = ref(false);
const exportForm = ref({
  version: "",
  description: "",
  set_default: true,
  upload_minio: true,
});
const openExportDialog = () => (exportDialogVisible.value = true);
const submitExport = async () => {
  if (!selectedTask.value) return;
  exporting.value = true;
  try {
    const res = await exportModelApi(selectedTask.value.id, exportForm.value);
    ElMessage.success(res.message || "Model exported successfully");
    exportDialogVisible.value = false;
    loadTaskList();
  } catch (e) {
    ElMessage.error("Export failed");
  } finally {
    exporting.value = false;
  }
};

const downloadModelWeights = async () => {
  if (!selectedTask.value) return;
  try {
    const token = localStorage.getItem("rsod_token") || "";
    const res = await fetch(`/api/training/download/${selectedTask.value.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("download error");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `best_${selectedTask.value.task_uuid}.pt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    ElMessage.success("Model download started");
  } catch (err) {
    ElMessage.error("Failed to download weights");
  }
};

const predictDialogVisible = ref(false);
const predicting = ref(false);
const uploadFileRaw = ref(null);
const predictConf = ref(0.25);
const predictIou = ref(0.45);
const predictResult = ref(null);
const openPredictDialog = () => {
  predictDialogVisible.value = true;
  uploadFileRaw.value = null;
  predictResult.value = null;
};
const handleUploadFile = (file) => {
  uploadFileRaw.value = file.raw;
  predictResult.value = null;
};
const runImagePredict = async () => {
  if (!uploadFileRaw.value || !selectedTask.value) return;
  predicting.value = true;
  try {
    const formData = new FormData();
    formData.append("file", uploadFileRaw.value);
    formData.append("task_id", selectedTask.value.id);
    formData.append("conf", predictConf.value);
    formData.append("iou", predictIou.value);
    const res = await predictTestImageApi(formData);
    predictResult.value = res;
    ElMessage.success(
      `Detection complete, total objects: ${res.total_objects}`,
    );
  } catch (err) {
    ElMessage.error("Image inference failed");
  } finally {
    predicting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.training-page {
  padding: 24px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  h2 {
    margin: 0;
    font-size: 22px;
  }
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.task-card,
.monitor-card,
.action-card,
.eval-card {
  margin-bottom: 20px;
}
.info-row {
  display: flex;
  gap: 18px;
  font-size: 13px;
  color: #909399;
}
.metric-row,
.eval-metric-row {
  margin-bottom: 16px;
}
.metric-item {
  text-align: center;
  padding: 12px 0;
}
.metric-value {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
}
.metric-label {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}
.chart-box {
  width: 100%;
  height: 360px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}
.predict-upload :deep(.el-upload-dragger) {
  width: 100%;
  padding: 20px;
}
:deep(.weak-row) {
  background-color: #fef0f0 !important;
}
:deep(.weak-row td) {
  color: #f56c6c !important;
}
</style>
