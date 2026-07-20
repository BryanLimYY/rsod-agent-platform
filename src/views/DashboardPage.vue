<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2>Data Dashboard</h2>
      <el-radio-group v-model="periodDays" @change="loadAllData">
        <el-radio-button :value="7">Last 7 Days</el-radio-button>
        <el-radio-button :value="30">Last 30 Days</el-radio-button>
        <el-radio-button :value="90">Last 90 Days</el-radio-button>
      </el-radio-group>
    </div>
    <el-row :gutter="16" class="stat-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: #ecf5ff">
            <el-icon :size="28" color="#409eff"><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.total_tasks }}</div>
            <div class="stat-label">Detection Tasks</div>
            <div class="stat-growth" :class="growthClass('tasks')">
              {{ formatGrowth(stats.growth?.tasks) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: #f0f9eb">
            <el-icon :size="28" color="#67c23a"><PictureFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ formatNumber(stats.total_images) }}</div>
            <div class="stat-label">Processed Images</div>
            <div class="stat-growth" :class="growthClass('images')">
              {{ formatGrowth(stats.growth?.images) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: #fdf6ec">
            <el-icon :size="28" color="#e6a23c"><Aim /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ formatNumber(stats.total_objects) }}
            </div>
            <div class="stat-label">Detected Objects</div>
            <div class="stat-growth" :class="growthClass('objects')">
              {{ formatGrowth(stats.growth?.objects) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: #fef0f0">
            <el-icon :size="28" color="#f56c6c"><Timer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ stats.avg_inference_time }}<span class="unit">ms</span>
            </div>
            <div class="stat-label">Avg Inference Time</div>
            <div
              class="stat-growth"
              :class="growthClass('inference_time', true)"
            >
              {{ formatGrowth(stats.growth?.inference_time) }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="16" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <span>Daily Detection Trend</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>Class Distribution</span>
          </template>
          <div ref="classChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>Scene Distribution</span>
          </template>
          <div ref="sceneChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>Task Type Distribution</span>
          </template>
          <div ref="typeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import {
  getClassDistribution,
  getSceneDistribution,
  getStatistics,
  getTrend,
  getTypeDistribution,
} from "@/api/dashboard";
import { Aim, Document, PictureFilled, Timer } from "@element-plus/icons-vue";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  CanvasRenderer,
  LineChart,
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
]);

import { onBeforeUnmount, onMounted, ref } from "vue";
const periodDays = ref(30);
const stats = ref({
  total_tasks: 0,
  total_images: 0,
  total_objects: 0,
  avg_inference_time: 0,
  growth: {},
});
const trendChartRef = ref(null);
const classChartRef = ref(null);
const sceneChartRef = ref(null);
const typeChartRef = ref(null);
let trendChart = null;
let classChart = null;
let sceneChart = null;
let typeChart = null;
function formatNumber(num) {
  if (!num) return "0";
  if (num >= 10000) return (num / 10000).toFixed(1) + "w";
  if (num >= 1000) return (num / 1000).toFixed(1) + "k";
  return String(num);
}
function formatGrowth(value) {
  if (value === undefined || value === null) return "";
  if (value > 0) return `+${value}%`;
  if (value < 0) return `${value}%`;
  return "Flat";
}
function growthClass(key, inverse = false) {
  const val = stats.value.growth?.[key];
  if (val === undefined || val === null || val === 0) return "growth-flat";
  if (inverse) return val < 0 ? "growth-up" : "growth-down";
  return val > 0 ? "growth-up" : "growth-down";
}
async function loadAllData() {
  const days = periodDays.value;
  try {
    const [statsRes, trendRes, classRes, sceneRes, typeRes] = await Promise.all(
      [
        getStatistics(days),
        getTrend(days),
        getClassDistribution(days),
        getSceneDistribution(days),
        getTypeDistribution(days),
      ],
    );
    stats.value = statsRes;
    renderTrendChart(trendRes.trend);
    renderClassChart(classRes.distribution);
    renderSceneChart(sceneRes.distribution);
    renderTypeChart(typeRes.distribution);
  } catch (err) {
    console.error(err);
  }
}
function renderTrendChart(trend) {
  if (!trendChart) trendChart = echarts.init(trendChartRef.value);
  const dates = trend.map((d) => d.date.slice(5));
  const taskCounts = trend.map((d) => d.task_count);
  const objectCounts = trend.map((d) => d.object_count);
  trendChart.setOption({
    tooltip: { trigger: "axis", axisPointer: { type: "cross" } },
    legend: { data: ["Detection Tasks", "Detected Objects"], bottom: 0 },
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: "category", data: dates, axisLabel: { fontSize: 11 } },
    yAxis: [
      { type: "value", name: "Task Count", axisLabel: { fontSize: 11 } },
      { type: "value", name: "Object Count", axisLabel: { fontSize: 11 } },
    ],
    series: [
      {
        name: "Detection Tasks",
        type: "line",
        data: taskCounts,
        smooth: true,
        lineStyle: { width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(64,158,255,0.3)" },
            { offset: 1, color: "rgba(64,158,255,0.02)" },
          ]),
        },
        itemStyle: { color: "#409eff" },
      },
      {
        name: "Detected Objects",
        type: "line",
        yAxisIndex: 1,
        data: objectCounts,
        smooth: true,
        lineStyle: { width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(103,194,58,0.3)" },
            { offset: 1, color: "rgba(103,194,58,0.02)" },
          ]),
        },
        itemStyle: { color: "#67c23a" },
      },
    ],
  });
}
function renderClassChart(distribution) {
  if (!classChart) classChart = echarts.init(classChartRef.value);
  classChart.setOption({
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: {
      type: "scroll",
      orient: "vertical",
      right: 10,
      top: 20,
      bottom: 20,
    },
    series: [
      {
        type: "pie",
        radius: "65%",
        center: ["35%", "50%"],
        data: distribution,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0,0,0,0.3)",
          },
        },
        label: { formatter: "{b}\n{d}%", fontSize: 12 },
      },
    ],
  });
}
function renderSceneChart(distribution) {
  if (!sceneChart) sceneChart = echarts.init(sceneChartRef.value);
  sceneChart.setOption({
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    grid: { left: 80, right: 20, top: 20, bottom: 30 },
    xAxis: { type: "value", axisLabel: { fontSize: 11 } },
    yAxis: {
      type: "category",
      data: distribution.map((d) => d.name),
      axisLabel: { fontSize: 12 },
    },
    series: [
      {
        type: "bar",
        data: distribution.map((d) => d.value),
        barWidth: "50%",
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: "#409eff" },
            { offset: 1, color: "#79bbff" },
          ]),
        },
        label: { show: true, position: "right", fontSize: 12 },
      },
    ],
  });
}
function renderTypeChart(distribution) {
  if (!typeChart) typeChart = echarts.init(typeChartRef.value);
  const colors = ["#409eff", "#67c23a", "#e6a23c", "#f56c6c", "#909399"];
  typeChart.setOption({
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: { bottom: 0, itemGap: 16 },
    color: colors,
    series: [
      {
        type: "pie",
        radius: ["40%", "65%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        data: distribution,
        label: { show: true, formatter: "{b}\n{d}%" },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: "bold" } },
      },
    ],
  });
}
function handleResize() {
  trendChart?.resize();
  classChart?.resize();
  sceneChart?.resize();
  typeChart?.resize();
}
onMounted(() => {
  loadAllData();
  window.addEventListener("resize", handleResize);
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  trendChart?.dispose();
  classChart?.dispose();
  sceneChart?.dispose();
  typeChart?.dispose();
});
</script>
<style lang="scss" scoped>
.dashboard-page {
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
.stat-cards {
  margin-bottom: 16px;
}
.stat-card {
  :deep(.el-card__body) {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
  }
}
.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-info {
  flex: 1;
  min-width: 0;
}
.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
  .unit {
    font-size: 14px;
    font-weight: 400;
    color: #909399;
    margin-left: 2px;
  }
}
.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 2px;
}
.stat-growth {
  font-size: 12px;
  margin-top: 4px;
  &.growth-up {
    color: #67c23a;
    &::before {
      content: "↑ ";
    }
  }
  &.growth-down {
    color: #f56c6c;
    &::before {
      content: "↓ ";
    }
  }
  &.growth-flat {
    color: #909399;
  }
}
.chart-row {
  margin-bottom: 16px;
}
.chart-container {
  height: 320px;
  width: 100%;
}
</style>
