import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Field, 
  IrrigationSchedule, 
  IrrigationRecord, 
  AdminProfile, 
  WeatherDay, 
  AuthUser, 
  UserRole,
  FarmerFeedback,
  FeedbackStatus
} from '../types';
import { 
  initialFields, 
  initialSchedules, 
  initialRecords, 
  initialAdminProfile, 
  weatherForecast,
  initialFarmerFeedbacks
} from '../data/initialData';

export const DEMO_USERS: Record<UserRole, AuthUser> = {
  admin: {
    id: 'user-admin-01',
    name: 'Marcus Sterling',
    email: 'marcus.sterling@valleyaqua.ag',
    role: 'admin',
    roleTitle: 'Chief Agronomist & Farm Admin',
    farmName: 'Verdant Horizon Agro-Ventures',
    badge: 'Certified Master Irrigator',
  },
  operator: {
    id: 'user-operator-02',
    name: 'Carlos Vega',
    email: 'carlos.vega@valleyaqua.ag',
    role: 'operator',
    roleTitle: 'Field Valve & Pump Operator',
    farmName: 'Verdant Horizon Agro-Ventures',
    badge: 'Field Technician L2',
  },
  auditor: {
    id: 'user-auditor-03',
    name: 'Dr. Sarah Jenkins',
    email: 'sarah.jenkins@basinwater.gov',
    role: 'auditor',
    roleTitle: 'Water Conservation Auditor',
    farmName: 'Tri-County Water Authority',
    badge: 'State Compliance Inspector',
  },
};

interface IrrigationContextType {
  fields: Field[];
  schedules: IrrigationSchedule[];
  records: IrrigationRecord[];
  adminProfile: AdminProfile;
  weather: WeatherDay[];

  // Authentication
  currentUser: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string, role?: UserRole) => boolean;
  loginAsDemoUser: (role: UserRole) => void;
  register: (name: string, email: string, role: UserRole, farmName: string) => void;
  logout: () => void;
  
  // Field operations
  updateField: (id: string, updates: Partial<Field>) => void;
  addField: (field: Omit<Field, 'id'>) => void;
  deleteField: (id: string) => void;
  updateFieldMoisture: (id: string, moisturePercent: number) => void;
  
  // Schedule operations
  addSchedule: (schedule: Omit<IrrigationSchedule, 'id'>) => IrrigationSchedule;
  updateSchedule: (id: string, updates: Partial<IrrigationSchedule>) => void;
  deleteSchedule: (id: string) => void;
  startIrrigation: (id: string) => void;
  completeIrrigationAndRecord: (
    scheduleId: string, 
    details: {
      actualDurationMinutes: number;
      actualVolumeM3: number;
      moistureBeforePercent: number;
      moistureAfterPercent: number;
      energyKwh?: number;
      auditNotes?: string;
      executionQuality?: 'optimal' | 'under_watered' | 'over_watered' | 'rain_interrupted';
    }
  ) => IrrigationRecord;

  // Record operations
  addManualRecord: (record: Omit<IrrigationRecord, 'id' | 'timestamp'>) => IrrigationRecord;
  deleteRecord: (id: string) => void;

  // Farmer Feedback operations
  feedbacks: FarmerFeedback[];
  addFeedback: (feedback: Omit<FarmerFeedback, 'id' | 'submittedDate' | 'status'>) => FarmerFeedback;
  updateFeedbackStatus: (id: string, status: FeedbackStatus, adminResponse?: string) => void;
  deleteFeedback: (id: string) => void;

  // Profile operations
  updateAdminProfile: (profile: Partial<AdminProfile>) => void;
  resetToDefaults: () => void;
}

const IrrigationContext = createContext<IrrigationContextType | undefined>(undefined);

const STORAGE_KEYS = {
  FIELDS: 'irrigation_planner_fields_v1',
  SCHEDULES: 'irrigation_planner_schedules_v1',
  RECORDS: 'irrigation_planner_records_v1',
  PROFILE: 'irrigation_planner_admin_v1',
  AUTH: 'irrigation_planner_auth_user_v1',
  FEEDBACKS: 'irrigation_planner_feedbacks_v1',
};

export const IrrigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH);
      return saved ? JSON.parse(saved) : DEMO_USERS.admin; // Default to admin for seamless initial experience
    } catch {
      return DEMO_USERS.admin;
    }
  });

  const [fields, setFields] = useState<Field[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FIELDS);
      return saved ? JSON.parse(saved) : initialFields;
    } catch {
      return initialFields;
    }
  });

  const [schedules, setSchedules] = useState<IrrigationSchedule[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SCHEDULES);
      return saved ? JSON.parse(saved) : initialSchedules;
    } catch {
      return initialSchedules;
    }
  });

  const [records, setRecords] = useState<IrrigationRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
      return saved ? JSON.parse(saved) : initialRecords;
    } catch {
      return initialRecords;
    }
  });

  const [adminProfile, setAdminProfile] = useState<AdminProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : initialAdminProfile;
    } catch {
      return initialAdminProfile;
    }
  });

  const [feedbacks, setFeedbacks] = useState<FarmerFeedback[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FEEDBACKS);
      return saved ? JSON.parse(saved) : initialFarmerFeedbacks;
    } catch {
      return initialFarmerFeedbacks;
    }
  });

  const [weather] = useState<WeatherDay[]>(weatherForecast);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FIELDS, JSON.stringify(fields));
    } catch (e) {
      console.error('Failed to save fields', e);
    }
  }, [fields]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
    } catch (e) {
      console.error('Failed to save schedules', e);
    }
  }, [schedules]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    } catch (e) {
      console.error('Failed to save records', e);
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(adminProfile));
    } catch (e) {
      console.error('Failed to save admin profile', e);
    }
  }, [adminProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(feedbacks));
    } catch (e) {
      console.error('Failed to save feedbacks', e);
    }
  }, [feedbacks]);

  // Field operations
  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const addField = (newFieldData: Omit<Field, 'id'>) => {
    const newField: Field = {
      ...newFieldData,
      id: `fld-${Date.now()}`,
    };
    setFields(prev => [...prev, newField]);
  };

  const deleteField = (id: string) => {
    setFields(prev => prev.filter(f => f.id !== id));
  };

  const updateFieldMoisture = (id: string, moisturePercent: number) => {
    setFields(prev => prev.map(f => {
      if (f.id !== id) return f;
      let status = f.status;
      if (moisturePercent < 40) status = 'Critically Dry';
      else if (moisturePercent < 55) status = 'Moisture Deficit';
      else if (status !== 'Irrigating') status = 'Optimal';
      return {
        ...f,
        currentMoisturePercent: moisturePercent,
        status,
      };
    }));
  };

  // Schedule operations
  const addSchedule = (scheduleData: Omit<IrrigationSchedule, 'id'>): IrrigationSchedule => {
    const newSchedule: IrrigationSchedule = {
      ...scheduleData,
      id: `sch-${Date.now()}`,
    };
    setSchedules(prev => [newSchedule, ...prev]);
    return newSchedule;
  };

  const updateSchedule = (id: string, updates: Partial<IrrigationSchedule>) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const startIrrigation = (id: string) => {
    const targetSchedule = schedules.find(s => s.id === id);
    if (!targetSchedule) return;

    setSchedules(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          status: 'running',
          startedAt: new Date().toISOString(),
        };
      }
      return s;
    }));

    // Update field status to Irrigating
    setFields(prev => prev.map(f => {
      if (f.id === targetSchedule.fieldId) {
        return { ...f, status: 'Irrigating' };
      }
      return f;
    }));
  };

  const completeIrrigationAndRecord = (
    scheduleId: string, 
    details: {
      actualDurationMinutes: number;
      actualVolumeM3: number;
      moistureBeforePercent: number;
      moistureAfterPercent: number;
      energyKwh?: number;
      auditNotes?: string;
      executionQuality?: 'optimal' | 'under_watered' | 'over_watered' | 'rain_interrupted';
    }
  ): IrrigationRecord => {
    const schedule = schedules.find(s => s.id === scheduleId);
    const targetField = schedule ? fields.find(f => f.id === schedule.fieldId) : undefined;
    const now = new Date();

    const newRecord: IrrigationRecord = {
      id: `REC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(records.length + 1).padStart(2, '0')}`,
      scheduleId,
      fieldId: schedule?.fieldId || 'unknown',
      fieldName: schedule?.fieldName || 'General Field',
      cropName: schedule?.cropName || targetField?.cropName || 'Mixed Crop',
      executedDate: now.toISOString().split('T')[0],
      startTime: schedule?.scheduledStartTime || '06:00',
      endTime: now.toTimeString().substring(0, 5),
      actualDurationMinutes: details.actualDurationMinutes,
      scheduledDurationMinutes: schedule?.durationMinutes || details.actualDurationMinutes,
      actualVolumeM3: details.actualVolumeM3,
      targetVolumeM3: schedule?.targetVolumeM3 || details.actualVolumeM3,
      waterDepthMm: +( (details.actualVolumeM3 * 1000) / ((targetField?.areaAcres || 20) * 4046.86) ).toFixed(1),
      flowRateAvgM3H: details.actualDurationMinutes > 0 ? +((details.actualVolumeM3 / (details.actualDurationMinutes / 60)).toFixed(1)) : 100,
      moistureBeforePercent: details.moistureBeforePercent,
      moistureAfterPercent: details.moistureAfterPercent,
      energyKwh: details.energyKwh || +(details.actualVolumeM3 * 0.22).toFixed(1),
      operatorAdmin: adminProfile.name,
      valveStatusOk: true,
      executionQuality: details.executionQuality || 'optimal',
      auditNotes: details.auditNotes || 'Scheduled cycle completed and verified by admin.',
      timestamp: now.toISOString(),
    };

    // 1. Add record
    setRecords(prev => [newRecord, ...prev]);

    // 2. Mark schedule completed
    if (scheduleId) {
      setSchedules(prev => prev.map(s => s.id === scheduleId ? { ...s, status: 'completed', completedAt: now.toISOString() } : s));
    }

    // 3. Update field moisture & status
    if (schedule?.fieldId) {
      setFields(prev => prev.map(f => {
        if (f.id === schedule.fieldId) {
          return {
            ...f,
            currentMoisturePercent: details.moistureAfterPercent,
            status: 'Optimal',
            lastIrrigatedDate: now.toISOString().split('T')[0],
            lastIrrigatedVolumeM3: details.actualVolumeM3,
          };
        }
        return f;
      }));
    }

    return newRecord;
  };

  const addManualRecord = (recordData: Omit<IrrigationRecord, 'id' | 'timestamp'>): IrrigationRecord => {
    const now = new Date();
    const newRecord: IrrigationRecord = {
      ...recordData,
      id: `REC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(records.length + 1).padStart(2, '0')}`,
      timestamp: now.toISOString(),
    };

    setRecords(prev => [newRecord, ...prev]);

    // Update field if matching
    if (recordData.fieldId) {
      setFields(prev => prev.map(f => {
        if (f.id === recordData.fieldId) {
          return {
            ...f,
            currentMoisturePercent: recordData.moistureAfterPercent,
            status: 'Optimal',
            lastIrrigatedDate: recordData.executedDate,
            lastIrrigatedVolumeM3: recordData.actualVolumeM3,
          };
        }
        return f;
      }));
    }

    return newRecord;
  };

  const deleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  const updateAdminProfile = (updates: Partial<AdminProfile>) => {
    setAdminProfile(prev => ({ ...prev, ...updates }));
  };

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.AUTH);
      }
    } catch (e) {
      console.error('Failed to save auth state', e);
    }
  }, [currentUser]);

  // Auth operations
  const login = (email: string, _password?: string, role?: UserRole): boolean => {
    // Check if matches any demo user
    const matchedDemo = Object.values(DEMO_USERS).find(u => u.email.toLowerCase() === email.toLowerCase());
    if (matchedDemo) {
      setCurrentUser(matchedDemo);
      return true;
    }

    // Otherwise create custom session
    const resolvedRole: UserRole = role || 'admin';
    const newUser: AuthUser = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      email,
      role: resolvedRole,
      roleTitle: resolvedRole === 'admin' ? 'Farm Irrigation Administrator' : resolvedRole === 'operator' ? 'Field Valve Operator' : 'Water District Auditor',
      farmName: adminProfile.farmName,
      badge: resolvedRole === 'admin' ? 'Master Controller' : 'Field Technician',
    };
    setCurrentUser(newUser);
    return true;
  };

  const loginAsDemoUser = (role: UserRole) => {
    setCurrentUser(DEMO_USERS[role]);
  };

  const register = (name: string, email: string, role: UserRole, farmName: string) => {
    const newUser: AuthUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      role,
      roleTitle: role === 'admin' ? 'Farm Irrigation Administrator' : role === 'operator' ? 'Field Valve Operator' : 'Water District Auditor',
      farmName: farmName || adminProfile.farmName,
      badge: role === 'admin' ? 'Chief Agronomist' : 'Field Operator',
    };
    setCurrentUser(newUser);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Farmer Feedback operations
  const addFeedback = (feedbackData: Omit<FarmerFeedback, 'id' | 'submittedDate' | 'status'>) => {
    const newFeedback: FarmerFeedback = {
      ...feedbackData,
      id: `fb-${Date.now()}`,
      submittedDate: new Date().toISOString().split('T')[0],
      status: 'Pending Review',
    };
    setFeedbacks(prev => [newFeedback, ...prev]);
    return newFeedback;
  };

  const updateFeedbackStatus = (id: string, status: FeedbackStatus, adminResponse?: string) => {
    setFeedbacks(prev => prev.map(f => {
      if (f.id !== id) return f;
      return {
        ...f,
        status,
        adminResponse: adminResponse !== undefined ? adminResponse : f.adminResponse,
        adminResponseDate: adminResponse ? new Date().toISOString().split('T')[0] : f.adminResponseDate,
      };
    }));
  };

  const deleteFeedback = (id: string) => {
    setFeedbacks(prev => prev.filter(f => f.id !== id));
  };

  const resetToDefaults = () => {
    setFields(initialFields);
    setSchedules(initialSchedules);
    setRecords(initialRecords);
    setAdminProfile(initialAdminProfile);
    setFeedbacks(initialFarmerFeedbacks);
    setCurrentUser(DEMO_USERS.admin);
    localStorage.removeItem(STORAGE_KEYS.FIELDS);
    localStorage.removeItem(STORAGE_KEYS.SCHEDULES);
    localStorage.removeItem(STORAGE_KEYS.RECORDS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    localStorage.removeItem(STORAGE_KEYS.FEEDBACKS);
  };

  return (
    <IrrigationContext.Provider
      value={{
        fields,
        schedules,
        records,
        adminProfile,
        weather,
        feedbacks,
        addFeedback,
        updateFeedbackStatus,
        deleteFeedback,
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        loginAsDemoUser,
        register,
        logout,
        updateField,
        addField,
        deleteField,
        updateFieldMoisture,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        startIrrigation,
        completeIrrigationAndRecord,
        addManualRecord,
        deleteRecord,
        updateAdminProfile,
        resetToDefaults,
      }}
    >
      {children}
    </IrrigationContext.Provider>
  );
};

export const useIrrigation = () => {
  const context = useContext(IrrigationContext);
  if (!context) {
    throw new Error('useIrrigation must be used within an IrrigationProvider');
  }
  return context;
};
