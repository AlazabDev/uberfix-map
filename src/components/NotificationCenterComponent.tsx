import React, { useState } from 'react';
import { Bell, Check, Trash2, ShieldCheck, Mail, Calendar, HelpCircle, Star, BadgeAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'booking' | 'system' | 'promo' | 'security';
}

export default function NotificationCenterComponent() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'تم قبول طلب الصيانة بنجاح! 🛠️',
      message: 'الأسطى تامر حسني (سباك بلاتيني) في طريقه إليك الآن. يمكنك تتبع موقعه الفعلي على الخريطة مباشرة.',
      time: 'منذ دقيقة واحدة',
      read: false,
      type: 'booking'
    },
    {
      id: '2',
      title: 'هدية ترحيبية بالرصيد! 🎉',
      message: 'تم تفعيل كود الخصم UBERFIX100 بنجاح وإضافة 100 جنيه رصيد مجاني لمحفظتك الإلكترونية للاستخدام الفوري.',
      time: 'منذ ساعة واحدة',
      read: false,
      type: 'promo'
    },
    {
      id: '3',
      title: 'حماية حسابك وتوثيقه 🔒',
      message: 'تم ربط رقم هاتفك وتأكيد عنوان السكن (وسط البلد - القاهرة). حسابك الآن موثق وتحت رعاية حماية أوبرفكس لـ 30 يوماً.',
      time: 'منذ يومين',
      read: true,
      type: 'security'
    },
    {
      id: '4',
      title: 'تحديث تطبيق أوبرفكس الفوري 🚀',
      message: 'قمنا بإضافة واجهة القائمة الجانبية المحدثة لتسهيل التنقل بين الخريطة، طلبات الصيانة، العروض، وحساب المحفظة.',
      time: 'منذ ٣ أيام',
      read: true,
      type: 'system'
    }
  ]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return <Calendar className="w-5 h-5 text-indigo-600" />;
      case 'promo':
        return <Star className="w-5 h-5 text-amber-500" />;
      case 'security':
        return <ShieldCheck className="w-5 h-5 text-emerald-500" />;
      default:
        return <Bell className="w-5 h-5 text-indigo-500" />;
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto px-4 py-6 max-w-3xl mx-auto space-y-6 text-right" style={{ direction: 'rtl' }}>
      
      {/* Header section */}
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-600 animate-swing" />
            <span>مركز التنبيهات والإشعارات</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">تابع تحديثات طلبات الصيانة والأسطوات لحظة بلحظة</p>
        </div>

        {notifications.some(n => !n.read) && (
          <button
            onClick={markAllRead}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black rounded-xl transition-all"
          >
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      {/* Notifications list */}
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {notifications.length > 0 ? (
            notifications.map(n => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className={`p-5 rounded-3xl border transition-all flex gap-4 ${
                  n.read 
                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/60 opacity-80' 
                    : 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-950/40'
                }`}
              >
                {/* Type Icon */}
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                  n.read ? 'bg-slate-100 dark:bg-slate-800' : 'bg-indigo-100 dark:bg-indigo-950'
                }`}>
                  {getIcon(n.type)}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      {n.title}
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse shrink-0" />
                      )}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">{n.message}</p>
                  
                  {/* Footer actions for notification */}
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      onClick={() => deleteNotification(n.id)}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                      title="حذف الإشعار"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-300">
                <Bell className="w-8 h-8" />
              </div>
              <p className="text-xs text-slate-400 font-bold">لا توجد إشعارات جديدة في صندوقك حالياً</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Maintenance alert panel */}
      <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-3xl flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
          <BadgeAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-black text-sm text-slate-900 dark:text-white">جدول صيانة شبكات القاهرة والجيزة</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
            يرجى العلم بأنه تم مد ساعات العمل لخدمات الصيانة الفورية للأعطال الطارئة في مناطق المعادي ومصر الجديدة لتغطية فترة الأعياد حتى الساعة ٢ صباحاً لضمان سلامة وراحة كافة عملاء أوبرفكس.
          </p>
        </div>
      </div>

    </div>
  );
}
