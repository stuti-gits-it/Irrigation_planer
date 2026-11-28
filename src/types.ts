export type SoilType = 'Sandy' | 'Sandy Loam' | 'Loam' | 'Silt Loam' | 'Clay Loam' | 'Clay';

export type IrrigationMethod = 
  | 'Drip / Micro-irrigation' 
  | 'Center Pivot' 
  | 'Overhead Sprinkler' 
  | 'Subsurface Drip' 
  | 'Furrow / Flood';

export type GrowthStage = 
  | 'Germination / Seedling'
  | 'Vegetative Growth'
  | 'Flowering / Pollination'
  | 'Fruit / Grain Sizing'
  | 'Ripening / Maturation'
  | 'Post-Harvest Dormancy';

export type FieldStatus = 'Optimal' | 'Moisture Deficit' | 'Critically Dry' | 'Irrigating' | 'Maintenance';

export type ScheduleStatus = 'scheduled' | 'running' | 'completed' | 'cancelled' | 'delayed';

export type ExecutionQuality = 'optimal' | 'under_watered' | 'over_watered' | 'rain_interrupted';

export interface CropInfo {
  id: string;
  name: string;
  variety: string;
  category: 'Cereal' | 'Vegetable' | 'Fruit & Vineyard' | 'Tree Nut' | 'Forage';
  defaultKc: number; // Crop coefficient
  rootDepthCm: number;
  criticalMoistureMin: number; // %
  targetMoistureMax: number; // %
}

export interface Field {
  id: string;
  code: string;
  name: string;
  zone: string;
  areaAcres: number;
  cropId: string;
  cropName: string;
  cropVariety: string;
  cropStage: GrowthStage;
  soilType: SoilType;
  irrigationMethod: IrrigationMethod;
  currentMoisturePercent: number;
  targetMoisturePercent: number;
  flowRateM3PerHour: number;
  valveId: string;
  pumpStation: string;
  status: FieldStatus;
  lastIrrigatedDate: string;
  lastIrrigatedVolumeM3: number;
  gridX: number; // For interactive visual map
  gridY: number;
}

export interface IrrigationSchedule {
  id: string;
  fieldId: string;
  fieldName: string;
  cropName: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledStartTime: string; // HH:mm
  scheduledEndTime: string; // HH:mm
  durationMinutes: number;
  targetVolumeM3: number;
  targetDepthMm: number;
  irrigationMethod: IrrigationMethod;
  status: ScheduleStatus;
  priority: 'High' | 'Normal' | 'Low';
  createdBy: string;
  notes: string;
  weatherAdvice?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface IrrigationRecord {
  id: string;
  scheduleId?: string;
  fieldId: string;
  fieldName: string;
  cropName: string;
  executedDate: string;
  startTime: string;
  endTime: string;
  actualDurationMinutes: number;
  scheduledDurationMinutes: number;
  actualVolumeM3: number;
  targetVolumeM3: number;
  waterDepthMm: number;
  flowRateAvgM3H: number;
  moistureBeforePercent: number;
  moistureAfterPercent: number;
  energyKwh: number;
  operatorAdmin: string;
  valveStatusOk: boolean;
  executionQuality: ExecutionQuality;
  auditNotes: string;
  timestamp: string;
}

export interface WeatherDay {
  date: string;
  dayName: string;
  tempHighC: number;
  tempLowC: number;
  condition: 'Sunny' | 'Partly Cloudy' | 'Cloudy' | 'Showers' | 'Thunderstorm';
  rainMm: number;
  humidityPercent: number;
  windSpeedKmh: number;
  et0Mm: number; // Reference Evapotranspiration
}

export type UserRole = 'admin' | 'operator' | 'auditor';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  farmName: string;
  badge: string;
}

export interface AdminProfile {
  name: string;
  title: string;
  email: string;
  phone: string;
  emergencyPhone?: string;
  radioChannel?: string;
  officeLocation?: string;
  officeHours?: string;
  farmName: string;
  location: string;
  totalHectares: number;
  preferredUnits: 'Metric (m³ / mm)' | 'Imperial (Gallons / in)';
}

export type FeedbackCategory = 
  | 'Water Pressure & Flow'
  | 'Schedule & Timing'
  | 'Soil Saturation / Moisture'
  | 'Leak / Valve Maintenance'
  | 'General Suggestion / Compliment';

export type FeedbackStatus = 'Pending Review' | 'Acknowledged by Admin' | 'Resolved' | 'Scheduled for Maintenance';

export interface FarmerFeedback {
  id: string;
  farmerName: string;
  contactPhone?: string;
  contactEmail?: string;
  fieldCode: string;
  fieldName: string;
  cropName: string;
  category: FeedbackCategory;
  rating: number; // 1 to 5
  subject: string;
  message: string;
  submittedDate: string;
  status: FeedbackStatus;
  adminResponse?: string;
  adminResponseDate?: string;
}
