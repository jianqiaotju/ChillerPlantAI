// 设备类型枚举
export enum DeviceType {
  // 冷源设备
  CHILLER = 'chiller',
  COOLING_TOWER = 'cooling_tower',
  HEAT_EXCHANGER = 'heat_exchanger',
  
  // 动力设备
  CHILLED_WATER_PUMP = 'chilled_water_pump',
  COOLING_WATER_PUMP = 'cooling_water_pump',
  MAKEUP_PUMP = 'makeup_pump',
  
  // 末端设备
  FAN_COIL = 'fan_coil',
  AIR_HANDLER = 'air_handler',
  FRESH_AIR_UNIT = 'fresh_air_unit',
  
  // 辅助设备
  WATER_DISTRIBUTOR = 'water_distributor',
  WATER_COLLECTOR = 'water_collector',
  EXPANSION_TANK = 'expansion_tank',
  MANIFOLD = 'manifold'
}

// 回路类型枚举
export enum LoopType {
  CHILLED_WATER = 'chilled_water',
  COOLING_WATER = 'cooling_water',
  HOT_WATER = 'hot_water'
}

// 设备参数接口
export interface DeviceParams {
  [key: string]: any;
  rated_power?: number;
  rated_flow?: number;
  rated_cooling_capacity?: number;
  cop_curve?: number[];
  head_flow_curve?: number[];
  flow_range?: number[];
  load_rate_range?: number[];
  diameter?: number;
  length?: number;
  resistance_coeff?: number;
  design_flow?: number;
}

// 设备接口
export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  icon?: string;
  description?: string;
  position: { x: number; y: number };
  params: DeviceParams;
}

// 连接接口
export interface Connection {
  id: string;
  source: string;
  target: string;
  loop_type: LoopType;
  params: DeviceParams;
}

// 配置文件接口
export interface Config {
  meta: {
    version: string;
    system_name: string;
    system_type: string;
    create_time: string;
  };
  global_params: {
    design_temp_diff: number;
    rated_working_condition: string;
  };
  nodes: Device[];
  edges: Connection[];
}