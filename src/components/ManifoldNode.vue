<template>
  <div 
    class="device-node"
    :style="{ height: nodeHeight + 'px', width: nodeWidth + 'px' }"
    :key="`manifold-${inputCount}-${outputCount}`"
    :junction="data?.type === 'junction'"
  >
    <div class="device-content">
      <div class="device-icon">
        <img v-if="isSvgIcon" :src="icon" alt="设备图标" class="svg-icon" />
        <span v-else>{{ icon }}</span>
      </div>
      <div class="device-name">{{ data?.name || '集管' }}</div>
    </div>
    
    <div 
      v-for="i in inputCount" 
      :key="`input-container-${i}`"
      class="handle-container left"
      :style="{ top: getHandleTop(i, inputCount) }"
    >
      <Handle 
        :key="`input-${i}`"
        type="target" 
        position="left" 
        :id="`input-${i}`"
        class="handle-target"
      />
      <div class="handle-label">→</div>
    </div>
    
    <div 
      v-for="i in outputCount" 
      :key="`output-container-${i}`"
      class="handle-container right"
      :style="{ top: getHandleTop(i, outputCount) }"
    >
      <Handle 
        :key="`output-${i}`"
        type="source" 
        position="right" 
        :id="`output-${i}`"
        class="handle-source"
      />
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
    inputCount?: number
    outputCount?: number
  }
}>()

const icon = computed(() => {
  return props.data?.icon || '📊'
})

const isSvgIcon = computed(() => {
  return typeof icon.value === 'string' && icon.value.endsWith('.svg')
})

const inputCount = computed(() => props.data?.inputCount || 3)
const outputCount = computed(() => props.data?.outputCount || 3)

const maxCount = computed(() => {
  return Math.max(inputCount.value, outputCount.value)
})

const nodeHeight = computed(() => {
  return props.data?.type === 'junction' ? 60 : 80
})

const nodeWidth = computed(() => {
  return props.data?.type === 'junction' ? 60 : 120
})

const getHandleTop = (index: number, total: number) => {
  // 确保连接点位置计算正确，特别是当 total < 3 时
  const percentage = (index / (total + 1)) * 100
  return `${percentage}%`
}
</script>

<style scoped>
.device-node {
  border: 2px solid #409eff;
  border-radius: 8px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
}

.device-node[data-junction="true"] {
  border-radius: 50%;
}

.device-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  width: 100%;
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
  writing-mode: horizontal-tb;
  text-orientation: mixed;
  max-width: 100px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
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
