
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Download, Save, PlusCircle, CheckCircle2, 
  Search, Database, CloudUpload, Lock, ShieldCheck, X,
  Activity, LogOut, Share2, User, RefreshCcw, Scan, Microscope, ClipboardCheck,
  Check, Copy, Smile, Meh, Frown
} from 'lucide-react';
import { PocusFormData, createInitialFormData } from './types';
import FormSection from './components/FormSection';
import InputField from './components/InputField';
import RadioGroup from './components/RadioGroup';
import CheckboxGroup from './components/CheckboxGroup';

const ADMIN_PIN = "0402";

const getPainEmoji = (val: number) => {
  if (val <= 2) return <Smile className="w-6 h-6 text-green-500 transition-colors" />;
  if (val <= 6) return <Meh className="w-6 h-6 text-amber-500 transition-colors" />;
  return <Frown className="w-6 h-6 text-red-500 transition-colors" />;
};

const App: React.FC = () => {
  const [formData, setFormData] = useState<PocusFormData>(createInitialFormData());
  const [savedEntries, setSavedEntries] = useState<PocusFormData[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'form' | 'history'>('form');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const qrUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href)}`;
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('pocus_entries');
    if (stored) {
      setSavedEntries(JSON.parse(stored));
    }
  }, []);

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof PocusFormData] as any),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const toggleArrayItem = (field: keyof PocusFormData, item: string) => {
    setFormData(prev => {
      let currentArr = [...(prev[field] as string[])];
      if (currentArr.includes(item)) {
        currentArr = currentArr.filter(i => i !== item);
      } else {
        currentArr.push(item);
      }
      return { ...prev, [field]: currentArr };
    });
  };

  const validateForm = (): boolean => {
    if (!formData.patientName || !formData.documentNumber || !formData.episodeNumber || !formData.age || !formData.gender || !formData.examDateTime) return false;
    const vs = formData.vitalSigns;
    if (!vs.pa_systolic || !vs.pa_diastolic || !vs.fc || !vs.fr || !vs.temp || !vs.satO2) return false;
    if (!formData.renalVisualization || !formData.hydronephrosis || !formData.visibleStone || !formData.totalExamDuration) return false;
    if (!formData.urgentologistName || !formData.evaluatingPhysician) return false;
    return true;
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      alert("Atención: Por favor complete los campos obligatorios (*).");
      return;
    }
    const entryToSave: PocusFormData = { 
      ...formData, 
      id: formData.id || `REC-${Date.now()}`,
      status: 'Completado',
      lastUpdated: new Date().toISOString()
    };

    let newEntries: PocusFormData[];
    const existingIndex = savedEntries.findIndex(e => e.id === entryToSave.id || (e.documentNumber === entryToSave.documentNumber && e.episodeNumber === entryToSave.episodeNumber));

    if (existingIndex >= 0) {
      newEntries = [...savedEntries];
      newEntries[existingIndex] = entryToSave;
    } else {
      newEntries = [...savedEntries, entryToSave];
    }

    setSavedEntries(newEntries);
    localStorage.setItem('pocus_entries', JSON.stringify(newEntries));
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData(createInitialFormData());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1500);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAuthorized(true);
      setShowPinModal(false);
      setView('history');
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const handleLogout = () => {
    if(confirm('¿Cerrar sesión administrativa?')) {
      setIsAuthorized(false);
      setView('form');
    }
  };

  const loadPatient = (entry: PocusFormData) => {
    setFormData(entry);
    setView('form');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerFilteredEntries = useMemo(() => {
    if (!searchQuery) return [];
    return savedEntries.filter(e => 
      e.documentNumber.includes(searchQuery) || 
      (e.patientName && e.patientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      e.episodeNumber.includes(searchQuery)
    );
  }, [searchQuery, savedEntries]);

  const exportToCSV = () => {
    if (!isAuthorized) {
      setShowPinModal(true);
      return;
    }
    if (savedEntries.length === 0) return;
    const headers = Object.keys(createInitialFormData());
    const csvRows = [
      headers.join(','),
      ...savedEntries.map(entry => {
        return headers.map(header => {
            let val = (entry as any)[header];
            if (typeof val === 'object' && !Array.isArray(val)) val = JSON.stringify(val);
            if (Array.isArray(val)) val = val.join('; ');
            return `"${String(val).replace(/"/g, '""')}"`;
        }).join(',');
      })
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `pocus_registry_export.csv`);
    link.click();
  };

  return (
    <div className="min-h-screen pb-12 bg-[#f8fafc] selection:bg-blue-100">
      {/* Modales */}
      {showPinModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#1e40af] p-7 text-white flex justify-between items-center">
              <h3 className="font-bold tracking-tight text-lg">Acceso Privado</h3>
              <button onClick={() => { setShowPinModal(false); setPinError(false); }} className="hover:bg-blue-700 p-2 rounded-full"><X /></button>
            </div>
            <form onSubmit={handlePinSubmit} className="p-10 space-y-8 text-center">
              <input
                type="password"
                maxLength={4}
                autoFocus
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => { setPinInput(e.target.value); setPinError(false); }}
                className={`w-full text-center text-5xl tracking-[0.4em] font-black py-6 bg-slate-50 border-2 rounded-[1.5rem] focus:outline-none transition-all ${pinError ? 'border-red-500 bg-red-50' : 'border-slate-100 focus:border-[#1e40af]'}`}
                placeholder="••••"
              />
              <button type="submit" className="w-full py-4 bg-[#1e40af] text-white rounded-[1.2rem] font-bold hover:bg-blue-900 transition-all">Validar</button>
            </form>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#1e40af] p-8 text-white text-center relative">
              <button onClick={() => setShowShareModal(false)} className="absolute top-6 right-6 p-2 bg-white/10 rounded-full"><X /></button>
              <h3 className="text-xl font-bold uppercase">Compartir Registro</h3>
            </div>
            <div className="p-10 space-y-8 flex flex-col items-center">
              <div className="p-6 bg-slate-50 rounded-[2rem] border-2 border-slate-100">
                <img src={qrUrl} alt="QR" className="w-48 h-48 mix-blend-multiply" />
              </div>
              <button 
                onClick={() => { navigator.clipboard.writeText(window.location.href); setIsCopied(true); setTimeout(() => setIsCopied(false), 2000); }}
                className={`w-full py-4 px-6 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all ${isCopied ? 'bg-green-600 text-white' : 'bg-slate-50 text-blue-800 border-2 border-slate-100 hover:bg-slate-100'}`}
              >
                {isCopied ? <Check /> : <Copy />}
                {isCopied ? 'Copiado' : 'Copiar Enlace'}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-[#1e40af] text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 cursor-pointer shrink-0" onClick={() => { setFormData(createInitialFormData()); setView('form'); }}>
            <div className="p-3 bg-white/10 rounded-2xl border border-white/5"><CloudUpload /></div>
            <h1 className="text-[18px] font-black tracking-widest leading-none uppercase hidden sm:block">POCUS REGISTRY</h1>
          </div>

          <div className="flex-1 max-w-md relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-white/40" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:bg-white/20 transition-all text-sm"
              placeholder="Buscar por cédula o nombre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {headerFilteredEntries.length > 0 && searchQuery && (
              <div className="absolute mt-2 w-full bg-white rounded-xl shadow-2xl border border-slate-100 text-slate-800 overflow-hidden z-[110] animate-in slide-in-from-top-2">
                {headerFilteredEntries.map(entry => (
                  <button
                    key={entry.id}
                    onClick={() => loadPatient(entry)}
                    className="w-full px-5 py-3 text-left hover:bg-blue-50 flex items-center justify-between border-b border-slate-50 last:border-0"
                  >
                    <div>
                      <p className="font-semibold text-sm">{entry.patientName || 'Paciente sin nombre'}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">DOC: {entry.documentNumber}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => view === 'form' ? (isAuthorized ? setView('history') : setShowPinModal(true)) : setView('form')} className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs shadow-md transition-all ${view === 'form' ? 'bg-blue-700 hover:bg-blue-600' : 'bg-white text-blue-800'}`}>
              {view === 'form' ? <Database className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
              <span>{view === 'form' ? 'Base Datos' : 'Registrar'}</span>
            </button>
            <button onClick={() => setShowShareModal(true)} className="p-2.5 bg-blue-700 hover:bg-blue-600 rounded-2xl shadow-md text-white transition-all"><Share2 className="w-4 h-4" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 mt-10">
        {view === 'history' ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-10 bg-white rounded-[2.5rem] border border-slate-100 gap-6">
               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3"><ShieldCheck className="text-green-600" /> Historial</h2>
               <button onClick={exportToCSV} className="px-8 py-3.5 bg-[#1e40af] text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl flex items-center gap-2 hover:bg-blue-900 transition-all"><Download className="w-4 h-4" /> Exportar para Excel</button>
            </div>
            <div className="grid gap-4">
              {savedEntries.map(entry => (
                <div key={entry.id} className="bg-white p-5 rounded-3xl shadow-sm border border-transparent hover:border-blue-100 transition-all cursor-pointer flex items-center justify-between" onClick={() => loadPatient(entry)}>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-50 rounded-2xl text-blue-600"><User /></div>
                    <div><h4 className="font-bold text-slate-800">{entry.patientName}</h4><p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">DOC: {entry.documentNumber} • {new Date(entry.lastUpdated || '').toLocaleDateString()}</p></div>
                  </div>
                </div>
              ))}
              {savedEntries.length === 0 && <div className="text-center py-20 text-slate-400 font-medium">No hay registros guardados localmente.</div>}
            </div>
            <button onClick={handleLogout} className="mt-8 px-10 py-4 bg-white text-red-600 rounded-2xl font-bold border border-red-100 w-full uppercase tracking-widest text-xs hover:bg-red-50 transition-all">Cerrar Sesión Administrativa</button>
          </div>
        ) : (
          <form onSubmit={handleSaveEntry} className="space-y-12 pb-20">
            {isSubmitted && <div className="bg-green-600 text-white px-8 py-4 rounded-2xl flex items-center gap-4 shadow-xl mb-6 animate-in zoom-in-95"><CheckCircle2 /><p className="font-bold text-lg">Sincronizado</p></div>}

            <FormSection title="Identificación" icon={<User />} iconColor="bg-blue-100 text-blue-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                <InputField label="Nombre del Paciente" value={formData.patientName} onChange={(v) => handleInputChange('patientName', v)} required />
                <InputField label="Cédula / Documento Identidad" value={formData.documentNumber} onChange={(v) => handleInputChange('documentNumber', v)} required />
                <InputField label="Número de Episodio" value={formData.episodeNumber} onChange={(v) => handleInputChange('episodeNumber', v)} required />
                <div className="grid grid-cols-2 gap-6">
                  <InputField label="Edad" value={formData.age} onChange={(v) => handleInputChange('age', v)} type="number" required />
                  <RadioGroup label="Sexo" options={['Masculino', 'Femenino']} selected={formData.gender} onSelect={(v) => handleInputChange('gender', v)} required />
                </div>
                <InputField label="Fecha y Hora de Evaluación" value={formData.examDateTime} onChange={(v) => handleInputChange('examDateTime', v)} type="datetime-local" className="col-span-1 md:col-span-2" required />
              </div>
            </FormSection>

            <FormSection title="Información clínica inicial" icon={<Activity />} iconColor="bg-red-100 text-red-600">
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <RadioGroup label="Localización del dolor" options={['Derecha', 'Izquierda', 'Bilateral']} selected={formData.painLaterality} onSelect={(v) => handleInputChange('painLaterality', v)} required />
                  <InputField label="Evolución del dolor (Horas)" value={formData.painDurationHours} onChange={(v) => handleInputChange('painDurationHours', v)} type="number" />
                </div>
                <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 space-y-4">
                  <label className="text-sm font-bold text-slate-700 flex justify-between items-center">
                    <span className="flex items-center gap-2">Intensidad del dolor (EVA) {getPainEmoji(formData.painIntensityEva)}</span>
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-xs font-black">{formData.painIntensityEva}/10</span>
                  </label>
                  <input type="range" min="0" max="10" value={formData.painIntensityEva} onChange={(e) => handleInputChange('painIntensityEva', parseInt(e.target.value))} className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#1e40af]" />
                </div>
                <CheckboxGroup label="Signos y síntomas clínicos" options={['Náuseas/Vómito', 'Hematuria', 'Fiebre', 'Ninguno']} selected={formData.associatedSymptoms} onToggle={(item) => toggleArrayItem('associatedSymptoms', item)} required />
                <div className="p-8 bg-white border border-slate-100 rounded-[2rem] shadow-sm">
                  <h4 className="text-[12px] font-black text-slate-500 uppercase tracking-widest mb-6">Signos vitales</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
                    <InputField label="PA Sist" value={formData.vitalSigns.pa_systolic} onChange={(v) => handleInputChange('vitalSigns.pa_systolic', v)} required />
                    <InputField label="PA Diast" value={formData.vitalSigns.pa_diastolic} onChange={(v) => handleInputChange('vitalSigns.pa_diastolic', v)} required />
                    <InputField label="FC" value={formData.vitalSigns.fc} onChange={(v) => handleInputChange('vitalSigns.fc', v)} required />
                    <InputField label="FR" value={formData.vitalSigns.fr} onChange={(v) => handleInputChange('vitalSigns.fr', v)} required />
                    <InputField label="T°" value={formData.vitalSigns.temp} onChange={(v) => handleInputChange('vitalSigns.temp', v)} required />
                    <InputField label="SatO2" value={formData.vitalSigns.satO2} onChange={(v) => handleInputChange('vitalSigns.satO2', v)} required />
                  </div>
                </div>
              </div>
            </FormSection>

            <FormSection title="Hallazgos ecográficos POCUS" icon={<Scan />} iconColor="bg-sky-100 text-sky-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
                <RadioGroup label="Visualización Renal" options={['Ambos visibles', 'Uno no visible', 'No concluyente']} selected={formData.renalVisualization} onSelect={(v) => handleInputChange('renalVisualization', v)} required />
                <RadioGroup label="Grado Hidronefrosis" options={['Ausente / Leve', 'Moderada / Severa', 'No visible', 'No concluyente']} selected={formData.hydronephrosis} onSelect={(v) => handleInputChange('hydronephrosis', v)} required />
                <RadioGroup label="Identificación Cálculo" options={['Sí', 'No', 'No calculable']} selected={formData.visibleStone} onSelect={(v) => handleInputChange('visibleStone', v)} required />
                <RadioGroup label="Jet ureteral bilateral (Doppler color)" options={['Presente', 'Ausente', 'No evaluable']} selected={formData.ureteralJet} onSelect={(v) => handleInputChange('ureteralJet', v)} />
                <RadioGroup label="Vejiga" options={['Distendida', 'Vacía', 'No evaluable']} selected={formData.bladder} onSelect={(v) => handleInputChange('bladder', v)} />
                <InputField label="Tiempo Total Examen (Min)" value={formData.totalExamDuration} onChange={(v) => handleInputChange('totalExamDuration', v)} type="number" required />
              </div>
            </FormSection>

            <FormSection title="Paraclínicos" icon={<Microscope />} iconColor="bg-purple-100 text-purple-600">
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InputField label="Creatinina Sérica (mg/dL)" value={formData.serumCreatinine} onChange={(v) => handleInputChange('serumCreatinine', v)} />
                  <RadioGroup label="Análisis de Orina" options={['Hematuria', 'Leucocituria', 'Normal']} selected={formData.urinalysis} onSelect={(v) => handleInputChange('urinalysis', v)} />
                </div>
                <div className="p-8 bg-purple-50/30 rounded-[2.5rem] border border-purple-100/50 space-y-8">
                  <RadioGroup label="Resultado de UROTC" options={['Cálculo confirmado', 'Negativo', 'Diagnóstico alternativo']} selected={formData.urotcResult} onSelect={(v) => handleInputChange('urotcResult', v)} />
                  {formData.urotcResult === 'Diagnóstico alternativo' && <InputField label="Especifique Hallazgo" value={formData.urotcAlternativeDiagnosis} onChange={(v) => handleInputChange('urotcAlternativeDiagnosis', v)} />}
                  {formData.urotcResult === 'Cálculo confirmado' && (
                    <div className="space-y-6 mt-4 p-6 bg-white rounded-2xl border border-purple-100 animate-in slide-in-from-top-2">
                      <InputField label="Tamaño del cálculo (mm)" value={formData.stoneSize} onChange={(v) => handleInputChange('stoneSize', v)} type="number" />
                      <CheckboxGroup label="Nivel del cálculo" options={['Proximal', 'Medio', 'Distal']} selected={formData.stoneLevels} onToggle={(item) => toggleArrayItem('stoneLevels', item)} />
                      {(formData.stoneLevels.length > 1) && (
                         <InputField label="Número de cálculos" value={formData.stoneCount} onChange={(v) => handleInputChange('stoneCount', v)} type="number" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </FormSection>

            <FormSection title="Evolución y seguimiento" icon={<RefreshCcw />} iconColor="bg-amber-100 text-amber-600">
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <RadioGroup label="Resolución del cuadro clínico" options={['Sí', 'No', 'En observación']} selected={formData.clinicalResolution} onSelect={(v) => handleInputChange('clinicalResolution', v)} />
                  <RadioGroup label="Reconsulta en igual o menor a 7 días" options={['Sí', 'No', 'No disponible']} selected={formData.reconsultation7Days} onSelect={(v) => handleInputChange('reconsultation7Days', v)} />
                  <RadioGroup label="Intervención Urológica" options={['Sí', 'No', 'No aplica']} selected={formData.urologicalIntervention} onSelect={(v) => handleInputChange('urologicalIntervention', v)} />
                </div>
                {formData.urologicalIntervention === 'Sí' && (
                  <div className="p-8 bg-amber-50/50 rounded-[2.5rem] border border-amber-100 space-y-8 animate-in slide-in-from-top-4">
                    <CheckboxGroup label="Tipo de Intervención" options={['Litotricia', 'Nefrostomía', 'Doble J.', 'Otra']} selected={formData.interventionType} onToggle={(item) => toggleArrayItem('interventionType', item)} />
                    {formData.interventionType.includes('Otra') && <InputField label="Especifique intervención" value={formData.interventionTypeOther} onChange={(v) => handleInputChange('interventionTypeOther', v)} />}
                  </div>
                )}
              </div>
            </FormSection>

            <FormSection title="Médicos" icon={<ClipboardCheck />} iconColor="bg-slate-100 text-slate-600">
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <InputField label="Médico Evaluador" value={formData.evaluatingPhysician} onChange={(v) => handleInputChange('evaluatingPhysician', v)} required />
                  <InputField label="Médico Urgenciólogo" value={formData.urgentologistName} onChange={(v) => handleInputChange('urgentologistName', v)} required />
                </div>
                <div className="mt-12 pt-10 border-t border-slate-100 flex items-center justify-end gap-8">
                  <button type="button" onClick={() => setFormData(createInitialFormData())} className="text-xs font-bold text-slate-400 uppercase tracking-widest px-6 py-3 hover:text-slate-600 transition-colors">Limpiar Formulario</button>
                  <button type="submit" className="px-16 py-5 bg-[#1e40af] text-white rounded-2xl font-bold shadow-2xl flex items-center gap-3 uppercase tracking-widest text-sm hover:bg-blue-900 transition-all active:scale-95"><Save /> Sincronizar Datos</button>
                </div>
              </div>
            </FormSection>
          </form>
        )}

        <footer className="mt-16 pb-20 pt-10 border-t border-slate-200">
          <div className="max-w-3xl mx-auto space-y-4 px-2">
            <p className="text-slate-400 text-[11px] leading-relaxed font-medium">
              <span className="font-bold text-slate-500">Nota:</span> Este formato hace parte del estudio “Impacto de la ecografía clínica (PoCUS) en la estratificación del riesgo en los pacientes con sospecha de primer episodio de cólico renal en un servicio de urgencias de alta complejidad”.
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed font-medium">
              Debe ser diligenciado únicamente por personal médico entrenado en POCUS.
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed font-medium italic">
              El registro aquí consignado constituye un documento clínico y de investigación, por lo que el firmante certifica la veracidad y confidencialidad de la información.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
