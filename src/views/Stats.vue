<template>
  <div class="main-card">
    <div class="header-row flex-between mb-6">
      <div class="title-block flex-center gap-3">
        <el-icon size="32" color="#409eff"><DataAnalysis /></el-icon>
        <h1 class="page-heading">
          Roboflow YOLOv11 Detection Statistics Dashboard
        </h1>
      </div>
      <el-select placeholder="Filter Days" size="large" v-model="dayFilter">
        <el-option label="30 Days" value="30" />
      </el-select>
    </div>
    <el-divider />
    <div class="chart-container mb-6">
      <v-chart ref="chartRef" :option="chartOption" height="460px" />
    </div>
    <div class="stats-row flex">
      <el-statistic
        class="stat-card"
        title="Total Detected Tasks"
        :value="totalTasks"
        value-style="font-size: 32px; font-weight:700"
      />
      <el-statistic
        class="stat-card"
        title="Unique Object Classes"
        :value="uniqueClassCount"
        value-style="font-size: 32px; font-weight:700"
      />
      <el-statistic
        class="stat-card"
        title="Average Confidence"
        :value="avgConf"
        suffix="%"
        value-style="font-size: 32px; font-weight:700"
      />
    </div>
  </div>
</template>
<script setup>
import { getDetectionStatsApi } from "@/api/detection";
import { DataAnalysis } from "@element-plus/icons-vue";
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import { use } from "echarts/core";
import { onMounted, ref, watch } from "vue";
import VChart from "vue-echarts";

use([BarChart, TitleComponent, TooltipComponent, GridComponent]);

const chartRef = ref(null);
const dayFilter = ref(30);
let totalTasks = ref(0);
let uniqueClassCount = ref(0);
let avgConf = ref(0);
const chartOption = ref({
  title: { text: "Object Count Distribution Per Class", left: "center" },
  tooltip: { trigger: "axis" },
  xAxis: { type: "category", data: [] },
  yAxis: { type: "value", name: "Detected Object Quantity" },
  series: [{ type: "bar", data: [], itemStyle: { color: "#409eff" } }],
});

async function calculateStats() {
  try {
    // ===================== ONLINE MODE ACTIVE CODE =====================
    const res = await getDetectionStatsApi({ days: dayFilter.value });
    totalTasks.value = res.total_tasks;
    uniqueClassCount.value = Object.keys(res.class_distribution).length;
    avgConf.value = res.avg_inference_time.toFixed(1);
    chartOption.value.xAxis.data = Object.keys(res.class_distribution);
    chartOption.value.series[0].data = Object.values(res.class_distribution);
    // ====================================================================

    // ===================== OFFLINE MODE CODE (COMMENTED) =====================
    // const mockList = [
    //   { class_name: "car", confidence: 0.94 },
    //   { class_name: "pedestrian", confidence: 0.78 }
    // ]
    // =========================================================================================
  } catch (err) {}
}

watch(dayFilter, () => calculateStats());
onMounted(() => calculateStats());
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
.chart-container {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  background: #fafbfc;
}
.stats-row {
  display: flex;
  gap: 24px;
}
.stat-card {
  flex: 1;
  text-align: center;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background: #fafbfc;
}
.mb-6 {
  margin-bottom: 24px;
}
.gap-3 {
  gap: 12px;
}
.flex {
  display: flex;
}
</style>
