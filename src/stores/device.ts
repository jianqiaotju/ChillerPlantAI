import { defineStore } from 'pinia'
import { Device, Connection, Config, DeviceType, LoopType } from '../types'

interface DeviceState {
  devices: Device[]
  connections: Connection[]
  globalParams: {
    design_temp_diff: number
    rated_working_condition: string
  }
}

export const useDeviceStore = defineStore('device', {
  state: (): DeviceState => ({
    devices: [],
    connections: [],
    globalParams: {
      design_temp_diff: 5,
      rated_working_condition: 'standard'
    }
  }),

  actions: {
    addDevice(device: Partial<Device>) {
      const newDevice: Device = {
        id: device.id || `${device.type}_${Date.now()}`,
        type: device.type || DeviceType.CHILLER,
        name: device.name || '未命名设备',
        position: device.position || { x: 0, y: 0 },
        params: device.params || {}
      }
      this.devices.push(newDevice)
      return newDevice
    },

    updateDevice(id: string, updates: Partial<Device>) {
      const index = this.devices.findIndex(device => device.id === id)
      if (index !== -1) {
        this.devices[index] = { ...this.devices[index], ...updates }
      }
    },

    removeDevice(id: string) {
      this.devices = this.devices.filter(device => device.id !== id)
      this.connections = this.connections.filter(connection => 
        connection.source !== id && connection.target !== id
      )
    },

    addConnection(connection: Partial<Connection>) {
      const newConnection: Connection = {
        id: connection.id || `pipe_${Date.now()}`,
        source: connection.source || '',
        target: connection.target || '',
        loop_type: connection.loop_type || LoopType.CHILLED_WATER,
        params: connection.params || {}
      }
      this.connections.push(newConnection)
      return newConnection
    },

    updateConnection(id: string, updates: Partial<Connection>) {
      const index = this.connections.findIndex(connection => connection.id === id)
      if (index !== -1) {
        this.connections[index] = { ...this.connections[index], ...updates }
      }
    },

    removeConnection(id: string) {
      this.connections = this.connections.filter(connection => connection.id !== id)
    },

    exportConfig(): Config {
      return {
        meta: {
          version: '1.0',
          system_name: '中央空调系统',
          system_type: 'chilled_water_system',
          create_time: new Date().toISOString()
        },
        global_params: this.globalParams,
        nodes: this.devices,
        edges: this.connections
      }
    },

    importConfig(config: Config) {
      this.devices = config.nodes
      this.connections = config.edges
      this.globalParams = config.global_params
    }
  }
})