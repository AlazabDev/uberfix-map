import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, MapPin, CreditCard, Plus, Gift, ShieldCheck, 
  Settings, Check, Award, Compass, Bell, ArrowRight, Star, Heart
} from 'lucide-react';

interface ProfileComponentProps {
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
  userEmail: string;
}

export default function ProfileComponent({ isDarkMode, setIsDarkMode, userEmail }: ProfileComponentProps) {
  // Local profile states
  const [fullName, setFullName] = useState('أحمد مصطفى سليمان');
  const [phoneNumber, setPhoneNumber] = useState('+20 101 456 7890');
  const [selectedCity, setSelectedCity] = useState('وسط البلد - القاهرة');
  const [balance, setBalance] = useState(450); // EGP
  const [promoCode, setPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const savedName = localStorage.getItem('uberfix_user_name');
    const savedPhone = localStorage.getItem('uberfix_user_phone');
    const savedCity = localStorage.getItem('uberfix_user_city');
    const savedBalance = localStorage.getItem('uberfix_user_balance');
    
    if (savedName) setFullName(savedName);
    if (savedPhone) setPhoneNumber(savedPhone);
    if (savedCity) setSelectedCity(savedCity);
    if (savedBalance) setBalance(Number(savedBalance));
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('uberfix_user_name', fullName);
    localStorage.setItem('uberfix_user_phone', phoneNumber);
    localStorage.setItem('uberfix_user_city', selectedCity);
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'UBERFIX100') {
      const newBal = balance + 100;
      setBalance(newBal);
      localStorage.setItem('uberfix_user_balance', String(newBal));
      setPromoMessage('تمت إضافة 100 جنيه رصيد مجاني لحسابك! 🎉');
      setPromoCode('');
    } else if (code === 'WELCOME20') {
      setPromoMessage('كود فعال! خصم 20% على طلبك القادم.');
      setPromoCode('');
    } else {
      setPromoMessage('عذراً، هذا الكود غير صالح أو منتهي الصلاحية.');
    }
    setTimeout(() => setPromoMessage(''), 5000);
  };

  const handleAddFunds = () => {
    const amount = Number(prompt('أدخل المبلغ المراد شحنه بالمحفظة (جنيه مصري):', '200'));
    if (amount && !isNaN(amount) && amount > 0) {
      const newBal = balance + amount;
      setBalance(newBal);
      localStorage.setItem('uberfix_user_balance', String(newBal));
      alert(`تم شحن المحفظة بنجاح بمبلغ ${amount} جنيه مصري!`);
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto px-4 py-6 max-w-3xl mx-auto space-y-6 text-right" style={{ direction: 'rtl' }}>
      
      {/* Profile Header Block */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center text-white text-3xl font-black shadow-lg">
            {fullName.charAt(0)}
          </div>
          <div className="absolute -bottom-1 -left-1 bg-emerald-500 text-white p-1 rounded-full border-4 border-white dark:border-slate-900" title="حساب موثق">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="flex-1 space-y-2 text-center md:text-right">
          <div className="flex flex-col md:flex-row items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">{fullName}</h2>
            <span className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-black px-2.5 py-1 rounded-md">عميل مميز 💎</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{userEmail}</p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300 pt-1">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-amber-500" />
              <span>{selectedCity}</span>
            </div>
            <div className="flex items-center gap-1">
              <Award className="w-4 h-4 text-indigo-500" />
              <span>مستوى العضوية: برونزي</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Wallet and Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Wallet & Credits Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-850 pb-3">
              <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                <CreditCard className="w-5 h-5 text-indigo-600" />
                <span>محفظة أوبرفكس الإلكترونية</span>
              </h3>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black px-2 py-0.5 rounded-md">آمنة 100%</span>
            </div>

            <div className="p-5 bg-gradient-to-br from-slate-900 to-indigo-950 dark:from-slate-950 dark:to-slate-900 text-white rounded-2xl border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-x-12 -translate-y-12 pointer-events-none" />
              <div className="text-xs font-bold text-slate-400">الرصيد المتاح حالياً بالجنيه</div>
              <div className="text-3xl font-black font-mono tracking-tight mt-1 text-amber-400">
                {balance.toLocaleString('ar-EG')} <span className="text-xs font-black">ج.م</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-4 leading-relaxed">
                * يمكنك استخدام هذا الرصيد لدفع رسوم خدمات الصيانة الفورية للأستاذ أو الفني مباشرة من التطبيق.
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <button
              onClick={handleAddFunds}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-md shadow-indigo-500/10 active:scale-98 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>شحن رصيد المحفظة</span>
            </button>

            {/* Promo code form */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="أدخل كود الخصم أو الشحن..."
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 outline-none text-center tracking-wider focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black rounded-xl transition-all"
                >
                  تفعيل
                </button>
              </div>
              {promoMessage && (
                <p className="text-[11px] font-black text-center text-indigo-600 dark:text-indigo-400 animate-pulse">{promoMessage}</p>
              )}
              <div className="text-center">
                <span className="text-[10px] text-slate-400">جرب كود الترحيب المجاني: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-black text-indigo-600 dark:text-indigo-400">UBERFIX100</code> للحصول على 100 جنيه رصيد هدية!</span>
              </div>
            </form>
          </div>
        </div>

        {/* Edit Profile Form */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-850 pb-3 mb-4">
            <Settings className="w-5 h-5 text-indigo-600" />
            <span>بيانات الحساب وتعديل العنوان</span>
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500">الاسم بالكامل</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute top-3.5 right-3" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-bold border border-slate-100 dark:border-slate-700 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500">رقم الهاتف لتواصل الفنيين</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute top-3.5 right-3" />
                <input
                  type="text"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-bold font-mono border border-slate-100 dark:border-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 text-left"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500">منطقة السكن الحالية (القاهرة والجيزة)</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute top-3.5 right-3" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-bold border border-slate-100 dark:border-slate-700 outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="وسط البلد - القاهرة">وسط البلد - القاهرة (Downtown)</option>
                  <option value="المهندسين - الجيزة">المهندسين (Mohandessin)</option>
                  <option value="الدقي - الجيزة">الدقي (Dokki)</option>
                  <option value="مدينة نصر - القاهرة">مدينة نصر (Nasr City)</option>
                  <option value="مصر الجديدة - القاهرة">مصر الجديدة (Heliopolis)</option>
                  <option value="المعادي - القاهرة">المعادي (Maadi)</option>
                  <option value="التجمع الخامس - القاهرة الجديدة">التجمع الخامس (New Cairo)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-md shadow-indigo-500/10 active:scale-98 transition-all flex items-center justify-center gap-1.5"
            >
              {isSaved ? <Check className="w-4 h-4 text-emerald-300" /> : null}
              <span>{isSaved ? 'تم حفظ التعديلات بنجاح!' : 'حفظ التعديلات'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Trust & Support guidelines */}
      <div className="bg-slate-100/60 dark:bg-slate-900/60 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-black text-sm text-slate-900 dark:text-white">نظام التقييم والاعتماد من أوبرفكس</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            كل طلب تنجزه مع أحد خبراء الصيانة يحميه نظام التأمين الخاص بنا لمدة 30 يوماً كاملة. نحن نراقب باستمرار تقييم الأسطوات ومستوى الخدمة لضمان توفير أعلى مستويات الجودة والأمان في القاهرة والجيزة.
          </p>
        </div>
      </div>

    </div>
  );
}
