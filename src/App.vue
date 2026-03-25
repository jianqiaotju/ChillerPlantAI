<template>
  <div class="app-container">
    <!-- 左侧设备组件库 -->
    <div class="device-library">
      <h2>设备组件库</h2>
      <div class="device-category">
        <h3>冷源设备</h3>
        <div class="device-item" v-for="device in coldSourceDevices" :key="device.type" draggable="true" @dragstart="onDragStart($event, device)">
          <div class="device-icon">{{ device.icon }}</div>
          <div class="device-name">{{ device.name }}</div>
        </div>
      </div>
      <div class="device-category">
        <h3>动力设备</h3>
        <div class="device-item" v-for="device in powerDevices" :key="device.type" draggable="true" @dragstart="onDragStart($event, device)">
          <div class="device-icon">{{ device.icon }}</div>
          <div class="device-name">{{ device.name }}</div>
        </div>
      </div>
      <div class="device-category">
        <h3>末端设备</h3>
        <div class="device-item" v-for="device in terminalDevices" :key="device.type" draggable="true" @dragstart="onDragStart($event, device)">
          <div class="device-icon">{{ device.icon }}</div>
          <div class="device-name">{{ device.name }}</div>
        </div>
      </div>
      <div class="device-category">
        <h3>辅助设备</h3>
        <div class="device-item" v-for="device in auxiliaryDevices" :key="device.type" draggable="true" @dragstart="onDragStart($event, device)">
          <div class="device-icon">{{ device.icon }}</div>
          <div class="device-name">{{ device.name }}</div>
        </div>
      </div>
      <div class="device-category">
        <h3>自定义组件</h3>
        <el-button type="primary" size="small" @click="showCustomComponentDialog" class="add-custom-component-btn">
          + 添加自定义组件
        </el-button>
        <div class="device-item" v-for="device in customDevices" :key="device.id" draggable="true" @dragstart="onDragStart($event, device)">
          <div class="device-icon">
            <img v-if="device.icon && device.icon.endsWith('.svg')" :src="device.icon" alt="设备图标" class="svg-icon" />
            <span v-else>{{ device.icon }}</span>
          </div>
          <div class="device-name">{{ device.name }}</div>
        </div>
      </div>
    </div>

    <!-- 中间拓扑编辑画布 -->
    <div class="canvas-container">
      <div class="canvas-header">
        <h2>系统拓扑编辑</h2>
        <div class="canvas-controls">
          <el-select v-model="currentWorkspace" placeholder="选择工作区" style="margin-right: 10px;">
            <el-option v-for="workspace in workspaces" :key="workspace.id" :label="workspace.name" :value="workspace.id" />
            <el-option value="" disabled>
              <el-button type="text" @click.stop="workspaceDialogVisible = true">+ 新建工作区</el-button>
            </el-option>
          </el-select>
          <el-button type="primary" @click="saveDialogVisible = true">保存</el-button>
          <el-button @click="saveConfigAs">另存为</el-button>
          <el-button @click="exportConfig">导出配置</el-button>
          <el-button @click="importTemplate">导入模板</el-button>
          <el-button @click="validateTopology">拓扑校验</el-button>
        </div>
      </div>
      <VueFlow
        v-model:nodes="flowNodes"
        v-model:edges="flowEdges"
        :node-types="nodeTypes"
        class="flow-canvas"
        :is-connectable="true"
        :connection-line-style="{ stroke: '#409eff', strokeWidth: 2 }"
        @dragover="onDragOver"
        @drop="onDrop"
        @node-click="onNodeClick"
        @node-contextmenu="onNodeContextMenu"
        @node-drag-stop="onNodeDragStop"
        @edge-click="onEdgeClick"
        @edge-contextmenu="onEdgeContextMenu"
        @connect="onConnect"
        @pane-click="onPaneClick"
        @pane-contextmenu="onPaneContextMenu"
      >
        <Background variant="dots" />
        <Controls />
      </VueFlow>

      <!-- 右键菜单 -->
      <div 
        v-if="contextMenu.visible" 
        class="context-menu"
        :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
      >
        <div class="context-menu-item" @click="deleteSelected">
          删除 {{ contextMenu.type === 'node' ? '节点' : '连接' }}
        </div>
        <div class="context-menu-item" @click="closeContextMenu">
          取消
        </div>
      </div>
    </div>

    <!-- 自定义组件对话框 -->
    <el-dialog
      v-model="customComponentDialogVisible"
      title="添加自定义组件"
      width="500px"
    >
      <el-form label-width="120px">
        <el-form-item label="组件名称">
          <el-input v-model="customComponent.name" placeholder="输入组件名称" />
        </el-form-item>
        <el-form-item label="组件图标">
          <el-select v-model="customComponent.icon" placeholder="选择图标" class="icon-select" :popper-class="'icon-select-dropdown'">
            <template #prefix>
              <div v-if="customComponent.icon" class="selected-icon">
                <img v-if="customComponent.icon.endsWith('.svg')" :src="customComponent.icon" alt="选中图标" class="svg-icon" />
                <span v-else>{{ customComponent.icon }}</span>
              </div>
            </template>
            <template #default="{ query, filteredOptions }">
              <el-option v-for="icon in availableIcons" :key="icon" :value="icon">
                <div class="icon-option">
                  <span class="icon-preview">{{ icon }}</span>
                </div>
              </el-option>
              <el-option :value="'/icons/CT1.svg'">
                <div class="icon-option">
                  <img class="icon-preview svg-icon" src="/icons/CT1.svg" alt="冷却塔" />
                </div>
              </el-option>
              <el-option :value="'/icons/Chiller1.svg'">
                <div class="icon-option">
                  <img class="icon-preview svg-icon" src="/icons/Chiller1.svg" alt="冷水机组" />
                </div>
              </el-option>
              <el-option :value="'/icons/Chiller2.svg'">
                <div class="icon-option">
                  <img class="icon-preview svg-icon" src="/icons/Chiller2.svg" alt="冷水机组" />
                </div>
              </el-option>
              <el-option :value="'/icons/Pump1.svg'">
                <div class="icon-option">
                  <img class="icon-preview svg-icon" src="/icons/Pump1.svg" alt="水泵" />
                </div>
              </el-option>
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="左侧端子数量">
          <el-input-number v-model="customComponent.inputCount" :min="0" :max="8" />
        </el-form-item>
        <el-form-item label="右侧端子数量">
          <el-input-number v-model="customComponent.outputCount" :min="0" :max="8" />
        </el-form-item>
        <el-form-item label="左侧端子方向">
          <el-select v-model="customComponent.inputDirection" placeholder="选择方向">
            <el-option label="向右" value="right" />
            <el-option label="向左" value="left" />
          </el-select>
        </el-form-item>
        <el-form-item label="右侧端子方向">
          <el-select v-model="customComponent.outputDirection" placeholder="选择方向">
            <el-option label="向右" value="right" />
            <el-option label="向左" value="left" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="customComponentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="addCustomComponent">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 工作区对话框 -->
    <el-dialog
      v-model="workspaceDialogVisible"
      title="创建工作区"
      width="400px"
    >
      <el-form label-width="100px">
        <el-form-item label="工作区名称">
          <el-input v-model="workspaceName" placeholder="输入工作区名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="workspaceDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="createWorkspace">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 保存配置对话框 -->
    <el-dialog
      v-model="saveDialogVisible"
      title="保存配置"
      width="400px"
    >
      <el-form label-width="100px">
        <el-form-item label="配置名称">
          <el-input v-model="configName" placeholder="输入配置名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfig">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 另存为配置对话框 -->
    <el-dialog
      v-model="saveAsDialogVisible"
      title="另存为配置"
      width="400px"
    >
      <el-form label-width="100px">
        <el-form-item label="配置名称">
          <el-input v-model="configName" placeholder="输入配置名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveAsDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfig">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 右侧属性配置面板 -->
    <div class="property-panel">
      <h2>属性配置</h2>
      <div v-if="selectedNode">
        <el-form label-width="120px">
          <el-form-item label="设备名称">
            <el-input v-model="selectedNode.data.name" />
          </el-form-item>
          <el-form-item label="设备图标">
            <el-input v-model="selectedNode.data.icon" placeholder="输入图标（如：💧）" />
          </el-form-item>
          <el-form-item label="设备备注">
            <el-input v-model="selectedNode.data.description" placeholder="输入设备备注" type="textarea" />
          </el-form-item>
          <el-form-item v-if="selectedNode.data.type === DeviceType.MANIFOLD && !isCustomComponent" label="左侧节点数">
            <el-input-number 
              v-model="selectedNode.data.inputCount" 
              :min="1" 
              :max="8" 
              @change="onNodeDataChange" 
            />
            <div v-if="!canReduceInputCount" class="limit-hint">无法减少：所有节点都有连接</div>
          </el-form-item>
          <el-form-item v-if="selectedNode.data.type === DeviceType.MANIFOLD && !isCustomComponent" label="右侧节点数">
            <el-input-number 
              v-model="selectedNode.data.outputCount" 
              :min="1" 
              :max="8" 
              @change="onNodeDataChange" 
            />
            <div v-if="!canReduceOutputCount" class="limit-hint">无法减少：所有节点都有连接</div>
          </el-form-item>
          <el-form-item v-for="(value, key) in selectedNode.data.params" :key="key" :label="getParamLabel(key)">
            <el-input v-model.number="selectedNode.data.params[key]" />
          </el-form-item>
        </el-form>
      </div>
      <div v-else>
        <p>请选择一个设备或管道进行配置</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, markRaw, onMounted } from 'vue'
import { VueFlow, useVueFlow, Handle } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/controls/dist/style.css'
import { ElMessage } from 'element-plus'
import { DeviceType, LoopType, DeviceParams } from './types'
import DeviceNode from './components/DeviceNode.vue'
import ManifoldNode from './components/ManifoldNode.vue'

const { project } = useVueFlow()

interface FlowNode {
  id: string
  type?: string
  position: { x: number; y: number }
  data: {
    id: string
    type: DeviceType
    name: string
    icon?: string
    description?: string
    label?: string
    inputCount?: number
    outputCount?: number
    params: DeviceParams
  }
}

interface FlowEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string | null
  targetHandle?: string | null
  data?: {
    loop_type: LoopType
    params: DeviceParams
  }
}

const flowNodes = ref<FlowNode[]>([])
const flowEdges = ref<FlowEdge[]>([])
const selectedNode = ref<FlowNode | null>(null)
const selectedEdge = ref<FlowEdge | null>(null)

const updateEdgesForNode = (nodeId: string) => {
  if (flowEdges.value && flowEdges.value.length > 0) {
    flowEdges.value = [...flowEdges.value]
  }
}

const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  type: 'node' as 'node' | 'edge'
})

const getNodeConnectionCount = (nodeId: string, handleType: 'input' | 'output', handleIndex?: number) => {
  return flowEdges.value.filter(edge => {
    if (handleType === 'input') {
      return edge.target === nodeId && (!handleIndex || edge.targetHandle === `input-${handleIndex}`)
    } else {
      return edge.source === nodeId && (!handleIndex || edge.sourceHandle === `output-${handleIndex}`)
    }
  }).length
}

const canReduceInputCount = computed(() => {
  if (!selectedNode.value || selectedNode.value.data.type !== DeviceType.MANIFOLD) return true
  const currentCount = selectedNode.value.data.inputCount || 3
  if (currentCount <= 1) return false
  
  let allHaveConnections = true
  for (let i = 1; i <= currentCount; i++) {
    if (getNodeConnectionCount(selectedNode.value.id, 'input', i) === 0) {
      allHaveConnections = false
      break
    }
  }
  return !allHaveConnections
})

const canReduceOutputCount = computed(() => {
  if (!selectedNode.value || selectedNode.value.data.type !== DeviceType.MANIFOLD) return true
  const currentCount = selectedNode.value.data.outputCount || 3
  if (currentCount <= 1) return false
  
  let allHaveConnections = true
  for (let i = 1; i <= currentCount; i++) {
    if (getNodeConnectionCount(selectedNode.value.id, 'output', i) === 0) {
      allHaveConnections = false
      break
    }
  }
  return !allHaveConnections
})

const canIncreaseInputCount = computed(() => {
  if (!selectedNode.value || selectedNode.value.data.type !== DeviceType.MANIFOLD) return true
  const currentCount = selectedNode.value.data.inputCount || 3
  return currentCount < 8
})

const canIncreaseOutputCount = computed(() => {
  if (!selectedNode.value || selectedNode.value.data.type !== DeviceType.MANIFOLD) return true
  const currentCount = selectedNode.value.data.outputCount || 3
  return currentCount < 8
})

const isCustomComponent = computed(() => {
  // 检查是否是自定义组件或汇聚点
  return selectedNode.value?.data.type === DeviceType.MANIFOLD && 
         selectedNode.value?.data.icon && 
         (selectedNode.value.data.icon.endsWith('.svg') || 
          !Object.values(DeviceType).includes(selectedNode.value.data.type)) ||
         selectedNode.value?.data.type === 'junction'
})

const getDeviceIcon = (type: DeviceType | undefined) => {
  if (!type) return '📦'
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
  return iconMap[type] || '📦'
}

const nodeTypes = markRaw({
  default: DeviceNode,
  manifold: ManifoldNode
})

const coldSourceDevices = [
  { type: DeviceType.CHILLER, name: '冷水机组', icon: '❄️' },
  { type: DeviceType.COOLING_TOWER, name: '冷却塔', icon: '🌡️' },
  { type: DeviceType.HEAT_EXCHANGER, name: '板式换热器', icon: '🔄' }
]

const powerDevices = [
  { type: DeviceType.CHILLED_WATER_PUMP, name: '冷冻水泵', icon: '💧' },
  { type: DeviceType.COOLING_WATER_PUMP, name: '冷却水泵', icon: '🌊' },
  { type: DeviceType.MAKEUP_PUMP, name: '补水泵', icon: '🚿' }
]

const terminalDevices = [
  { type: DeviceType.FAN_COIL, name: '风机盘管', icon: '🌀' },
  { type: DeviceType.AIR_HANDLER, name: '空调机组', icon: '❄️🌀' },
  { type: DeviceType.FRESH_AIR_UNIT, name: '新风机组', icon: '🌬️' }
]

const auxiliaryDevices = [
  { type: DeviceType.WATER_DISTRIBUTOR, name: '分水器', icon: '🔄' },
  { type: DeviceType.WATER_COLLECTOR, name: '集水器', icon: '🔄' },
  { type: DeviceType.EXPANSION_TANK, name: '膨胀水箱', icon: '📦' },
  { type: DeviceType.MANIFOLD, name: '集管', icon: '📊' },
  { type: 'junction', name: '汇聚管', icon: '⭕' }
]

// 自定义组件相关
const customDevices = ref<any[]>([])
const customComponentDialogVisible = ref(false)
const customComponent = ref({
  name: '',
  icon: '📦',
  inputCount: 1,
  outputCount: 1,
  inputDirection: 'right',
  outputDirection: 'right'
})

// 工作区相关
const workspaces = ref<any[]>(JSON.parse(localStorage.getItem('workspaces') || '[]'))
const currentWorkspace = ref<string>(localStorage.getItem('currentWorkspace') || '')
const workspaceDialogVisible = ref(false)
const workspaceName = ref('')
const saveDialogVisible = ref(false)
const saveAsDialogVisible = ref(false)
const configName = ref('')

const availableIcons = [
  // 冷水机组
  '❄️🔧', '❄️🏭', '❄️📦',
  // 水泵
  '💧🔄', '💧⚙️', '💧🚿',
  // 冷却塔
  '🌡️💧🏗️', '💧🌡️', '🌊🌡️',
  // 电动阀门
  '🔐⚡', '🚿🔧', '🔄🔐',
  // 风机盘管
  '🌀💨', '🌀❄️', '❄️🌀',
  // 分集水器
  '🔄💧', '🛢️🔄', '💧🛢️',
  // 板式换热机组
  '🔄🌡️', '🌡️🔄', '💧🌡️🔄',
  // 其他设备
  '🌬️', '📊', '🔥', '🛢️', '📦'
]

const showCustomComponentDialog = () => {
  customComponent.value = {
    name: '',
    icon: '📦',
    inputCount: 1,
    outputCount: 1,
    inputDirection: 'right',
    outputDirection: 'right'
  }
  customComponentDialogVisible.value = true
}

const addCustomComponent = () => {
  if (customComponent.value.name) {
    const newCustomDevice = {
      id: `custom_${Date.now()}`,
      type: 'custom',
      name: customComponent.value.name,
      icon: customComponent.value.icon,
      inputCount: customComponent.value.inputCount,
      outputCount: customComponent.value.outputCount,
      inputDirection: customComponent.value.inputDirection,
      outputDirection: customComponent.value.outputDirection
    }
    customDevices.value.push(newCustomDevice)
    customComponentDialogVisible.value = false
  }
}

const onDragStart = (event: DragEvent, device: any) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/json', JSON.stringify(device))
    event.dataTransfer.effectAllowed = 'copy'
  }
}

const onDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

const onDrop = (event: DragEvent) => {
  event.preventDefault()
  const data = event.dataTransfer?.getData('application/json')
  if (!data) return
  
  const device = JSON.parse(data)
  
  const flowCanvas = document.querySelector('.flow-canvas')
  const rect = flowCanvas?.getBoundingClientRect()
  
  const position = project({
    x: event.clientX - (rect?.left || 0),
    y: event.clientY - (rect?.top || 0)
  })
  
  const nodeId = `${device.type}_${Date.now()}`
  let nodeType = 'default'
  if (device.type === DeviceType.MANIFOLD || device.type === 'custom' || device.type === 'junction') {
    nodeType = 'manifold' // 使用集管组件来显示汇聚点和自定义组件
  }
  
  const newNode: FlowNode = {
    id: nodeId,
    type: nodeType,
    position,
    data: {
      id: nodeId,
      type: device.type === 'custom' ? DeviceType.MANIFOLD : device.type,
      name: device.name,
      icon: device.icon,
      label: device.name,
      inputCount: device.inputCount || (device.type === 'junction' ? 1 : (device.type === DeviceType.MANIFOLD ? 3 : undefined)),
      outputCount: device.outputCount || (device.type === 'junction' ? 1 : (device.type === DeviceType.MANIFOLD ? 3 : undefined)),
      params: getDefaultParams(device.type === 'custom' || device.type === 'junction' ? DeviceType.MANIFOLD : device.type)
    }
  }
  
  flowNodes.value = [...flowNodes.value, newNode]
}

const onNodeClick = (event: any) => {
  selectedNode.value = event.node
  selectedEdge.value = null
}

const onNodeDragStop = (event: any) => {
  const nodeId = event.node.id
  updateEdgesForNode(nodeId)
}

const onNodeContextMenu = (event: any) => {
  event.event.preventDefault()
  selectedNode.value = event.node
  selectedEdge.value = null
  contextMenu.value = {
    visible: true,
    x: event.event.clientX,
    y: event.event.clientY,
    type: 'node'
  }
}

const onEdgeContextMenu = (event: any) => {
  event.event.preventDefault()
  selectedEdge.value = event.edge
  selectedNode.value = null
  contextMenu.value = {
    visible: true,
    x: event.event.clientX,
    y: event.event.clientY,
    type: 'edge'
  }
}

const onPaneContextMenu = (event: any) => {
  event.event.preventDefault()
  contextMenu.value = {
    visible: true,
    x: event.event.clientX,
    y: event.event.clientY,
    type: 'pane'
  }
}

const closeContextMenu = () => {
  contextMenu.value.visible = false
}

const onEdgeClick = (event: any) => {
  selectedEdge.value = event.edge
  selectedNode.value = null
}

const onPaneClick = () => {
  selectedNode.value = null
  selectedEdge.value = null
  contextMenu.value.visible = false
}

const deleteSelected = () => {
  if (selectedNode.value) {
    const nodeId = selectedNode.value.id
    flowNodes.value = flowNodes.value.filter(n => n.id !== nodeId)
    flowEdges.value = flowEdges.value.filter(e => 
      e.source !== nodeId && e.target !== nodeId
    )
    selectedNode.value = null
    
    const remainingEdges = flowEdges.value.map(edge => ({ ...edge }))
    flowEdges.value = []
    setTimeout(() => {
      flowEdges.value = remainingEdges
    }, 0)
  }
  if (selectedEdge.value) {
    flowEdges.value = flowEdges.value.filter(e => e.id !== selectedEdge.value?.id)
    selectedEdge.value = null
  }
}

onMounted(() => {
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteSelected()
    }
  })
})

const onNodeDataChange = () => {
  if (selectedNode.value) {
    const nodeId = selectedNode.value.id
    const newInputCount = selectedNode.value.data.inputCount || 1
    const newOutputCount = selectedNode.value.data.outputCount || 1
    const index = flowNodes.value.findIndex(n => n.id === nodeId)
    
    if (index !== -1) {
      const currentNode = flowNodes.value[index]
      
      // 保存与该节点相关的连接线
      const relatedEdges = flowEdges.value.filter(edge => 
        edge.source === nodeId || edge.target === nodeId
      )
      
      // 更新连接线的 handle
      const updatedEdges = relatedEdges.map(edge => {
        if (edge.target === nodeId && edge.targetHandle) {
          const handleNum = parseInt(edge.targetHandle.replace('input-', ''))
          if (handleNum > newInputCount) {
            return { ...edge, targetHandle: `input-${newInputCount}` }
          }
        }
        
        if (edge.source === nodeId && edge.sourceHandle) {
          const handleNum = parseInt(edge.sourceHandle.replace('output-', ''))
          if (handleNum > newOutputCount) {
            return { ...edge, sourceHandle: `output-${newOutputCount}` }
          }
        }
        
        return edge
      })
      
      // 从流中移除相关连接线
      flowEdges.value = flowEdges.value.filter(edge => 
        edge.source !== nodeId && edge.target !== nodeId
      )
      
      const updatedNode = { 
        ...currentNode, 
        data: { 
          ...currentNode.data,
          inputCount: newInputCount,
          outputCount: newOutputCount,
          name: selectedNode.value.data.name
        }
      }
      flowNodes.value[index] = updatedNode
      selectedNode.value = updatedNode
      flowNodes.value = [...flowNodes.value]
      
      // 等待节点尺寸更新完成后，重新添加连接线
      setTimeout(() => {
        flowEdges.value = [...flowEdges.value, ...updatedEdges]
      }, 100)
      
      // 强制 Vue Flow 重新计算布局 - 短暂修改节点位置然后恢复
      setTimeout(() => {
        const tempNode = { ...flowNodes.value[index] }
        tempNode.position = { ...tempNode.position, x: tempNode.position.x + 1 }
        flowNodes.value[index] = tempNode
        flowNodes.value = [...flowNodes.value]
        
        setTimeout(() => {
          tempNode.position = { ...tempNode.position, x: tempNode.position.x - 1 }
          flowNodes.value[index] = tempNode
          flowNodes.value = [...flowNodes.value]
        }, 10)
      }, 200)
    }
  }
}

const onConnect = (connection: any) => {
  console.log('Connection created:', connection)
  const newEdge: FlowEdge = {
    id: `edge_${Date.now()}`,
    source: connection.source,
    target: connection.target,
    sourceHandle: connection.sourceHandle,
    targetHandle: connection.targetHandle,
    data: {
      loop_type: LoopType.CHILLED_WATER,
      params: {
        diameter: 100,
        length: 10,
        resistance_coeff: 0.02,
        design_flow: 100
      }
    }
  }
  flowEdges.value = [...flowEdges.value, newEdge]
}

const getDefaultParams = (type: DeviceType): DeviceParams => {
  const paramsMap: Record<DeviceType, DeviceParams> = {
    [DeviceType.CHILLER]: {
      rated_power: 185,
      rated_cooling_capacity: 1160,
      cop_curve: [0.8, 0.9, 1.0, 0.95, 0.85],
      load_rate_range: [0.3, 1.0]
    },
    [DeviceType.COOLING_TOWER]: {
      rated_power: 15,
      rated_flow: 250,
      flow_range: [100, 250]
    },
    [DeviceType.HEAT_EXCHANGER]: {
      rated_power: 5,
      rated_flow: 200
    },
    [DeviceType.CHILLED_WATER_PUMP]: {
      rated_power: 37,
      rated_flow: 200,
      head_flow_curve: [40, 38, 35, 30, 25],
      flow_range: [50, 200]
    },
    [DeviceType.COOLING_WATER_PUMP]: {
      rated_power: 45,
      rated_flow: 250,
      head_flow_curve: [45, 42, 38, 32, 28],
      flow_range: [80, 250]
    },
    [DeviceType.MAKEUP_PUMP]: {
      rated_power: 7.5,
      rated_flow: 50,
      flow_range: [10, 50]
    },
    [DeviceType.FAN_COIL]: {
      rated_power: 0.5,
      rated_cooling_capacity: 2.5
    },
    [DeviceType.AIR_HANDLER]: {
      rated_power: 5,
      rated_cooling_capacity: 50
    },
    [DeviceType.FRESH_AIR_UNIT]: {
      rated_power: 3,
      rated_cooling_capacity: 30
    },
    [DeviceType.WATER_DISTRIBUTOR]: {
      diameter: 200
    },
    [DeviceType.WATER_COLLECTOR]: {
      diameter: 200
    },
    [DeviceType.EXPANSION_TANK]: {
      capacity: 500
    }
  }
  return paramsMap[type] || {}
}

const getParamLabel = (key: string) => {
  const labels: Record<string, string> = {
    rated_power: '额定功率 (kW)',
    rated_flow: '额定流量 (m³/h)',
    rated_cooling_capacity: '额定冷量 (kW)',
    cop_curve: 'COP 曲线',
    head_flow_curve: '扬程流量曲线',
    flow_range: '流量范围',
    load_rate_range: '负荷率范围',
    diameter: '管径 (mm)',
    length: '管长 (m)',
    resistance_coeff: '阻力系数',
    design_flow: '设计流量 (m³/h)',
    capacity: '容量 (L)'
  }
  return labels[key] || key
}

const exportConfig = () => {
  const config = {
    meta: {
      version: '1.0',
      system_name: '中央空调系统',
      system_type: 'chilled_water_system',
      create_time: new Date().toISOString()
    },
    global_params: {
      design_temp_diff: 5,
      rated_working_condition: 'standard'
    },
    nodes: flowNodes.value.map(n => ({
      id: n.data.id,
      type: n.data.type,
      name: n.data.name,
      icon: n.data.icon,
      inputCount: n.data.inputCount,
      outputCount: n.data.outputCount,
      position: n.position,
      params: n.data.params
    })),
    edges: flowEdges.value.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
      loop_type: e.data?.loop_type || LoopType.CHILLED_WATER,
      params: e.data?.params || {}
    }))
  }
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `空调系统配置_${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const importTemplate = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const target = e.target as HTMLInputElement
    if (target.files && target.files[0]) {
      const file = target.files[0]
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const result = e.target?.result as string
          const config = JSON.parse(result)
          
          // 验证配置文件格式
          if (!config.nodes || !config.edges) {
            ElMessage.error('配置文件格式错误，缺少必要字段')
            return
          }
          
          // 恢复节点
          const importedNodes: FlowNode[] = config.nodes.map((node: any) => ({
            id: node.id,
            type: node.type === DeviceType.MANIFOLD || node.type === 'custom' || node.type === 'junction' ? 'manifold' : 'default',
            position: node.position,
            data: {
              id: node.id,
              type: node.type,
              name: node.name,
              icon: node.icon,
              label: node.name,
              inputCount: node.inputCount,
              outputCount: node.outputCount,
              params: node.params
            }
          }))
          
          // 恢复连接
          const importedEdges: FlowEdge[] = config.edges.map((edge: any) => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
            data: {
              loop_type: edge.loop_type || LoopType.CHILLED_WATER,
              params: edge.params || {}
            }
          }))
          
          // 更新状态
          flowNodes.value = importedNodes
          flowEdges.value = importedEdges
          selectedNode.value = null
          selectedEdge.value = null
          
          ElMessage.success('配置文件导入成功')
        } catch (error) {
          ElMessage.error('导入失败：' + (error as Error).message)
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

const validateTopology = () => {
  console.log('拓扑校验')
}

// 工作区相关函数
const createWorkspace = () => {
  if (workspaceName.value) {
    const newWorkspace = {
      id: `workspace_${Date.now()}`,
      name: workspaceName.value,
      configs: []
    }
    workspaces.value.push(newWorkspace)
    localStorage.setItem('workspaces', JSON.stringify(workspaces.value))
    currentWorkspace.value = newWorkspace.id
    localStorage.setItem('currentWorkspace', newWorkspace.id)
    workspaceDialogVisible.value = false
    workspaceName.value = ''
    ElMessage.success('工作区创建成功')
  }
}

const switchWorkspace = (workspaceId: string) => {
  currentWorkspace.value = workspaceId
  localStorage.setItem('currentWorkspace', workspaceId)
  ElMessage.success('工作区切换成功')
}

const saveConfig = () => {
  if (!currentWorkspace.value) {
    ElMessage.warning('请先选择或创建工作区')
    return
  }
  
  const config = {
    id: `config_${Date.now()}`,
    name: configName.value || `配置_${new Date().toISOString().split('T')[0]}`,
    content: {
      meta: {
        version: '1.0',
        system_name: '中央空调系统',
        system_type: 'chilled_water_system',
        create_time: new Date().toISOString()
      },
      global_params: {
        design_temp_diff: 5,
        rated_working_condition: 'standard'
      },
      nodes: flowNodes.value.map(n => ({
        id: n.data.id,
        type: n.data.type,
        name: n.data.name,
        icon: n.data.icon,
        inputCount: n.data.inputCount,
        outputCount: n.data.outputCount,
        position: n.position,
        params: n.data.params
      })),
      edges: flowEdges.value.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
        loop_type: e.data?.loop_type || LoopType.CHILLED_WATER,
        params: e.data?.params || {}
      }))
    },
    timestamp: new Date().toISOString()
  }
  
  const workspaceIndex = workspaces.value.findIndex(w => w.id === currentWorkspace.value)
  if (workspaceIndex !== -1) {
    workspaces.value[workspaceIndex].configs.push(config)
    localStorage.setItem('workspaces', JSON.stringify(workspaces.value))
    saveDialogVisible.value = false
    configName.value = ''
    ElMessage.success('配置保存成功')
  }
}

const saveConfigAs = () => {
  saveAsDialogVisible.value = true
}

const loadConfig = (config: any) => {
  try {
    const importedNodes: FlowNode[] = config.content.nodes.map((node: any) => ({
      id: node.id,
      type: node.type === DeviceType.MANIFOLD || node.type === 'custom' || node.type === 'junction' ? 'manifold' : 'default',
      position: node.position,
      data: {
        id: node.id,
        type: node.type,
        name: node.name,
        icon: node.icon,
        label: node.name,
        inputCount: node.inputCount,
        outputCount: node.outputCount,
        params: node.params
      }
    }))
    
    const importedEdges: FlowEdge[] = config.content.edges.map((edge: any) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
      data: {
        loop_type: edge.loop_type || LoopType.CHILLED_WATER,
        params: edge.params || {}
      }
    }))
    
    flowNodes.value = importedNodes
    flowEdges.value = importedEdges
    selectedNode.value = null
    selectedEdge.value = null
    
    ElMessage.success('配置加载成功')
  } catch (error) {
    ElMessage.error('加载失败：' + (error as Error).message)
  }
}
</script>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.device-library {
  width: 200px;
  background-color: #f5f7fa;
  border-right: 1px solid #e4e7ed;
  padding: 16px;
  overflow-y: auto;
}

.device-library h2 {
  font-size: 16px;
  margin-bottom: 16px;
  color: #303133;
}

.device-category h3 {
  font-size: 14px;
  margin: 12px 0 8px;
  color: #606266;
}

.device-item {
  display: flex;
  align-items: center;
  padding: 8px;
  margin-bottom: 8px;
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: grab;
  transition: all 0.3s;
}

.device-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.add-custom-component-btn {
  width: 100%;
  margin-bottom: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.icon-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-preview {
  font-size: 20px;
  width: 30px;
  text-align: center;
}

.icon-preview.svg-icon {
  width: 24px;
  height: 24px;
}

.icon-label {
  font-size: 14px;
}

.selected-icon {
  font-size: 20px;
  margin-right: 8px;
  display: flex;
  align-items: center;
}

.selected-icon .svg-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.icon-select {
  width: 100%;
  position: relative;
}

.icon-select .el-input {
  position: relative;
}

.icon-select .el-input__inner {
  color: transparent !important;
  text-indent: -9999px;
  padding-left: 40px !important;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: clip;
  font-size: 0 !important;
  height: 32px;
  line-height: 32px;
}

.icon-select .el-input__inner::placeholder {
  color: #909399;
  text-indent: 0;
  font-size: 14px;
}

.icon-select .el-input__prefix {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  font-size: 20px;
  display: flex;
  align-items: center;
}

.icon-select .el-input__prefix .selected-icon {
  font-size: 20px;
  display: flex;
  align-items: center;
}

.icon-select .el-input__prefix .selected-icon .svg-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

/* 隐藏下拉选项中的文本，只显示图标 */
.icon-select-dropdown .el-select-dropdown__item {
  position: relative;
  overflow: hidden;
  text-indent: -9999px;
}

.icon-select-dropdown .el-select-dropdown__item .icon-option {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 10px;
  text-indent: 0;
}

.device-icon {
  font-size: 20px;
  margin-right: 8px;
  display: flex;
  align-items: center;
}

.device-icon .svg-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.device-name {
  font-size: 12px;
  color: #606266;
}

.canvas-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
}

.canvas-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #f5f7fa;
}

.canvas-header h2 {
  font-size: 16px;
  margin: 0;
  color: #303133;
}

.canvas-controls {
  display: flex;
  gap: 8px;
}

.flow-canvas {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 600px;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  min-width: 120px;
}

.context-menu-item {
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #606266;
}

.context-menu-item:hover {
  background: #f5f7fa;
  color: #409eff;
}

.limit-hint {
  font-size: 12px;
  color: #f56c6c;
  margin-top: 4px;
}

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
}

.device-node .device-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.device-node .device-name {
  font-size: 12px;
  color: #606266;
}

.property-panel {
  width: 300px;
  background-color: #f5f7fa;
  border-left: 1px solid #e4e7ed;
  padding: 16px;
  overflow-y: auto;
}

.property-panel h2 {
  font-size: 16px;
  margin-bottom: 16px;
  color: #303133;
}

.property-panel p {
  color: #909399;
  margin-top: 16px;
}
</style>
