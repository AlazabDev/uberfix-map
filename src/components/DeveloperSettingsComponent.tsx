import React, { useState } from 'react';
import { Settings, Shield, Cpu, RefreshCw, Database, Terminal, Play, Check, Trash2, Sliders } from 'lucide-react';

interface DeveloperSettingsComponentProps {
  handleResetKey: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
}

export default function DeveloperSettingsComponent({ 
  handleResetKey, 
  isDarkMode, 
  setIsDarkMode 
}: DeveloperSettingsComponentProps) {
  const [useStrictSafety, setUseStrictSafety] = useState(true);
  const [mockGPSInterval, setMockGPSInterval] = useState(5); // seconds
  const [simulatingUpdate, setSimulatingUpdate] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [developerLogs, setDeveloperLogs] = useState<string[]>([
    '[SYSTEM] UberFix core engine loaded.',
    '[DATABASE] Firestore connections successfully verified.',
    '[GEOLOCATION] Tracking active for Cairo/Giza boundaries.'
  ]);

  const toggleStrictSafety = () => {
    setUseStrictSafety(!useStrictSafety);
    addLog(`[SECURITY] Safety parameters updated. Strict validation is now ${!useStrictSafety ? 'ON' : 'OFF'}`);
  };

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString('ar-EG');
    setDeveloperLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 10)]);
  };

  const simulateBookingUpdate = () => {
    if (simulatingUpdate) return;
    setSimulatingUpdate(true);
    addLog('[SIMULATION] Initiating live booking response test...');
    
    setTimeout(() => {
      addLog('[SIMULATION] Technician "صلاح الدين" status changed to IN_ROUTE.');
      addLog('[GEOLOCATION] Emulating GPS stream with 300ms intervals.');
      setSimulatingUpdate(false);
      setSuccessMessage('تمت محاكاة حجز فني صيانة بنجاح!');
      setTimeout(() => setSuccessMessage(''), 4000);
    }, 2500);
  };

  const clearCache = () => {
    localStorage.clear();
    addLog('[CLEANUP] LocalStorage cache cleared successfully.');
    alert('تم مسح ذاكرة التخزين المؤقت بالكامل!');
  };

  return (
    <div className="w-full h-full overflow-y-auto px-4 py-6 max-w-3xl mx-auto space-y-6 text-right" style={{ direction: 'rtl' }}>
      
      {/* Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600 animate-spin-slow" />
          <span>مركز تحكم النظام والتطوير المستمر</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">تعديل الإعدادات المتقدمة ومحاكاة عمليات الصيانة في القاهرة والجيزة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Toggleable Flags Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-2">
            <Sliders className="w-4 h-4 text-indigo-500" />
            <span>مفاتيح التطوير والتجريب</span>
          </h3>

          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-xs font-black text-slate-800 dark:text-white">نظام التحقق الآمن الصارم</label>
                <p className="text-[10px] text-slate-400">التحقق المزدوج من الأسطوات الموثقين فقط</p>
              </div>
              <button
                onClick={toggleStrictSafety}
                className={`w-11 h-6 rounded-full p-1 transition-colors outline-none ${
                  useStrictSafety ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  useStrictSafety ? '-translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-xs font-black text-slate-800 dark:text-white">الوضع الداكن النشط</label>
                <p className="text-[10px] text-slate-400">تفعيل وتعديل واجهة التطبيق المظلمة</p>
              </div>
              <button
                onClick={() => {
                  setIsDarkMode(!isDarkMode);
                  addLog(`[THEME] Layout switched to ${!isDarkMode ? 'DARK' : 'LIGHT'}`);
                }}
                className={`w-11 h-6 rounded-full p-1 transition-colors outline-none ${
                  isDarkMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  isDarkMode ? '-translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-black text-slate-400">معدل تحديث الموقع للفني (بالثواني)</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="2"
                  max="15"
                  value={mockGPSInterval}
                  onChange={(e) => {
                    setMockGPSInterval(Number(e.target.value));
                    addLog(`[GEOLOCATION] GPS polling frequency set to ${e.target.value}s`);
                  }}
                  className="flex-1 accent-indigo-600"
                />
                <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-300">{mockGPSInterval}ث</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Simulation Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-2">
              <Cpu className="w-4 h-4 text-emerald-500" />
              <span>محاكاة الحجز التفاعلي الفوري</span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              قم ببدء عملية محاكاة حية لاختبار تتبع الفني (الأسطى صلاح) على الخريطة ومراقبة تحركات سيارته مباشرة مع تحديثات الجيولكيشن الحية.
            </p>
          </div>

          <div className="space-y-3 pt-3">
            <button
              onClick={simulateBookingUpdate}
              disabled={simulatingUpdate}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>{simulatingUpdate ? 'جاري اختبار نظام الحجز... 📡' : 'بدء محاكاة حجز فوري للاختبار'}</span>
            </button>
            {successMessage && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold text-center">{successMessage}</p>
            )}
          </div>
        </div>
      </div>

      {/* Developer Log Console (Live CLI Terminal Feel) */}
      <div className="bg-slate-950 text-emerald-400 p-5 rounded-3xl border border-slate-800 shadow-inner font-mono text-xs space-y-3">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2 text-[10px] text-slate-500 font-black">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="mr-2 text-slate-400">لوحة تسجيل الفعاليات (Console Logs)</span>
          </div>
          <Terminal className="w-4 h-4" />
        </div>

        <div className="space-y-1 max-h-32 overflow-y-auto text-left" style={{ direction: 'ltr' }}>
          {developerLogs.map((log, i) => (
            <div key={i} className="hover:bg-slate-900 px-2 py-0.5 rounded transition-colors">
              {log}
            </div>
          ))}
        </div>
      </div>

      {/* Clean & Key Reset Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center md:text-right">
          <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5 justify-center md:justify-start">
            <Database className="w-4 h-4 text-rose-500" />
            <span>تنظيف الذاكرة وتعديل مفتاح الخرائط</span>
          </h4>
          <p className="text-xs text-slate-400">لأغراض التطوير وحل مشاكل التهيئة أو تغيير مفاتيح Google Maps</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={clearCache}
            className="px-4 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-300 text-xs font-black rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>مسح ذاكرة الكاش</span>
          </button>
          
          <button
            onClick={() => {
              if (confirm('هل أنت متأكد من رغبتك في إعادة تعيين وحذف مفتاح خرائط جوجل؟')) {
                handleResetKey();
              }
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl shadow-md transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>مسح مفتاح الخرائط API</span>
          </button>
        </div>
      </div>

    </div>
  );
}
