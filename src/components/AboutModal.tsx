import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Hammer, CheckCircle, Flame, X, Wrench, ShieldCheck, HelpCircle } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id="about-modal-container" className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 select-none font-sans">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-slate-100 dark:border-slate-800 relative z-10 custom-scrollbar text-right dir-rtl"
            style={{ direction: 'rtl' }}
          >
            {/* Close Button */}
            <button 
              id="close-about-modal"
              onClick={onClose}
              className="absolute top-5 left-5 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-10">
              {/* Header / Logo section */}
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-20 h-20 bg-linear-to-br from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700 rounded-3xl flex items-center justify-center mb-4 shadow-xl shadow-amber-500/20 animate-pulse">
                  <Wrench className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400">UberFix</span>
                  <span className="text-amber-500">.shop</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-md font-medium leading-relaxed">
                  المنصة الذكية الأولى لطلب خدمات الصيانة المعمارية الفورية عبر الخريطة. تواصل مع أقرب فني مهني معتمد بلمسة زر واحدة!
                </p>
                <div className="text-[11px] mt-1 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wide">
                  Quick On-Demand Architecture Maintenance
                </div>
              </div>

              {/* Main Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-right">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl mt-1 shrink-0">
                    <Hammer className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">تنوع الخدمات المعمارية</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      نوفر فنيين في السباكة، النجارة، الكهرباء، الدهانات، تركيب السيراميك، وصيانة الخزانات بأعلى جودة.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="p-2 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-xl mt-1 shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">محاكاة حية للطلب الفوري</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      عش تجربة تشبه تطبيقات التوصيل الشهيرة! راقب طلبك في الوقت الفعلي وتحرك الفني نحوك على الخريطة.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl mt-1 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">فنيين معتمدين وأسعار واضحة</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      نظام تقييم دقيق يعتمد على آراء العملاء لضمان الحرفية والأمان المطلق عند تلبية طلباتكم المنزلية.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="p-2 bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-xl mt-1 shrink-0">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">متاجر ومواد صيانة</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      تتكامل المنصة مع محلات بيع خامات السباكة والصيانة مثل (متاجر أبو عفيفي) لتسهيل شراء الخامات اللازمة.
                    </p>
                  </div>
                </div>
              </div>

              {/* API Key requirement context */}
              <div className="p-5 bg-linear-to-r from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-slate-900 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 mb-8">
                <h4 className="font-black text-amber-800 dark:text-amber-400 text-sm mb-2 flex items-center gap-1.5 justify-start">
                  <CheckCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  ملاحظة تشغيل الخريطة
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-right">
                  يعمل هذا التطبيق بكفاءة عالية باستخدام <b>مفتاح تجريبي مجاني لخرائط جوجل (Maps Demo Key)</b> وهو متاح لك مباشرة عبر الرابط في الشريط العلوي لتشغيل الخريطة ورؤية المحاكاة في القاهرة والجيزة.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  id="start-exploring-btn"
                  onClick={onClose}
                  className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black py-4 rounded-2xl transition-all hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-[0.98] text-lg tracking-tight shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  ابدأ الاستخدام الآن
                </button>
                
                <div className="text-center pt-1 flex items-center justify-center gap-4 text-xs">
                  <a
                    href="https://developers.google.com/maps/demo-key?utm_source=ai-studio&utm_medium=website&utm_campaign=FY26_Q1_maps-demo-key&utm_content=maps-demo-key_api-key-link" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                  >
                    الحصول على مفتاح تجريبي مجاني
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
