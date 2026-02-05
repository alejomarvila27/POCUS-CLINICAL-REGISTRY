
export interface PocusFormData {
  id: string; // Identificador único
  status: 'Incompleto' | 'Completado'; 
  
  // 1. Datos de Identificación
  patientName: string;
  documentNumber: string;
  episodeNumber: string;
  age: string;
  gender: 'Masculino' | 'Femenino' | '';
  examDateTime: string;

  // 2. Información Clínica Inicial
  painLaterality: 'Derecha' | 'Izquierda' | 'Bilateral' | '';
  painDurationHours: string;
  painIntensityEva: number;
  associatedSymptoms: string[];
  vitalSigns: {
    pa_systolic: string;
    pa_diastolic: string;
    fc: string;
    fr: string;
    temp: string;
    satO2: string;
  };

  // 3. Hallazgos Ecográficos POCUS
  renalVisualization: 'Ambos visibles' | 'Uno no visible' | 'No concluyente' | '';
  hydronephrosis: 'Ausente / Leve' | 'Moderada / Severa' | 'No visible' | 'No concluyente' | '';
  visibleStone: 'Sí' | 'No' | 'No calculable' | '';
  ureteralJet: 'Presente' | 'Ausente' | 'No evaluable' | '';
  bladder: 'Distendida' | 'Vacía' | 'No evaluable' | '';
  totalExamDuration: string;

  // 4. Paraclínicos y Estudios Complementarios
  serumCreatinine: string;
  urinalysis: 'Hematuria' | 'Leucocituria' | 'Normal' | '';
  urotcResult: 'Cálculo confirmado' | 'Negativo' | 'Diagnóstico alternativo' | '';
  urotcAlternativeDiagnosis: string;
  stoneSize: string;
  stoneLevels: string[];
  stoneCount: string;

  // 5. Evolución y Desenlaces
  clinicalResolution: 'Sí' | 'No' | 'En observación' | '';
  evaluatingPhysician: string;
  reconsultation7Days: 'Sí' | 'No' | 'No disponible' | '';
  urologicalIntervention: 'Sí' | 'No' | 'No aplica' | '';
  interventionType: string[];
  interventionTypeOther: string;

  // 6. Validación
  urgentologistName: string;
  validationDate: string;
  lastUpdated: string;
}

// Función para obtener la fecha y hora actual en formato compatible con datetime-local
export const getCurrentLocalDateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const createInitialFormData = (): PocusFormData => ({
  id: '',
  status: 'Incompleto',
  patientName: '',
  documentNumber: '',
  episodeNumber: '',
  age: '',
  gender: '',
  examDateTime: getCurrentLocalDateTime(),
  painLaterality: '',
  painDurationHours: '',
  painIntensityEva: 0,
  associatedSymptoms: [],
  vitalSigns: {
    pa_systolic: '',
    pa_diastolic: '',
    fc: '',
    fr: '',
    temp: '',
    satO2: '',
  },
  renalVisualization: '',
  hydronephrosis: '',
  visibleStone: '',
  ureteralJet: '',
  bladder: '',
  totalExamDuration: '',
  serumCreatinine: '',
  urinalysis: '',
  urotcResult: '',
  urotcAlternativeDiagnosis: '',
  stoneSize: '',
  stoneLevels: [],
  stoneCount: '',
  clinicalResolution: '',
  evaluatingPhysician: '',
  reconsultation7Days: '',
  urologicalIntervention: '',
  interventionType: [],
  interventionTypeOther: '',
  urgentologistName: '',
  validationDate: new Date().toISOString().split('T')[0],
  lastUpdated: '',
});
