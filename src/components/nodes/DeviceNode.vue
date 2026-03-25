<template>
  <div class="device-node" :class="deviceType">
    <div class="device-icon">{{ icon }}</div>
    <div class="device-name">{{ data.name }}</div>
    <Handle type="target" position="left" class="handle-target" />
    <Handle type="source" position="right" class="handle-source" />
  </div>
</template>

<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import { computed } from 'vue'
import { DeviceType } from '../../types'

const props = defineProps<{
  data: {
    type: DeviceType
    name: string
  }
}>()

const deviceType = computed(() => props.data.type)

const icon = computed(() => {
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
</script>

<style scoped>
.device-node {
  width: 100px;
  height: 80px;
  border: 2px solid #409eff;
  border-radius: 8px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.device-node:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.device-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.device-name {
  font-size: 12px;
  color: #606266;
  text-align: center;
  line-height: 1.2;
}

.handle-target,
.handle-source {
  width: 12px;
  height: 12px;
  background-color: #409eff;
  border-radius: 50%;
}

.handle-target:hover,
.handle-source:hover {
  background-color: #66b1ff;
  transform: scale(1.2);
}
</style>