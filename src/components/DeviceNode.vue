<template>
  <div class="device-node">
    <div class="device-icon">
      <img v-if="isSvgIcon" :src="icon" alt="设备图标" class="svg-icon" />
      <span v-else>{{ icon }}</span>
    </div>
    <div class="device-name">{{ data?.name || data?.label || '设备' }}</div>
    <div class="handle-container left">
      <Handle type="target" position="left" class="handle-target" />
      <div class="handle-label">→</div>
    </div>
    <div class="handle-container right">
      <Handle type="source" position="right" class="handle-source" />
      <div class="handle-label">→</div>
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
  if (!props.data?.type) return '📦'
  const iconMap: Record<DeviceType, string> = {
    [DeviceType.CHILLER]: '❄️',
    [DeviceType.COOLING_TOWER]: '🌡️',
    [DeviceType.HEAT_EXCHANGER]: '🔄',
    [DeviceType.CHILLED_WATER_PUMP]: '💧',
    [DeviceType.COOLING_WATER_PUMP]: '🌊',
    [DeviceType.MAKEUP_PUMP]: '🚿',
    [DeviceType.FAN_COIL]: '🌀',
    [DeviceType.AIR_HANDLER]: '❄️🌀',
    [DeviceType.FRESH_AIR_UNIT]: '🌬️',
    [DeviceType.WATER_DISTRIBUTOR]: '🔄',
    [DeviceType.WATER_COLLECTOR]: '🔄',
    [DeviceType.EXPANSION_TANK]: '📦'
  }
  return iconMap[props.data.type] || '📦'
})

const isSvgIcon = computed(() => {
  return typeof icon.value === 'string' && icon.value.endsWith('.svg')
})
</script>

<style scoped>
.device-node {
  width: 120px;
  height: 80px;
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
  font-size: 20px;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.svg-icon {
  width: 20px;
  height: 20px;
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
}

.handle-container {
  position: absolute;
  top: 50%;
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

.handle-label {
  font-size: 10px;
  color: #606266;
  margin: 0 4px;
}

:deep(.handle-target),
:deep(.handle-source) {
  width: 12px;
  height: 12px;
  background: #409eff;
  border: 2px solid #fff;
}

:deep(.handle-target) {
  left: -6px;
}

:deep(.handle-source) {
  right: -6px;
}
</style>
