import React, { useState } from 'react';
import { Gift, Sparkles, AlertTriangle, Check, RotateCw, Heart, Award, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PromoHubComponentProps {
  isDarkMode: boolean;
}

export default function PromoHubComponent({ isDarkMode }: PromoHubComponentProps) {
  const [points, setPoints] = useState(350); // Loyalty points
  const [scratched, setScratched] = useState(false);
  const [scratchReward, setScratchReward] = useState('');
  const [spinDegree, setSpinDegree] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState('');
  const [redeemedCodes, setRedeemedCodes] = useState<string[]>([]);

  // Promo list
  const promos = [
    { code: 'UBERFIX100', desc: 'رصيد مجاني 100 جنيه مصري لكافة خدمات الصيانة الفورية.', value: '100 ج.م', type: 'رصيد مجاني' },
    { code: 'WELCOME20', desc: 'خصم 20% على أول طلب صيانة للأجهزة الكهربائية أو السباكة.', value: '20% خصم', type: 'كود ترحيبي' },
    { code: 'ESTA50', desc: 'خصم خاص 50 جنيه عند طلب الأسطى المصنف بلاتيني.', value: '50 ج.م', type: 'خصم أسطوات' },
  ];

  const handleScratch = () => {
    if (scratched) return;
    const rewards = [
      'خصم 15% على تصليح الغسالات! 🧺',
      '50 جنيه رصيد مجاني بمحفظتك! 💳',
      'توصيل مجاني لقطع الغيار الفنية! 🚚',
      'فحص مجاني للتكييف قبل الصيف! ❄️'
    ];
    const randomReward = rewards[Math.floor(Math.random() * rewards.length)];
    setScratchReward(randomReward);
    setScratched(true);
    
    // Add 100 points as bonus for participating
    setPoints(prev => prev + 50);
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSpinResult('');
    
    // Generate a random rotation between 1000 and 3000 degrees
    const extraDegree = Math.floor(Math.random() * 360) + 1440; 
    setSpinDegree(prev => prev + extraDegree);

    setTimeout(() => {
      setIsSpinning(false);
      const wheelRewards = [
        'خصم 5% إضافي 📉',
        '20 نقطة ولاء مجانية 🌟',
        'كوبون كاش باك 30 جنيه 🪙',
        'أنت فائز حقيقي! 🏆',
        'استشارة فنية مجانية بالهاتف 📞',
        'كوبون خصم 50% لأول غسيل تكييف 🌀'
      ];
      const randomResult = wheelRewards[Math.floor(Math.random() * wheelRewards.length)];
      setSpinResult(randomResult);
      
      if (randomResult.includes('نقطة')) {
        setPoints(prev => prev + 20);
      }
    }, 3500);
  };

  const redeemPoints = (cost: number, reward: string) => {
    if (points >= cost) {
      setPoints(prev => prev - cost);
      alert(`تهانينا! لقد قمت باستبدال النقاط بـ: ${reward}. تم إرسال الكوبون لبريدك الإلكتروني.`);
    } else {
      alert('عذراً، رصيد نقاط الولاء الخاص بك لا يكفي لهذا العرض حالياً.');
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto px-4 py-6 max-w-4xl mx-auto space-y-6 text-right" style={{ direction: 'rtl' }}>
      
      {/* Dynamic Header Block */}
      <div className="bg-gradient-to-tr from-amber-500 to-indigo-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-20 translate-x-20 pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>نظام مكافآت أوبرفكس المميز 🌟</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black">العروض، الخصومات ونقاط الولاء</h2>
          <p className="text-xs md:text-sm text-indigo-100 font-medium max-w-xl leading-relaxed">
            استكشف الخصومات الحصرية وعروض الصيانة الفورية للأجهزة والسباكة والكهرباء في القاهرة والجيزة. اجمع النقاط ووفر أكثر مع كل زيارة أسطى!
          </p>
          <div className="pt-2 flex items-center gap-3">
            <div className="bg-white text-indigo-950 px-4 py-2 rounded-2xl font-black text-sm shadow-md flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              <span>نقاط الولاء النشطة: <span className="font-mono text-amber-600">{points}</span> نقطة</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Lucky Scratch Card Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-50 dark:border-slate-800 pb-3">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-1.5">
              <Gift className="w-5 h-5 text-amber-500" />
              <span>امسح بطاقة الحظ اليومية 🏷️</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">امسح البطاقة بالضغط عليها للحصول على عرض عشوائي فوري!</p>
          </div>

          <div 
            onClick={handleScratch}
            className={`h-40 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
              scratched 
                ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400' 
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 dark:hover:bg-slate-750 border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            {scratched ? (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center p-4 space-y-2"
              >
                <div className="text-3xl">🎉</div>
                <div className="font-black text-sm">تهانينا! لقد حصلت على:</div>
                <div className="font-black text-lg text-indigo-600 dark:text-indigo-400">{scratchReward}</div>
                <div className="text-[10px] text-slate-400">تم تفعيل العرض تلقائياً لحسابك. +50 نقطة ولاء!</div>
              </motion.div>
            ) : (
              <div className="text-center p-4 space-y-2">
                <div className="text-3xl animate-bounce">🪙</div>
                <div className="font-black text-sm text-slate-700 dark:text-slate-300">اضغط هنا لكشط البطاقة</div>
                <div className="text-xs text-slate-400">فرصة واحدة مجانية كل 24 ساعة</div>
              </div>
            )}
          </div>
        </div>

        {/* Lucky Spin Wheel Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-50 dark:border-slate-800 pb-3">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-1.5">
              <RotateCw className={`w-5 h-5 text-indigo-500 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>عجلة الحظ الدوارة 🎡</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">أدر العجلة واربح رصيد، نقاط ولاء، أو كوبونات صيانة مذهلة!</p>
          </div>

          <div className="flex flex-col items-center justify-center gap-4">
            <div className="relative w-36 h-36">
              {/* Outer arrow marker */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 text-indigo-600 text-xl font-bold">▼</div>
              <motion.div
                animate={{ rotate: spinDegree }}
                transition={isSpinning ? { duration: 3.5, ease: [0.25, 1, 0.5, 1] } : { duration: 0 }}
                className="w-full h-full rounded-full border-4 border-indigo-600 bg-linear-to-tr from-indigo-500 via-amber-400 to-indigo-900 flex items-center justify-center shadow-lg relative overflow-hidden"
              >
                {/* Visual wheel segment dividing lines */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent pointer-events-none" />
                <div className="absolute w-full h-0.5 bg-indigo-600/50" />
                <div className="absolute h-full w-0.5 bg-indigo-600/50" />
                <div className="absolute w-full h-full rounded-full flex items-center justify-center font-black text-white text-xs z-10 pointer-events-none">
                  <div className="bg-slate-900/90 w-10 h-10 rounded-full border border-white flex items-center justify-center shadow-md">
                    🛠️
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="w-full text-center space-y-2">
              <button
                onClick={handleSpinWheel}
                disabled={isSpinning}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-black text-xs rounded-xl shadow-md shadow-indigo-500/10 transition-all flex items-center justify-center gap-2 mx-auto"
              >
                {isSpinning ? 'جاري دوران العجلة... 🌀' : 'أدر العجلة الآن! 🎡'}
              </button>

              <AnimatePresence>
                {spinResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl font-black text-xs inline-block"
                  >
                    حصلت على: {spinResult} 🎉
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Promos List Block */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-black text-base text-slate-900 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
          أكواد الخصم النشطة الفعالة حالياً 💳
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promos.map((p, i) => (
            <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200/40 dark:border-slate-700 flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md">{p.type}</span>
                  <span className="text-xs font-black text-amber-500 font-mono">{p.value}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-semibold pt-1">{p.desc}</p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <code className="flex-1 bg-slate-200 dark:bg-slate-950 font-black font-mono text-center text-xs py-1.5 rounded-lg text-slate-800 dark:text-slate-200 tracking-wider">
                  {p.code}
                </code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(p.code);
                    alert(`تم نسخ الكود ${p.code} بنجاح! الصقه في خانة تفعيل الكود بصفحة الحساب.`);
                  }}
                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] rounded-lg"
                >
                  نسخ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Store Loyalty Shop Block */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
        <div className="border-b border-slate-50 dark:border-slate-800 pb-3">
          <h3 className="font-black text-base text-slate-900 dark:text-white">متجر استبدال نقاط الولاء 🛒</h3>
          <p className="text-xs text-slate-400 mt-0.5">استخدم نقاط الولاء المجمعة من طلبات الصيانة لاستبدالها بهدايا وخصومات خيالية!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-black text-xs text-slate-800 dark:text-white">خصم 50% على صيانة السباكة بالكامل</h4>
              <p className="text-[10px] text-slate-400">تكلفة الاستبدال: <span className="font-black font-mono text-indigo-600 dark:text-indigo-400">300 نقطة</span></p>
            </div>
            <button
              onClick={() => redeemPoints(300, 'خصم 50% على صيانة السباكة')}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl"
            >
              استبدال
            </button>
          </div>

          <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-black text-xs text-slate-800 dark:text-white">رصيد إضافي 150 جنيه بالمحفظة مجاناً</h4>
              <p className="text-[10px] text-slate-400">تكلفة الاستبدال: <span className="font-black font-mono text-indigo-600 dark:text-indigo-400">500 نقطة</span></p>
            </div>
            <button
              onClick={() => redeemPoints(500, 'شحن رصيد بقيمة 150 جنيه')}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl"
            >
              استبدال
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
