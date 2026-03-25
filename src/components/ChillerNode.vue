<template>
  <div class="device-node chiller-node">
    <div class="device-icon">
      <img v-if="isSvgIcon" :src="icon" alt="设备图标" class="svg-icon" />
      <span v-else>{{ icon }}</span>
    </div>
    <div class="device-name">{{ data?.name || data?.label || '冷水机组' }}</div>
    
    <!-- 冷冻水连接点 -->
    <div class="chiller-section chilled-water">
      <div class="section-label">冷冻水</div>
      <div class="handle-container left top">
        <Handle type="target" position="left" class="handle-target chilled-water-in" />
        <div class="handle-label">→</div>
      </div>
      <div class="handle-container right top">
        <Handle type="source" position="right" class="handle-source chilled-water-out" />
        <div class="handle-label">→</div>
      </div>
    </div>
    
    <!-- 分割线 -->
    <div class="chiller-divider"></div>
    
    <!-- 冷却水连接点 -->
    <div class="chiller-section cooling-water">
      <div class="section-label">冷却水</div>
      <div class="handle-container left bottom">
        <Handle type="target" position="left" class="handle-target cooling-water-in" />
        <div class="handle-label">→</div>
      </div>
      <div class="handle-container right bottom">
        <Handle type="source" position="right" class="handle-source cooling-water-out" />
        <div class="handle-label">→</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import { DeviceType } from '../types'

const props = defineProps<{
  data?: {
    type: DeviceType
    name: string
    label: string
  }
}>()

const icon = computed(() => {
  if (props.data?.icon) return props.data.icon
  return '❄️'
})

const isSvgIcon = computed(() => {
  return typeof icon.value === 'string' && icon.value.endsWith('.svg')
})
</script>

<style scoped>
.device-node {
  width: 120px;
  height: 120px;
  border: 2px solid #409eff;
  border-radius: 8px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
}

.device-icon {
  font-size: 24px;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.svg-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.device-name {
  font-size: 12px;
  color: #606266;
  text-align: center;
  max-width: 100px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-bottom: 8px;
}

.chiller-section {
  width: 100%;
  height: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.section-label {
  font-size: 10px;
  color: #606266;
  margin-bottom: 4px;
}

.chiller-divider {
  width: 80%;
  height: 1px;
  background-color: #e4e7ed;
  margin: 4px 0;
}

.handle-container {
  position: absolute;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
}

.handle-container.left {
  left: 0;
  flex-direction: row-reverse;
}

.handle-container.right {
  right: 0;
  flex-direction: row;
}

.handle-container.top {
  top: 20px;
}

.handle-container.bottom {
  top: 20px;
}

.handle-label {
  font-size: 10px;
  color: #606266;
  margin: 0 4px;
}

/* 冷冻水连接点样式 */
:deep(.handle-target.chilled-water-in),
:deep(.handle-source.chilled-water-out) {
  width: 12px;
  height: 12px;
  background: #1890ff;
  border: 2px solid #fff;
}

/* 冷却水连接点样式 */
:deep(.handle-target.cooling-water-in),
:deep(.handle-source.cooling-water-out) {
  width: 12px;
  height: 12px;
  background: #52c41a;
  border: 2px solid #fff;
}

:deep(.handle-target) {
  left: -6px;
}

:deep(.handle-source) {
  right: -6px;
}
</style>