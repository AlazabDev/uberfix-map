/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import AboutModal from './components/AboutModal';
import MapComponent from './components/MapComponent';
import ProfileComponent from './components/ProfileComponent';
import PromoHubComponent from './components/PromoHubComponent';
import NotificationCenterComponent from './components/NotificationCenterComponent';
import DeveloperSettingsComponent from './components/DeveloperSettingsComponent';
import SidebarComponent from './components/SidebarComponent';
import { 
  Loader2, Info, Home, ClipboardList, User, Menu, Sun, Moon, Bell, Sparkles, Settings, Gift,
  Wrench, MapPin, Search, SlidersHorizontal
} from 'lucide-react';

export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeOverridden, setThemeOverridden] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(true);
  
  // Navigation tabs state - supporting home, requests, profile, promos, notifications, developer
  const [currentTab, setCurrentTab] = useState<'home' | 'requests' | 'profile' | 'promos' | 'notifications' | 'developer'>('home');
  const [mapSubTab, setMapSubTab] = useState<'map' | 'bookings' | 'directory' | 'info'>('map');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Core Map states lifted for unified header
  const [selectedDistrict, setSelectedDistrict] = useState<string>('وسط القاهرة');
  const [activeTechsCount, setActiveTechsCount] = useState<number>(24);
  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);
  
  // Header scroll show/hide states
  const [showHeader, setShowHeader] = useState<boolean>(true);
  const lastScrollY = useRef<number>(0);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && typeof target.scrollTop === 'number') {
        const currentScrollTop = target.scrollTop;
        if (currentScrollTop > 60) {
          if (currentScrollTop > lastScrollY.current) {
            // Scrolling down - hide header
            setShowHeader(false);
          } else {
            // Scrolling up - show header
            setShowHeader(true);
          }
        } else {
          // At the top - show header
          showHeader(true);
        }
        lastScrollY.current = currentScrollTop;
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  useEffect(() => {
    checkApiKey();
    
    // Initialize theme from system preference
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(mediaQuery.matches);
    
    const handler = (e: MediaQueryListEvent) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener('change', handler);

    // Responsive default for sidebar
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }

    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const handleSetDarkMode = (isDark: boolean) => {
    setIsDarkMode(isDark);
    setThemeOverridden(true);
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const checkApiKey = async () => {
    try {
      const res = await fetch('/api/config');
      const data = await res.json();
      if (data.apiKey) {
        setApiKey(data.apiKey);
        return true;
      }
    } catch (error) {
      console.error('Error checking API key:', error);
    } finally {
      setChecking(false);
    }
    return false;
  };

  // Polling for API key if not present
  useEffect(() => {
    if (apiKey || checking) return;

    const interval = setInterval(async () => {
      const found = await checkApiKey();
      if (found) {
        clearInterval(interval);
      }
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [apiKey, checking]);

  const handleApiKeySubmit = async (key: string) => {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: key }),
    });

    if (res.ok) {
      setApiKey(key);
    } else {
      throw new Error('Failed to save key');
    }
  };

  const handleResetKey = async () => {
    await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: '' }),
    });
    setApiKey(null);
  };

  useEffect(() => {
    if (!apiKey) return;
    
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript && !existingScript.hasAttribute('key')) {
      existingScript.setAttribute('key', apiKey);
    }
  }, [apiKey]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors duration-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  // Helper to render active tab component
  const renderTabContent = () => {
    switch (currentTab) {
      case 'profile':
        return (
          <ProfileComponent 
            isDarkMode={isDarkMode} 
            setIsDarkMode={handleSetDarkMode} 
            userEmail="uberfixshop@gmail.com" 
          />
        );
      case 'promos':
        return (
          <PromoHubComponent isDarkMode={isDarkMode} />
        );
      case 'notifications':
        return (
          <NotificationCenterComponent />
        );
      case 'developer':
        return (
          <DeveloperSettingsComponent 
            handleResetKey={handleResetKey} 
            isDarkMode={isDarkMode} 
            setIsDarkMode={handleSetDarkMode} 
          />
        );
      case 'requests':
        return (
          <MapComponent 
            apiKey={apiKey!} 
            isDarkMode={isDarkMode} 
            setIsDarkMode={handleSetDarkMode}
            activeTabProp="bookings"
            setActiveTabProp={(tab) => {
              if (tab === 'bookings') {
                setCurrentTab('requests');
              } else {
                setCurrentTab('home');
                setMapSubTab(tab);
              }
            }}
            onDistrictChange={setSelectedDistrict}
            onStatsChange={setActiveTechsCount}
            isFiltersOpen={isFiltersOpen}
            setIsFiltersOpen={setIsFiltersOpen}
          />
        );
      case 'home':
      default:
        return (
          <MapComponent 
            apiKey={apiKey!} 
            isDarkMode={isDarkMode} 
            setIsDarkMode={handleSetDarkMode}
            activeTabProp={mapSubTab}
            setActiveTabProp={(tab) => {
              if (tab === 'bookings') {
                setCurrentTab('requests');
              } else {
                setCurrentTab('home');
                setMapSubTab(tab);
              }
            }}
            onDistrictChange={setSelectedDistrict}
            onStatsChange={setActiveTechsCount}
            isFiltersOpen={isFiltersOpen}
            setIsFiltersOpen={setIsFiltersOpen}
          />
        );
    }
  };


  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950 transition-colors duration-500">
      <AboutModal 
        isOpen={showAboutModal} 
        onClose={() => setShowAboutModal(false)} 
      />
      
      {/* Blue Top Info Banner */}
      <div className="bg-linear-to-r from-indigo-600 via-indigo-500 to-indigo-700 dark:from-indigo-950 dark:to-slate-950 text-white px-4 py-2.5 text-sm flex items-center justify-between z-50 shadow-xl border-b border-white/10">
        <div className="flex-1 text-center text-[11px] sm:text-sm font-bold tracking-wide">
          <span className="opacity-90">You can power this applet with a <a href="https://developers.google.com/maps/demo-key?utm_source=ai-studio&utm_medium=website&utm_campaign=FY26_Q1_maps-demo-key&utm_content=maps-demo-key_api-key-link" target="_blank" rel="noopener noreferrer" className="underline font-black text-white hover:text-indigo-200 transition-colors">Maps Demo Key</a> with usage and API limits or get a <a href="https://developers.google.com/maps/get-started?utm_source=ai-studio&utm_medium=website&utm_campaign=FY26_Q1_maps-demo-key&utm_content=maps-standard-key_api-key-link" target="_blank" rel="noopener noreferrer" className="underline font-black text-white hover:text-indigo-200 transition-colors">standard API Key</a> for all GMP APIs.
          </span>
        </div>
        <button 
          onClick={() => setShowAboutModal(true)}
          className="text-[10px] uppercase tracking-widest font-black bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all active:scale-95 ml-4 whitespace-nowrap border border-white/10 flex items-center gap-2"
        >
          <Info className="w-3.5 h-3.5" />
          About this applet
        </button>
      </div>

      {/* Brand Header Bar */}
      {apiKey && (
        <header 
          className={`bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 h-14 shrink-0 flex items-center justify-between px-4 z-40 transition-all duration-300`} 
          style={{ direction: 'rtl', marginTop: showHeader ? '0' : '-56px' }}
        >
          {/* Logo & Menu toggle */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="القائمة الجانبية"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>
            
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => { setCurrentTab('home'); setMapSubTab('map'); }}
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white font-black shadow-md shadow-indigo-500/10">
                <Wrench className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
                UberFix<span className="text-amber-500 font-extrabold text-xl">.</span>shop
              </span>
            </div>
          </div>

          {/* Sub-tabs for Home view when integrated */}
          {currentTab === 'home' && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/40 dark:border-slate-700/40 mx-2">
              <button
                onClick={() => setMapSubTab('map')}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer ${
                  mapSubTab === 'map' 
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                الخريطة 🗺️
              </button>
              <button
                onClick={() => setMapSubTab('directory')}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer ${
                  mapSubTab === 'directory' 
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                الأسطوات 🛠️
              </button>
              <button
                onClick={() => setMapSubTab('info')}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer ${
                  mapSubTab === 'info' 
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                المساعدة ❓
              </button>
            </div>
          )}

          {/* Quick Info district badge & Realtime stats */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-700">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                موقعك: {selectedDistrict}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>نشط الآن: {activeTechsCount} فني</span>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2.5">
            {/* Quick stats for Wallet balance */}
            <button 
              onClick={() => setCurrentTab('profile')}
              className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-100 dark:border-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <span className="text-[10px] font-bold text-slate-400">المحفظة:</span>
              <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 font-mono">٤٥٠ ج.م</span>
            </button>

            {/* Advanced Filters trigger button */}
            {currentTab === 'home' && (
              <button
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                  isFiltersOpen 
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
                }`}
                title="بحث متقدم وفلاتر"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}

            {/* Quick dark mode toggle button */}
            <button 
              onClick={() => handleSetDarkMode(!isDarkMode)}
              className="p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title={isDarkMode ? 'الوضع المضيء' : 'الوضع الداكن'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Notification bell button with visual red dot */}
            <button 
              onClick={() => setCurrentTab('notifications')}
              className="p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors relative cursor-pointer"
              title="الإشعارات"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            </button>
          </div>
        </header>
      )}

      {/* Main Page Layout Wrapper (Sidebar + Main Content Area) */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Dynamic Sidebar (Positioned to the right of content in RTL) */}
        {apiKey && (
          <SidebarComponent 
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            mapSubTab={mapSubTab}
            setMapSubTab={setMapSubTab}
          />
        )}

        {/* Content View Container */}
        <div className="flex-1 h-full relative overflow-hidden bg-slate-50 dark:bg-slate-950">
          {apiKey ? (
            renderTabContent()
          ) : !showAboutModal ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-50 dark:bg-slate-950">
              <div className="max-w-md space-y-6">
                <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mx-auto">
                  <Info className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">API Key Required</h2>
                <p className="text-slate-600 dark:text-slate-400">
                  To use the map, please provide a Google Maps API Key in the <span className="font-bold text-indigo-600 dark:text-indigo-400">Secrets</span> panel of AI Studio.
                </p>
                <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-sm text-left space-y-2">
                  <p className="font-bold text-slate-800 dark:text-slate-200">How to set it up:</p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-500 dark:text-slate-400">
                    <li><span className="font-semibold">Remix</span> this app</li>
                    <li>Open the <span className="font-semibold">Settings menu</span> and select the <span className="font-semibold">Secrets</span> tab</li>
                    <li>Add a new secret named <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">GOOGLE_MAPS_API_KEY</code></li>
                    <li>Paste your Google Maps API Key as the value</li>
                  </ol>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-2 italic">
                    The app will automatically detect the key and refresh once added.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950" />
          )}
        </div>
      </div>

      {/* FIXED BOTTOM NAVIGATION BAR - VISIBLE ON MOBILE ONLY FOR QUICK NAVIGATION */}
      {apiKey && (
        <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800/80 shadow-2xl h-16 shrink-0 flex items-center justify-around z-40 px-4">
          <button
            onClick={() => {
              setCurrentTab('home');
              setMapSubTab('map');
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer group transition-all ${
              currentTab === 'home' && mapSubTab === 'map' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <div className={`p-1 rounded-lg ${currentTab === 'home' && mapSubTab === 'map' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40'}`}>
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black">الرئيسية</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('requests');
              setMapSubTab('bookings');
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer group transition-all ${
              currentTab === 'requests' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <div className={`p-1 rounded-lg ${currentTab === 'requests' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40'}`}>
              <ClipboardList className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black">طلباتي</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('promos');
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer group transition-all ${
              currentTab === 'promos' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <div className={`p-1 rounded-lg ${currentTab === 'promos' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40'}`}>
              <Gift className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black">العروض</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('profile');
            }}
            className={`flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer group transition-all ${
              currentTab === 'profile' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <div className={`p-1 rounded-lg ${currentTab === 'profile' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'}`}>
              <User className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black">حسابي</span>
          </button>
        </div>
      )}
    </div>
  );
}

