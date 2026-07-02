import React from 'react';
import { 
  Home, ClipboardList, User, Gift, Bell, Settings, 
  Menu, X, Sparkles, Wrench, Shield, ArrowLeft, ArrowRight, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  category: 'main' | 'offers' | 'admin';
  badge?: string;
  badgeColor?: string;
}

interface SidebarComponentProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: string;
  setCurrentTab: (tab: any) => void;
  mapSubTab: string;
  setMapSubTab: (tab: any) => void;
}

export default function SidebarComponent({
  isOpen,
  onClose,
  currentTab,
  setCurrentTab,
  mapSubTab,
  setMapSubTab
}: SidebarComponentProps) {
  
  // High-fidelity dynamic list of categories & navigation items
  const menuCategories = [
    {
      id: 'main',
      title: 'الرئيسية والخدمات 🛠️',
      items: [
        { 
          id: 'home-map', 
          label: 'خريطة الصيانة الفورية', 
          icon: Home, 
          badge: 'نشط',
          badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
          onClick: () => {
            setCurrentTab('home');
            setMapSubTab('map');
          }
        },
        { 
          id: 'requests', 
          label: 'طلباتي وجدول الزيارات', 
          icon: ClipboardList, 
          onClick: () => {
            setCurrentTab('requests');
            setMapSubTab('bookings');
          }
        },
        { 
          id: 'home-directory', 
          label: 'سجل أسطوات القاهرة والجزيرة', 
          icon: Wrench, 
          badge: 'جديد',
          badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
          onClick: () => {
            setCurrentTab('home');
            setMapSubTab('directory');
          }
        },
        { 
          id: 'home-help', 
          label: 'مركز المساعدة والدعم الفني', 
          icon: HelpCircle, 
          onClick: () => {
            setCurrentTab('home');
            setMapSubTab('info');
          }
        },
      ]
    },
    {
      id: 'offers',
      title: 'الهدايا والمكافآت 🎁',
      items: [
        { 
          id: 'promos', 
          label: 'العروض والخصومات اليومية', 
          icon: Gift, 
          badge: 'ألعاب',
          badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold',
          onClick: () => {
            setCurrentTab('promos');
          }
        },
        { 
          id: 'notifications', 
          label: 'مركز الإشعارات الفورية', 
          icon: Bell, 
          badge: '٢',
          badgeColor: 'bg-rose-500 text-white rounded-full px-1.5 min-w-[18px] text-center text-[9px] font-black',
          onClick: () => {
            setCurrentTab('notifications');
          }
        },
      ]
    },
    {
      id: 'admin',
      title: 'التحكم والمطور 💻',
      items: [
        { 
          id: 'profile', 
          label: 'إعدادات الملف الشخصي والمحفظة', 
          icon: User, 
          onClick: () => {
            setCurrentTab('profile');
          }
        },
        { 
          id: 'developer', 
          label: 'لوحة المطور والتطوير المستمر', 
          icon: Settings, 
          badge: 'PRO',
          badgeColor: 'bg-slate-900 dark:bg-indigo-950 text-white border border-white/10 px-1 text-[9px] font-black',
          onClick: () => {
            setCurrentTab('developer');
          }
        },
      ]
    }
  ];

  // Helper to find which sidebar button should be highlighted as active
  const isItemActive = (itemId: string) => {
    if (itemId === 'home-map') return currentTab === 'home' && mapSubTab === 'map';
    if (itemId === 'requests') return currentTab === 'requests';
    if (itemId === 'home-directory') return currentTab === 'home' && mapSubTab === 'directory';
    if (itemId === 'home-help') return currentTab === 'home' && mapSubTab === 'info';
    if (itemId === 'promos') return currentTab === 'promos';
    if (itemId === 'notifications') return currentTab === 'notifications';
    if (itemId === 'profile') return currentTab === 'profile';
    if (itemId === 'developer') return currentTab === 'developer';
    return false;
  };

  const handleItemClick = (onClickFn: () => void) => {
    onClickFn();
    // Auto close on mobile
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Drawer Overlay Background Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="lg:hidden fixed inset-0 bg-slate-950 z-40"
          />
        )}
      </AnimatePresence>

      {/* Dynamic Sidebar Container Box */}
      <motion.aside
        animate={{ 
          x: isOpen ? 0 : '100%',
          width: isOpen ? '280px' : '0px',
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className={`fixed lg:relative top-0 right-0 h-full bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800/80 z-50 flex flex-col shadow-2xl lg:shadow-none overflow-hidden select-none`}
        style={{ direction: 'rtl' }}
      >
        {/* Sidebar Header Block */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-500/15">
              🛠️
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">أوبرفكس</h1>
              <p className="text-[10px] text-slate-400 font-bold">صيانة فورية ذكية</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories and List Items Scroll Area */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {menuCategories.map((category) => (
            <div key={category.id} className="space-y-1.5">
              <h3 className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {category.title}
              </h3>
              
              <div className="space-y-0.5">
                {category.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item.id);
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.onClick)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs font-black flex items-center justify-between transition-all group ${
                        active 
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10' 
                          : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`p-1 rounded-lg ${
                          active ? 'bg-white/15' : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'
                        }`}>
                          <Icon className="w-4 h-4 shrink-0" />
                        </div>
                        <span>{item.label}</span>
                      </div>

                      {item.badge && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                          active ? 'bg-white/20 text-white' : item.badgeColor
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom developer support credit badge */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-center space-y-2">
          <div className="flex items-center justify-center gap-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 p-2.5 rounded-xl border border-indigo-500/10">
            <Shield className="w-4 h-4 shrink-0" />
            <span className="text-[10px] font-black leading-tight">تطبيق مرخص وآمن في القاهرة والجيزة</span>
          </div>
          <div className="text-[9px] text-slate-400 font-bold">
            أوبرفكس الإصدار v2.5.0 • تطوير مستمر 🚀
          </div>
        </div>
      </motion.aside>
    </>
  );
}
