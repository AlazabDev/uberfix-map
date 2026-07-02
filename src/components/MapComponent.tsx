import React, { useState, useEffect, useRef, useMemo } from 'react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, useMap } from '@vis.gl/react-google-maps';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wrench, MapPin, Star, Search, Compass, Phone, Clock, SlidersHorizontal, 
  Sparkles, Bell, Play, Check, Truck, User, ShoppingBag, AlertCircle, 
  Moon, Sun, Menu, X, Hammer, Zap, Paintbrush, Layers, Droplet, Send, CheckCircle2,
  Info, Navigation, HelpCircle, ArrowLeft, PhoneCall, CheckCircle, ShieldCheck,
  Calendar, StarHalf, FileText, ChevronRight, CheckSquare, MessageSquare, Plus, Activity
} from 'lucide-react';

import { 
  db, 
  getBookingsFromDb, 
  createBookingInDb, 
  updateBookingStatusInDb, 
  getTechniciansFromDb, 
  seedTechniciansIfEmpty, 
  Booking, 
  DbTechnician 
} from '../lib/firebase';

// Helper Component to render tracking route on Google Maps
function Polyline({ path, options }: { path: { lat: number; lng: number }[]; options?: any }) {
  const map = useMap();
  const polylineRef = useRef<any>(null);

  useEffect(() => {
    if (!map) return;
    
    const polyline = new google.maps.Polyline({
      path,
      map,
      ...options
    });
    
    polylineRef.current = polyline;
    
    return () => {
      polyline.setMap(null);
    };
  }, [map]);

  useEffect(() => {
    if (polylineRef.current) {
      polylineRef.current.setPath(path);
    }
  }, [path]);

  useEffect(() => {
    if (polylineRef.current && options) {
      polylineRef.current.setOptions(options);
    }
  }, [options]);

  return null;
}

interface MapComponentProps {
  apiKey: string;
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
  activeTabProp?: 'map' | 'bookings' | 'directory' | 'info';
  setActiveTabProp?: (tab: 'map' | 'bookings' | 'directory' | 'info') => void;
  onDistrictChange?: (district: string) => void;
  onStatsChange?: (count: number) => void;
  isFiltersOpen?: boolean;
  setIsFiltersOpen?: (open: boolean) => void;
}

// CAIRO NEIGHBORHOODS TO INSTANTLY NAVIGATE
const CAIRO_NEIGHBORHOODS = [
  { name: 'وسط البلد - القاهرة (Downtown)', lat: 30.0444, lng: 31.2357 },
  { name: 'المهندسين (Mohandessin)', lat: 30.0561, lng: 31.1982 },
  { name: 'الدقي (Dokki)', lat: 30.0395, lng: 31.2115 },
  { name: 'مدينة نصر (Nasr City)', lat: 30.0566, lng: 31.3301 },
  { name: 'مصر الجديدة (Heliopolis)', lat: 30.0911, lng: 31.3235 },
  { name: 'المعادي (Maadi)', lat: 29.9602, lng: 31.2569 },
  { name: 'الجيزة (Giza Center)', lat: 30.0131, lng: 31.2089 },
  { name: 'إمبابة (Imbaba)', lat: 30.0763, lng: 31.2085 },
  { name: 'المقطم (Mokattam)', lat: 30.0195, lng: 31.2721 },
  { name: 'التجمع الخامس (New Cairo)', lat: 30.0066, lng: 31.4815 },
];

// MAINTENANCE CATEGORIES IN ARABIC & ENGLISH
interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: React.ComponentType<any>;
  color: string;
}

const CATEGORIES: Category[] = [
  { id: 'all', nameAr: 'الكل', nameEn: 'All', icon: Sparkles, color: 'from-amber-500 to-amber-600' },
  { id: 'plumber', nameAr: 'سباكة', nameEn: 'Plumbing', icon: Droplet, color: 'from-blue-500 to-blue-600' },
  { id: 'carpenter', nameAr: 'نجارة', nameEn: 'Carpentry', icon: Hammer, color: 'from-orange-500 to-orange-600' },
  { id: 'electrician', nameAr: 'كهرباء', nameEn: 'Electricity', icon: Zap, color: 'from-yellow-500 to-yellow-600' },
  { id: 'painter', nameAr: 'دهانات ونقاشة', nameEn: 'Painting', icon: Paintbrush, color: 'from-purple-500 to-purple-600' },
  { id: 'tile', nameAr: 'بلاط وسيراميك', nameEn: 'Tiling', icon: Layers, color: 'from-teal-500 to-teal-600' },
  { id: 'tank', nameAr: 'صيانة خزانات', nameEn: 'Tanks', icon: Wrench, color: 'from-cyan-500 to-cyan-600' },
  { id: 'store', nameAr: 'محلات الصيانة', nameEn: 'Supplies Stores', icon: ShoppingBag, color: 'from-indigo-500 to-indigo-600' },
];

const INITIAL_TECHNICIANS: DbTechnician[] = [
  {
    id: 'tech_1',
    nameAr: 'محمود سعد',
    nameEn: 'Mahmoud Saad',
    titleAr: 'اسطي نجار أبواب ومطابخ',
    titleEn: 'Master Carpenter',
    category: 'carpenter',
    rating: 5.0,
    reviewsCount: 124,
    statusAr: 'متاح الآن',
    statusEn: 'Available Now',
    statusType: 'available',
    phone: '+20 100 234 5678',
    lat: 30.0395,
    lng: 31.2115, // Dokki
    avatarUrl: 'https://images.unsplash.com/photo-1540569014015 -19a7be504e3a?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'tech_2',
    nameAr: 'أحمد حسين',
    nameEn: 'Ahmed Hussein',
    titleAr: 'فني سباك تركيبات وصيانة',
    titleEn: 'Plumber Technician',
    category: 'plumber',
    rating: 5.0,
    reviewsCount: 98,
    statusAr: 'متاح بعد 40 دقيقة',
    statusEn: 'Available in 40 mins',
    statusType: 'soon',
    phone: '+20 111 876 5432',
    lat: 30.0561,
    lng: 31.1982, // Mohandessin
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'tech_3',
    nameAr: 'حسن علي',
    nameEn: 'Hassan Ali',
    titleAr: 'كهربائي منازل وتوصيلات',
    titleEn: 'Residential Electrician',
    category: 'electrician',
    rating: 4.9,
    reviewsCount: 156,
    statusAr: 'متاح الآن',
    statusEn: 'Available Now',
    statusType: 'available',
    phone: '+20 122 345 6789',
    lat: 30.0131,
    lng: 31.2089, // Giza Center
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'tech_4',
    nameAr: 'ياسر سمير',
    nameEn: 'Yasser Samir',
    titleAr: 'معلم دهانات ونقاشة وديكورات',
    titleEn: 'Painting & Decoration Master',
    category: 'painter',
    rating: 4.8,
    reviewsCount: 84,
    statusAr: 'مشغول اليوم',
    statusEn: 'Busy Today',
    statusType: 'busy',
    phone: '+20 155 765 4321',
    lat: 30.0543,
    lng: 31.2131, // Agouza
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'tech_5',
    nameAr: 'إبراهيم خليل',
    nameEn: 'Ibrahim Khalil',
    titleAr: 'معلم تركيب بلاط ورخام وسيراميك',
    titleEn: 'Tiling & Ceramic Installer',
    category: 'tile',
    rating: 4.9,
    reviewsCount: 71,
    statusAr: 'متاح الآن',
    statusEn: 'Available Now',
    statusType: 'available',
    phone: '+20 106 555 4443',
    lat: 30.0763,
    lng: 31.2085, // Imbaba
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'tech_6',
    nameAr: 'سعد المقطم',
    nameEn: 'Saad Mokattam',
    titleAr: 'فني صيانة وعزل خزانات المياه',
    titleEn: 'Water Tank Maintenance',
    category: 'tank',
    rating: 4.7,
    reviewsCount: 42,
    statusAr: 'متاح الآن',
    statusEn: 'Available Now',
    statusType: 'available',
    phone: '+20 114 999 8887',
    lat: 30.0195,
    lng: 31.2721, // Mokattam
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
  },
  {
    id: 'store_1',
    nameAr: 'معرض أبو عفيفي لخدمات ومواد السباكة',
    nameEn: 'Abu Afifi Plumbing & Materials Store',
    titleAr: 'توفير جميع خامات السباكة والصيانة بأسعار مخفضة',
    titleEn: 'Plumbing & Building Materials',
    category: 'store',
    rating: 5.0,
    reviewsCount: 310,
    statusAr: 'مفتوح الآن',
    statusEn: 'Open Now',
    statusType: 'available',
    phone: '+20 2 2795 4321',
    lat: 30.0475,
    lng: 31.2335, // Downtown/Tahrir Area
    avatarUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&q=80&w=120',
    isStore: true,
  },
  {
    id: 'store_2',
    nameAr: 'محل الأصدقاء للدهانات والمستلزمات',
    nameEn: 'Al-Asdeqaa Painting & Supplies',
    titleAr: 'كل ما تحتاجه للدهانات، النجارة ومواد التشطيب',
    titleEn: 'Carpentry & Decoration Supplies',
    category: 'store',
    rating: 4.6,
    reviewsCount: 52,
    statusAr: 'مفتوح الآن',
    statusEn: 'Open Now',
    statusType: 'available',
    phone: '+20 2 2401 9876',
    lat: 30.0566,
    lng: 31.3301, // Nasr City
    avatarUrl: 'https://images.unsplash.com/photo-1513829096999-4978602297a7?auto=format&fit=crop&q=80&w=120',
    isStore: true,
  }
];

// Haversine formula to compute dynamic distances
function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  return Number(d.toFixed(1));
}

export default function MapComponent({ 
  apiKey, 
  isDarkMode, 
  setIsDarkMode,
  activeTabProp,
  setActiveTabProp,
  onDistrictChange,
  onStatsChange,
  isFiltersOpen: isFiltersOpenProp,
  setIsFiltersOpen: setIsFiltersOpenProp
}: MapComponentProps) {
  const [activeTab, setActiveTab] = useState<'map' | 'bookings' | 'directory' | 'info'>(activeTabProp || 'map');

  useEffect(() => {
    if (activeTabProp) {
      setActiveTab(activeTabProp);
    }
  }, [activeTabProp]);

  useEffect(() => {
    if (setActiveTabProp && activeTab !== activeTabProp) {
      setActiveTabProp(activeTab);
    }
  }, [activeTab, activeTabProp, setActiveTabProp]);
  const [technicians, setTechnicians] = useState<DbTechnician[]>(INITIAL_TECHNICIANS);
  const [dbBookings, setDbBookings] = useState<Booking[]>([]);
  const [selectedTech, setSelectedTech] = useState<DbTechnician | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // Synchronize location/district and statistics up to the unified header
  useEffect(() => {
    if (onDistrictChange) {
      onDistrictChange(selectedDistrict || 'وسط القاهرة');
    }
  }, [selectedDistrict, onDistrictChange]);

  useEffect(() => {
    if (onStatsChange) {
      onStatsChange(technicians.length);
    }
  }, [technicians.length, onStatsChange]);
  
  // Simulated Customer/User Location (Pulsing blue pin, draggable)
  const [userLocation, setUserLocation] = useState({ lat: 30.0444, lng: 31.2357 }); // Defaults to Downtown Cairo

  // Overlay Screens state
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isDistrictModalOpen, setIsDistrictModalOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  
  // Controlled or uncontrolled isFiltersOpen state
  const [localIsFiltersOpen, setLocalIsFiltersOpen] = useState(false);
  const isFiltersOpen = isFiltersOpenProp !== undefined ? isFiltersOpenProp : localIsFiltersOpen;
  const setIsFiltersOpen = setIsFiltersOpenProp !== undefined ? setIsFiltersOpenProp : setLocalIsFiltersOpen;

  // Controlled map settings
  const [mapCenter, setMapCenter] = useState({ lat: 30.0444, lng: 31.2357 });
  const [mapZoom, setMapZoom] = useState(13);

  // Active Booking Simulation State
  const [bookingTech, setBookingTech] = useState<DbTechnician | null>(null);
  const [bookingStep, setBookingStep] = useState<number>(0); // 0: Idle, 1: Requesting, 2: Accepted, 3: En route, 4: Arrived
  const [simulatedTechPos, setSimulatedTechPos] = useState<{lat: number, lng: number} | null>(null);
  const [simulatedEta, setSimulatedEta] = useState<number>(15); // in minutes
  const [bookingMessage, setBookingMessage] = useState<string>('');
  const [activeBookingId, setActiveBookingId] = useState<string>('');
  
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Seed & Load technicians and bookings on mount
  useEffect(() => {
    async function initDb() {
      // 1. Seed initial techs if database is empty
      await seedTechniciansIfEmpty(INITIAL_TECHNICIANS);
      
      // 2. Fetch technicians from Firestore
      const dbTechs = await getTechniciansFromDb();
      if (dbTechs && dbTechs.length > 0) {
        setTechnicians(dbTechs);
      }
      
      // 3. Fetch past bookings from Firestore
      const bookings = await getBookingsFromDb();
      setDbBookings(bookings);
    }
    initDb();
  }, []);

  // Fetch bookings regularly or whenever we add a new one
  const refreshBookings = async () => {
    const bookings = await getBookingsFromDb();
    setDbBookings(bookings);
  };

  // Filter & Sort technicians dynamically based on selected criteria and distance to user
  const processedTechnicians = useMemo(() => {
    let list = [...technicians];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.nameAr.toLowerCase().includes(q) || 
        t.nameEn.toLowerCase().includes(q) || 
        t.titleAr.toLowerCase().includes(q) || 
        t.titleEn.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(t => t.category === selectedCategory);
    }

    // Map distances and sort
    return list.map(t => {
      const dist = getDistanceInKm(userLocation.lat, userLocation.lng, t.lat, t.lng);
      return { ...t, distance: dist };
    }).sort((a, b) => (a.distance || 0) - (b.distance || 0));

  }, [technicians, searchQuery, selectedCategory, userLocation]);

  // Handle zooming / panning to a neighborhood
  const handleDistrictChange = (name: string, lat: number, lng: number) => {
    setSelectedDistrict(name);
    setMapCenter({ lat, lng });
    setMapZoom(14);
    setUserLocation({ lat, lng });
    setIsDistrictModalOpen(false);
  };

  // Start simulated UberFix Booking Flow
  const handleStartBooking = async (tech: DbTechnician) => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    
    setBookingTech(tech);
    setBookingStep(1); // "إرسال طلب الخدمة..."
    const initialMsg = `جاري إرسال طلب الخدمة المعمارية العاجلة للفني ${tech.nameAr}...`;
    setBookingMessage(initialMsg);
    setSelectedTech(null); // Close detail window
    setIsExploreOpen(false); // Close list panel to see map movement clearly

    // Create Booking Document in Firestore for real persistence!
    const newBooking: Booking = {
      techId: tech.id,
      techName: tech.nameAr,
      techTitle: tech.titleAr,
      techAvatar: tech.avatarUrl,
      category: tech.category,
      customerLat: userLocation.lat,
      customerLng: userLocation.lng,
      status: 'requesting',
      eta: 15,
      message: initialMsg,
      createdAt: Date.now(),
      phone: tech.phone
    };

    const docId = await createBookingInDb(newBooking);
    setActiveBookingId(docId);
    refreshBookings();

    // Pan map to focus between user and technician
    setMapCenter({
      lat: (userLocation.lat + tech.lat) / 2,
      lng: (userLocation.lng + tech.lng) / 2,
    });
    setMapZoom(13);

    // Timeline steps simulation
    setTimeout(async () => {
      // Step 2: "تم قبول طلبك بنجاح! الفني في الطريق إليك وميزة التتبع المباشر نشطة"
      setBookingStep(2);
      const step2Msg = `تم قبول طلبك بنجاح! الفني الأسطى ${tech.nameAr} يستعد للتحرك وبدء مأمورية الصيانة، وميزة التتبع المباشر نشطة الآن 🧭`;
      setBookingMessage(step2Msg);
      
      const calculatedEta = Math.max(3, Math.round(tech.lat === userLocation.lat ? 5 : getDistanceInKm(userLocation.lat, userLocation.lng, tech.lat, tech.lng) * 4));
      setSimulatedEta(calculatedEta);

      if (docId) {
        await updateBookingStatusInDb(docId, 'accepted', { message: step2Msg, eta: calculatedEta });
        refreshBookings();
      }

      // Setup interactive marker simulation: tech marker slowly moves towards user location!
      let currentStep = 0;
      const totalSteps = 12; // Smooth transition
      const startLat = tech.lat;
      const startLng = tech.lng;
      
      setSimulatedTechPos({ lat: startLat, lng: startLng });

      simulationIntervalRef.current = setInterval(async () => {
        currentStep += 1;
        const ratio = currentStep / totalSteps;
        const currentLat = startLat + (userLocation.lat - startLat) * ratio;
        const currentLng = startLng + (userLocation.lng - startLng) * ratio;
        
        setSimulatedTechPos({ lat: currentLat, lng: currentLng });
        
        // Pan map smoothly to follow simulated technician
        setMapCenter({ lat: currentLat, lng: currentLng });
        
        const newEta = Math.max(1, Math.round(calculatedEta * (1 - ratio)));
        setSimulatedEta(newEta);

        if (currentStep === 1) {
          // Immediately after accepting, they depart
          setBookingStep(3); // Mark as en route
          const departingMsg = `الأسطى ${tech.nameAr} في الطريق إليك الآن بميزة التتبع المباشر. يرجى الاستعداد لاستقباله.`;
          setBookingMessage(departingMsg);
          if (docId) {
            await updateBookingStatusInDb(docId, 'en_route', { message: departingMsg, eta: newEta });
            refreshBookings();
          }
        } else if (currentStep === Math.round(totalSteps / 2)) {
          const midwayMsg = `الفني قطع نصف المسافة وهو يقترب الآن من موقعك السكني 🚚`;
          setBookingMessage(midwayMsg);
          if (docId) {
            await updateBookingStatusInDb(docId, 'en_route', { message: midwayMsg, eta: newEta });
            refreshBookings();
          }
        } else if (currentStep === Math.round(totalSteps * 0.8)) {
          const nearMsg = `الفني على بعد دقائق قليلة من منزلك! يرجى الانتظار بالخارج أو تشغيل هاتف الاستقبال.`;
          setBookingMessage(nearMsg);
          if (docId) {
            await updateBookingStatusInDb(docId, 'en_route', { message: nearMsg, eta: newEta });
            refreshBookings();
          }
        }

        if (currentStep >= totalSteps) {
          if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
          // Step 4: Arrived!
          setBookingStep(4);
          const arrivedMsg = `وصل الفني ${tech.nameAr} إلى موقعك بنجاح! يرجى التواصل معه مباشرة لتأكيد تفاصيل الخدمة البدنية.`;
          setBookingMessage(arrivedMsg);
          setSimulatedTechPos({ lat: userLocation.lat, lng: userLocation.lng });
          
          if (docId) {
            await updateBookingStatusInDb(docId, 'arrived', { message: arrivedMsg, eta: 0 });
            refreshBookings();
          }
        }
      }, 1500); // 1.5 seconds per interval for smoother tracking updates

    }, 2500);
  };

  const handleCancelBooking = async () => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    
    if (activeBookingId) {
      await updateBookingStatusInDb(activeBookingId, 'cancelled', { message: 'تم إلغاء الطلب من قبل العميل' });
      refreshBookings();
    }

    setBookingTech(null);
    setBookingStep(0);
    setSimulatedTechPos(null);
    setBookingMessage('');
    setActiveBookingId('');
  };

  const handleCompleteBookingManual = async (id: string) => {
    await updateBookingStatusInDb(id, 'completed', { message: 'تم إنجاز الخدمة بنجاح، شكراً لتعاملك مع أوبرفكس!' });
    refreshBookings();
    if (id === activeBookingId) {
      setBookingTech(null);
      setBookingStep(0);
      setSimulatedTechPos(null);
      setBookingMessage('');
      setActiveBookingId('');
    }
  };

  // Helper icon renderer for categories inside markers/lists
  const getCategoryIcon = (catId: string, className = "w-5 h-5") => {
    const match = CATEGORIES.find(c => c.id === catId);
    if (!match) return <Wrench className={className} />;
    const IconComp = match.icon;
    return <IconComp className={className} />;
  };

  // Reset viewport to user location
  const handleRecenterToUser = () => {
    setMapCenter({ lat: userLocation.lat, lng: userLocation.lng });
    setMapZoom(14);
  };

  return (
    <div className="w-full h-full relative overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950 font-sans select-none" style={{ direction: 'rtl' }}>
      
      {/* 1. PROFESSIONAL HEADER ACCENTS AND FLOATING NOTIFICATION BANNER */}
      <div className="absolute top-4 right-4 left-4 z-30 flex flex-col gap-3 pointer-events-none">
        {/* Floating current task banner if request is active */}
        <AnimatePresence>
          {bookingTech && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              onClick={() => setActiveTab('bookings')}
              className="mx-auto w-full max-w-xl bg-slate-900/95 dark:bg-slate-950/95 text-white p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center justify-between gap-4 pointer-events-auto cursor-pointer hover:bg-slate-850 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-white animate-bounce" />
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <span>طلب صيانة جاري...</span>
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>
                  <div className="text-sm font-extrabold line-clamp-1">{bookingMessage}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                {bookingStep === 3 && (
                  <span className="bg-indigo-600 text-white font-black text-xs px-2.5 py-1.5 rounded-xl">
                    {simulatedEta} دقيقة
                  </span>
                )}
                {bookingStep === 4 && (
                  <button
                    onClick={() => {
                      if (activeBookingId) handleCompleteBookingManual(activeBookingId);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-2.5 py-1.5 rounded-xl transition-all"
                  >
                    أكملت الخدمة
                  </button>
                )}
                <button
                  onClick={handleCancelBooking}
                  className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-colors"
                  title="إلغاء المتابعة"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MAIN TAB SWITCH PANEL */}
      <div className={`flex-1 w-full h-full relative z-10 pt-24 ${activeTabProp ? 'pb-6' : 'pb-24'}`}>
        <AnimatePresence mode="wait">
          
          {/* TAB 1: DYNAMIC MAP TAB */}
          {activeTab === 'map' && (
            <motion.div
              key="map-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 w-full h-full"
            >
              <APIProvider apiKey={apiKey} libraries={['places', 'marker', 'geometry', 'core']} version="weekly">
                <GoogleMap
                  center={mapCenter}
                  zoom={mapZoom}
                  renderingType="VECTOR"
                  onCenterChanged={(ev) => setMapCenter(ev.detail.center)}
                  onZoomChanged={(ev) => setMapZoom(ev.detail.zoom)}
                  mapId="DEMO_MAP_ID"
                  colorScheme={isDarkMode ? 'DARK' : 'LIGHT'}
                  className="w-full h-full"
                  disableDefaultUI={false}
                  mapTypeControl={false}
                  // CRITICAL attribution tracking solution IDs with generated 10-char hash appended
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio', 'ais_demo_api_key_applet_u3f9a7c2d8']}
                  clickableIcons={false}
                >
                  
                  {/* Draggable Simulated Customer Location marker 🔵 */}
                  <AdvancedMarker
                    key="user_location_pin"
                    position={userLocation}
                    draggable={!bookingTech}
                    onDragEnd={(ev) => {
                      if (ev.latLng) {
                        const lat = ev.latLng.lat();
                        const lng = ev.latLng.lng();
                        setUserLocation({ lat, lng });
                      }
                    }}
                    title="موقعك الحالي - اسحب لتغيير المكان"
                  >
                    <div className="flex flex-col items-center select-none cursor-grab active:cursor-grabbing">
                      <div className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[10px] font-black px-2.5 py-1.5 rounded-xl shadow-xl border border-white/10 dark:border-slate-800/80 whitespace-nowrap mb-1">
                        موقعي لطلب الصيانة 🔵 (اسحبني لتحديد بيتك)
                      </div>
                      <div className="relative flex items-center justify-center">
                        <div className="absolute w-9 h-9 rounded-full bg-indigo-500/35 animate-ping" />
                        <div className="absolute w-7 h-7 rounded-full bg-indigo-500/50 animate-pulse" />
                        <div className="w-6 h-6 rounded-full bg-indigo-600 border-2 border-white shadow-xl flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-white fill-current" />
                        </div>
                      </div>
                    </div>
                  </AdvancedMarker>

                  {/* Polyline path for live tracking 🧭 */}
                  {simulatedTechPos && bookingTech && (
                    <Polyline 
                      path={[simulatedTechPos, userLocation]}
                      options={{
                        strokeColor: '#4f46e5', // Beautiful Indigo
                        strokeOpacity: 0.8,
                        strokeWeight: 4,
                        geodesic: true
                      }}
                    />
                  )}

                  {/* Simulated Live Technician location traveling to the user if en route 🚚 */}
                  {simulatedTechPos && bookingTech && (
                    <AdvancedMarker
                      key="simulated_tech_pin"
                      position={simulatedTechPos}
                    >
                      <div className="flex flex-col items-center select-none">
                        <div className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1.5 rounded-xl shadow-xl border border-white/20 whitespace-nowrap mb-1 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 animate-bounce" />
                          <span>{bookingTech.nameAr} في الطريق ({simulatedEta} د)</span>
                        </div>
                        <div className="w-11 h-11 rounded-full bg-amber-500 border-4 border-white shadow-2xl flex items-center justify-center animate-bounce">
                          {getCategoryIcon(bookingTech.category, "w-5 h-5 text-white")}
                        </div>
                      </div>
                    </AdvancedMarker>
                  )}

                  {/* Static Technician and store pins on map */}
                  {processedTechnicians.map(tech => {
                    if (bookingTech && bookingTech.id === tech.id && bookingStep >= 2) {
                      return null;
                    }

                    const isSelected = selectedTech && selectedTech.id === tech.id;
                    
                    return (
                      <AdvancedMarker
                        key={tech.id}
                        position={{ lat: tech.lat, lng: tech.lng }}
                        onClick={() => {
                          setSelectedTech(tech);
                          setMapCenter({ lat: tech.lat, lng: tech.lng });
                          setMapZoom(14);
                        }}
                        title={tech.nameAr}
                      >
                        <div className="flex flex-col items-center select-none cursor-pointer">
                          
                          {/* Speech bubble representing name and status above marker pin as shown in the screenshot */}
                          <div className={`px-2.5 py-1.5 rounded-2xl shadow-xl text-right flex flex-col transition-all border border-slate-100 dark:border-slate-800 ${
                            isSelected 
                              ? 'bg-slate-900 text-white scale-110 -translate-y-1' 
                              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:scale-105'
                          }`} style={{ minWidth: '100px' }}>
                            <span className="text-[10px] font-black leading-tight block">{tech.nameAr}</span>
                            <span className="text-[9px] opacity-80 font-bold block mt-0.5">{tech.titleAr}</span>
                            <div className="flex items-center gap-0.5 text-amber-500 font-extrabold text-[9px] mt-0.5">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              <span>{tech.rating.toFixed(1)}</span>
                            </div>
                          </div>

                          {/* Circular marker resembling the exact screenshot graphics */}
                          <div className="relative mt-1">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-3 ${
                              tech.isStore 
                                ? 'border-indigo-600 dark:border-indigo-500 bg-white shadow-indigo-200' 
                                : 'border-amber-500 bg-white shadow-amber-200'
                              } shadow-lg transition-transform ${isSelected ? 'scale-115' : ''}`}
                            >
                              {tech.isStore ? (
                                <div className="flex flex-col items-center justify-center">
                                  <span className="text-[6px] font-black text-indigo-700 leading-none mb-0.5">Abu Afif</span>
                                  <ShoppingBag className="w-4 h-4 text-indigo-600" />
                                </div>
                              ) : (
                                getCategoryIcon(tech.category, "w-5 h-5 text-indigo-800")
                              )}
                            </div>
                            
                            {/* Status dot overlay indicator */}
                            <div className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                              tech.statusType === 'available' 
                                ? 'bg-emerald-500' 
                                : tech.statusType === 'soon' 
                                  ? 'bg-amber-400' 
                                  : 'bg-rose-500'
                            }`} />
                          </div>
                        </div>
                      </AdvancedMarker>
                    );
                  })}

                </GoogleMap>
              </APIProvider>

              {/* COMPREHENSIVE LIVE TRACKING CARD OVERLAY */}
              <AnimatePresence>
                {bookingTech && (
                  <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.95 }}
                    className="absolute bottom-20 lg:bottom-6 right-4 left-4 md:left-auto md:w-[420px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800/80 p-5 z-20 flex flex-col gap-4 text-right"
                    style={{ direction: 'rtl' }}
                  >
                    {/* Header with Tracking Badge & Close/Minimize */}
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Compass className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
                          لوحة التتبع المباشر (Live Tracking)
                        </h3>
                      </div>
                      <span className="text-[10px] font-black bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">
                        {bookingStep === 1 ? 'جاري الاتصال' :
                         bookingStep === 2 ? 'تم القبول' :
                         bookingStep === 3 ? 'في الطريق' :
                         'وصل الموقع'}
                      </span>
                    </div>

                    {/* Tech Details Box */}
                    <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <img 
                        src={bookingTech.avatarUrl} 
                        alt={bookingTech.nameAr}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-white dark:border-slate-700 shadow-md shrink-0" 
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white truncate">{bookingTech.nameAr}</h4>
                          <div className="flex items-center gap-0.5 text-amber-500 font-extrabold text-xs shrink-0">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{bookingTech.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{bookingTech.titleAr}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold text-slate-400">التخصص:</span>
                          <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
                            {CATEGORIES.find(c => c.id === bookingTech.category)?.nameAr || 'صيانة'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status updates text */}
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-indigo-500/5 dark:bg-indigo-400/5 p-3 rounded-xl border border-indigo-500/10 dark:border-indigo-400/10 leading-relaxed">
                      {bookingMessage}
                    </div>

                    {/* Progress tracking details (Distance, ETA, Progress bar) */}
                    {bookingStep >= 2 && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                            <span className="text-[10px] font-bold text-slate-400 block">الوصول المتوقع</span>
                            <span className="text-base font-black text-indigo-600 dark:text-indigo-400 font-mono mt-0.5 block">
                              {simulatedEta} دقيقة
                            </span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                            <span className="text-[10px] font-bold text-slate-400 block">المسافة المتبقية</span>
                            <span className="text-base font-black text-slate-800 dark:text-white font-mono mt-0.5 block">
                              {simulatedTechPos ? (
                                getDistanceInKm(userLocation.lat, userLocation.lng, simulatedTechPos.lat, simulatedTechPos.lng) < 1
                                  ? `${Math.round(getDistanceInKm(userLocation.lat, userLocation.lng, simulatedTechPos.lat, simulatedTechPos.lng) * 1000)} متر`
                                  : `${getDistanceInKm(userLocation.lat, userLocation.lng, simulatedTechPos.lat, simulatedTechPos.lng).toFixed(1)} كم`
                              ) : 'جار الحساب...'}
                            </span>
                          </div>
                        </div>

                        {/* Interactive progress bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                            <span>موقعي 🔵</span>
                            <span>الفني 🚚</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full relative overflow-hidden">
                            {/* Animated progress fill */}
                            <div 
                              className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                              style={{ 
                                width: `${Math.min(100, Math.round((1 - (simulatedTechPos ? getDistanceInKm(userLocation.lat, userLocation.lng, simulatedTechPos.lat, simulatedTechPos.lng) : 1) / (getDistanceInKm(userLocation.lat, userLocation.lng, bookingTech.lat, bookingTech.lng) || 1)) * 100))}%` 
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dynamic Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 mt-1">
                      {/* Call button */}
                      <a 
                        href={`tel:${bookingTech.phone}`}
                        className="flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black rounded-xl shadow-lg shadow-emerald-600/10 transition-all cursor-pointer animate-pulse"
                      >
                        <Phone className="w-4 h-4 text-white" />
                        اتصال بالأسطى
                      </a>

                      {/* Recenter / Focus Camera on Technician */}
                      {simulatedTechPos && (
                        <button
                          onClick={() => {
                            setMapCenter(simulatedTechPos);
                            setMapZoom(15);
                          }}
                          className="flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-slate-800 dark:text-slate-100 text-xs font-black rounded-xl transition-all cursor-pointer border border-slate-200/40 dark:border-slate-700"
                        >
                          <Navigation className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          تركيز الكاميرا
                        </button>
                      )}
                    </div>

                    {/* Cancel & Arrived action lines */}
                    <div className="flex items-center justify-between mt-1 border-t border-slate-100 dark:border-slate-800/80 pt-3">
                      {bookingStep === 4 ? (
                        <button
                          onClick={() => {
                            if (activeBookingId) handleCompleteBookingManual(activeBookingId);
                          }}
                          className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-md cursor-pointer animate-bounce"
                        >
                          <CheckCircle className="w-4 h-4" />
                          تأكيد إنجاز الخدمة بنجاح
                        </button>
                      ) : (
                        <button
                          onClick={handleCancelBooking}
                          className="w-full text-center text-xs font-bold text-rose-500 hover:text-rose-600 py-1 cursor-pointer transition-colors"
                        >
                          إلغاء طلب الصيانة الحالي
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Floater: Recenter to User Location on Map */}
              <button
                onClick={handleRecenterToUser}
                className="absolute bottom-6 left-4 z-20 p-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 transition-all active:scale-95 cursor-pointer"
                title="إعادة تركيز موقعي"
              >
                <Navigation className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </button>
            </motion.div>
          )}

          {/* TAB 2: BOOKINGS HISTORY (طلبـاتي) loaded from Firestore database */}
          {activeTab === 'bookings' && (
            <motion.div
              key="bookings-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full h-full overflow-y-auto px-4 py-6 max-w-4xl mx-auto space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
                <div className="text-right">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-6 h-6 text-indigo-600" />
                    <span>سجل طلبات الصيانة النشطة والسابقة</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">يتم سحب وتتبع هذه الطلبات بشكل حي من قاعدة بيانات Firestore السحابية</p>
                </div>
                <button
                  onClick={refreshBookings}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-black text-slate-700 dark:text-slate-200 rounded-xl transition-all"
                >
                  تحديث حـي
                </button>
              </div>

              {dbBookings.length === 0 ? (
                <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-850 flex items-center justify-center mx-auto text-slate-400">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-800 dark:text-slate-200">لا توجد طلبات صيانة حالية</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto leading-relaxed">لم تقم بإرسال أي طلب حتى الآن. اذهب للخريطة أو السجل واطلب فني صيانة عاجل لبيتك وسيظهر هنا فوراً.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('map')}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-500/10 transition-all"
                  >
                    اطلب فني الآن من الخريطة
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {dbBookings.map((booking) => {
                    const isCompleted = booking.status === 'completed';
                    const isCancelled = booking.status === 'cancelled';
                    const isActive = !isCompleted && !isCancelled;
                    
                    return (
                      <div 
                        key={booking.id}
                        className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border transition-all relative overflow-hidden ${
                          isActive 
                            ? 'border-indigo-500 ring-2 ring-indigo-500/5 shadow-md shadow-indigo-500/5' 
                            : 'border-slate-100 dark:border-slate-800 shadow-xs'
                        }`}
                      >
                        {/* Status absolute label */}
                        <div className="absolute top-4 left-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wide ${
                            booking.status === 'requesting' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse' :
                            booking.status === 'accepted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400' :
                            booking.status === 'en_route' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 animate-pulse' :
                            booking.status === 'arrived' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 animate-bounce' :
                            booking.status === 'completed' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' :
                            'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                          }`}>
                            {booking.status === 'requesting' ? 'جاري إرسال الطلب' :
                             booking.status === 'accepted' ? 'تم قبول طلبك' :
                             booking.status === 'en_route' ? 'الفني في الطريق' :
                             booking.status === 'arrived' ? 'وصل الفني لموقعك' :
                             booking.status === 'completed' ? 'تم الإنجاز بنجاح' :
                             'تم إلغاء الطلب'}
                          </span>
                        </div>

                        {/* Order info */}
                        <div className="flex gap-4 items-start text-right">
                          <img 
                            src={booking.techAvatar} 
                            alt={booking.techName} 
                            className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800 shadow-sm shrink-0"
                          />
                          <div className="space-y-1">
                            <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                              {booking.techName}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                              {booking.techTitle}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              تاريخ الطلب: {new Date(booking.createdAt).toLocaleString('ar-EG')}
                            </div>
                          </div>
                        </div>

                        {/* Status Message */}
                        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-850/60 rounded-xl border border-slate-100 dark:border-slate-800/80 text-xs text-slate-700 dark:text-slate-300 font-bold leading-relaxed flex items-center gap-2">
                          <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span>{booking.message}</span>
                        </div>

                        {/* Live active progress bar */}
                        {isActive && (
                          <div className="mt-4 space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400 font-black">
                              <span>مسار الخدمة الفورية</span>
                              {booking.eta > 0 && <span className="text-indigo-600 dark:text-indigo-400 font-mono">الوصول المتوقع: {booking.eta} دقيقة</span>}
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                              <div 
                                className={`h-full bg-indigo-600 transition-all duration-1000 ${
                                  booking.status === 'requesting' ? 'w-1/4' :
                                  booking.status === 'accepted' ? 'w-2/4' :
                                  booking.status === 'en_route' ? 'w-3/4' :
                                  'w-full'
                                }`} 
                              />
                            </div>
                          </div>
                        )}

                        {/* Interaction actions */}
                        <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-850 flex gap-2 justify-end">
                          <a 
                            href={`tel:${booking.phone}`}
                            className="px-3.5 py-2 rounded-xl text-xs font-black border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-850 transition-colors flex items-center gap-1"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>اتصال هاتفي</span>
                          </a>
                          
                          {isActive && (
                            <button
                              onClick={() => {
                                if (booking.id) handleCompleteBookingManual(booking.id);
                              }}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-500/10 transition-all flex items-center gap-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>تأكيد إنجاز الخدمة</span>
                            </button>
                          )}

                          {isCompleted && (
                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-black text-xs">
                              <ShieldCheck className="w-4 h-4" />
                              <span>تم الإتمام وتقييم العميل</span>
                            </div>
                          )}

                          {isCancelled && (
                            <span className="text-xs text-rose-500 font-black">طلب ملغي</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: TECHNICIANS DIRECTORY (سجل الفنيين) */}
          {activeTab === 'directory' && (
            <motion.div
              key="directory-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full h-full overflow-y-auto px-4 py-6 max-w-4xl mx-auto space-y-6"
            >
              <div className="text-right border-b border-slate-100 dark:border-slate-850 pb-4">
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-6 h-6 text-indigo-600" />
                  <span>سجل خبراء الصيانة ومحلات الخامات المعتمدة</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">تصفح وقارن واطلب أفضل الأسطوات القريبين من بيتك في القاهرة والجيزة</p>
              </div>

              {/* Filtering Controls */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالاسم، الحرفة أو كلمة مفتاحية (سباك، نجار، دهان)..."
                    className="w-full pr-9 pl-3 py-2.5 rounded-xl border text-xs font-semibold outline-none transition-all bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700/60 focus:ring-2 focus:ring-indigo-400 text-right"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute top-2.5 left-2.5 p-1 text-slate-400 hover:text-slate-600 text-xs font-black"
                    >
                      مسح
                    </button>
                  )}
                </div>

                {/* Category selectors */}
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">التصنيف المعماري المتاح</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => {
                      const isSelected = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                            isSelected 
                              ? 'bg-indigo-600 text-white shadow-md' 
                              : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/50'
                          }`}
                        >
                          {getCategoryIcon(cat.id, "w-3.5 h-3.5")}
                          <span>{cat.nameAr}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Technicians Grid view */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {processedTechnicians.length === 0 ? (
                  <div className="col-span-full py-16 text-center text-slate-400">
                    <AlertCircle className="w-12 h-12 mx-auto mb-2 text-slate-300 animate-bounce" />
                    <p className="text-sm font-bold">عذراً، لم نجد أي فني يطابق بحثك حالياً.</p>
                  </div>
                ) : (
                  processedTechnicians.map((tech) => {
                    const distance = tech.distance || 0;
                    return (
                      <div 
                        key={tech.id}
                        className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-950 transition-all shadow-sm flex flex-col justify-between text-right space-y-4 group"
                      >
                        <div className="flex gap-4 items-start">
                          <div className="relative shrink-0">
                            <img 
                              src={tech.avatarUrl} 
                              alt={tech.nameAr} 
                              className={`w-14 h-14 rounded-2xl object-cover border-2 ${tech.isStore ? 'border-indigo-500' : 'border-amber-500'} shadow-md`}
                            />
                            <div className="absolute -bottom-1 -left-1 p-1 bg-indigo-600 text-white rounded-lg border border-white">
                              {getCategoryIcon(tech.category, "w-3.5 h-3.5")}
                            </div>
                          </div>

                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-black text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {tech.nameAr}
                              </h3>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                                tech.statusType === 'available' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                                tech.statusType === 'soon' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                                'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                              }`}>
                                {tech.statusAr}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">{tech.titleAr}</p>

                            <div className="flex items-center gap-1 text-amber-500 font-black text-xs pt-1">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>{tech.rating.toFixed(1)}</span>
                              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">({tech.reviewsCount} تقييم حقيقي)</span>
                            </div>
                          </div>
                        </div>

                        {/* Specs row */}
                        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-850 rounded-2xl text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          <div>المسافة: <span className="font-mono font-extrabold text-slate-800 dark:text-slate-100">{distance} كم</span></div>
                          <div>الرمز: <span className="font-bold text-indigo-600 dark:text-indigo-400">#{tech.id}</span></div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedTech(tech);
                              setMapCenter({ lat: tech.lat, lng: tech.lng });
                              setMapZoom(15);
                              setActiveTab('map');
                            }}
                            className="flex-1 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-black border border-indigo-100/40 transition-all text-center"
                          >
                            عرض على الخريطة 🗺️
                          </button>
                          
                          <button
                            onClick={() => handleStartBooking(tech)}
                            disabled={tech.statusType === 'busy'}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-black text-center transition-all ${
                              tech.statusType === 'busy' 
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/10'
                            }`}
                          >
                            طلب الخدمة الفورية
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 4: HOW IT WORKS & INFO (مركز الدعم ومعلومات الخدمة) */}
          {activeTab === 'info' && (
            <motion.div
              key="info-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full h-full overflow-y-auto px-4 py-6 max-w-4xl mx-auto space-y-6 text-right"
            >
              <div className="border-b border-slate-100 dark:border-slate-850 pb-4">
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-6 h-6 text-amber-500" />
                  <span>مركز مساعدة وصيانة أوبرفكس الفورية</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">فهم طريقة تفعيل الخدمة، والاطلاع على إحصائيات وجودة الخدمة لدينا</p>
              </div>

              {/* Statistics Showcase */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { title: 'سرعة الاستجابة', value: '12 دقيقة', desc: 'متوسط وصول الفني للمنزل' },
                  { title: 'أسطوات معتمدين', value: '+500 خبير', desc: 'تم اختبارهم واجتيازهم لضوابط الجودة' },
                  { title: 'نسبة الرضا للعملاء', value: '98.4%', desc: 'بناء على تقييمات حقيقية' },
                  { title: 'الضمان المعماري', value: '30 يوم', desc: 'ضمان كامل على جميع خدمات التشطيب' }
                ].map((stat, i) => (
                  <div key={i} className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm text-center space-y-1.5">
                    <div className="text-xs font-bold text-slate-400 dark:text-slate-500">{stat.title}</div>
                    <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 font-mono">{stat.value}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{stat.desc}</div>
                  </div>
                ))}
              </div>

              {/* FAQs Accordion style */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-850 pb-3">
                  <HelpCircle className="w-5 h-5 text-indigo-600" />
                  <span>الأسئلة الشائعة حول خدمات الصيانة</span>
                </h3>

                <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-850">
                  {[
                    {
                      q: 'كيف تضمن المنصة جودة وأمان الأسطوات؟',
                      a: 'جميع الفنيين المسجلين لدينا في أوبرفكس يخضعون لفحص السيرة الذاتية والصحيفة الجنائية، واختبار عملي لمستويات الجودة والتزام الأمان قبل التفعيل والظهور للجمهور.'
                    },
                    {
                      q: 'هل توفر المنصة أسعاراً موحدة للصيانة؟',
                      a: 'نعم، نوفر قائمة أسعار استرشادية شفافة لمختلف المهام (مثل صيانة السباكة، تصليح الأبواب، دهان غرف) لضمان عدم تعرض العميل للاستغلال من قبل الأسطوات.'
                    },
                    {
                      q: 'ما هو دور معارض الخامات المدمجة؟',
                      a: 'تتكامل المنصة مع معارض محلية شهيرة (مثل معرض أبو عفيفي للسباكة ومواد البناء) لتمكين العميل والفني من طلب خامات ومواد صيانة أصلية وبأسعار مخفضة وتوصيلها فورياً لموقع المنزل.'
                    },
                    {
                      q: 'هل يمكنني إلغاء الطلب بعد قبول الفني؟',
                      a: 'بالتأكيد، يمكنك إلغاء الطلب في أي وقت قبل وصول الفني لبيتك مجاناً وبكل سهولة بالضغط على زر الإلغاء.'
                    }
                  ].map((faq, i) => (
                    <div key={i} className={`${i > 0 ? 'pt-4' : ''} space-y-1.5`}>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full shrink-0"></span>
                        <span>{faq.q}</span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pr-3">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* 3. SHARIF BOTTOM BUTTON BAR (SHARIT AL-ZURAYR AL-SUFLI) - ALWAYS VISIBLE */}
      {!activeTabProp && (
        <div className="absolute bottom-4 right-4 left-4 z-30 pointer-events-none">
          <nav className="mx-auto max-w-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md h-16 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-around px-4 pointer-events-auto">
            <button
              onClick={() => {
                setActiveTab('map');
                setIsExploreOpen(true);
                setSelectedTech(null);
              }}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer group transition-colors ${
                activeTab === 'map' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className={`p-1 rounded-lg ${activeTab === 'map' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'}`}>
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black">استكشف الخريطة</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('bookings');
                refreshBookings();
              }}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer group transition-colors ${
                activeTab === 'bookings' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className={`p-1 rounded-lg ${activeTab === 'bookings' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'}`}>
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black">طلباتي</span>
            </button>

            <button
              onClick={() => setActiveTab('directory')}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer group transition-colors ${
                activeTab === 'directory' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className={`p-1 rounded-lg ${activeTab === 'directory' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'}`}>
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black">سجل الأسطوات</span>
            </button>

            <button
              onClick={() => setActiveTab('info')}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer group transition-colors ${
                activeTab === 'info' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className={`p-1 rounded-lg ${activeTab === 'info' ? 'bg-indigo-50 dark:bg-indigo-950/40' : 'group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40'}`}>
                <HelpCircle className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black">المساعدة</span>
            </button>
          </nav>
        </div>
      )}

      {/* 4. FLOATING POPUP / BOTTOM DRAWER FOR EXPLORING TECHNICIANS */}
      <AnimatePresence>
        {isExploreOpen && activeTab === 'map' && (
          <div className="fixed inset-0 z-40 flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none select-none">
            {/* Backdrop click to dismiss */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs pointer-events-auto"
              onClick={() => setIsExploreOpen(false)}
            />

            {/* Bottom Drawer / Floating panel */}
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full md:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl shadow-2xl border-t md:border border-slate-100 dark:border-slate-800 flex flex-col max-h-[80vh] md:max-h-[75vh] z-10 pointer-events-auto"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">استكشف أقرب الفنيين</h3>
                </div>
                <button
                  onClick={() => setIsExploreOpen(false)}
                  className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Horizontal Category filter inside explore panel */}
              <div className="px-5 py-3 border-b border-slate-50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex gap-2 overflow-x-auto pb-1.5 custom-scrollbar scroll-smooth">
                  {CATEGORIES.map(cat => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                          isSelected 
                            ? 'bg-indigo-600 text-white shadow-md' 
                            : 'bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/60'
                        }`}
                      >
                        {getCategoryIcon(cat.id, "w-3.5 h-3.5")}
                        <span>{cat.nameAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Technicians List View */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 custom-scrollbar text-right">
                {processedTechnicians.length === 0 ? (
                  <div className="p-8 text-center">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold">لا يوجد خبراء صيانة معتمدين في هذا التصنيف حالياً.</p>
                  </div>
                ) : (
                  processedTechnicians.map(tech => {
                    const distance = tech.distance || 0;
                    return (
                      <div
                        key={tech.id}
                        onClick={() => {
                          setSelectedTech(tech);
                          setMapCenter({ lat: tech.lat, lng: tech.lng });
                          setMapZoom(14);
                          setIsExploreOpen(false); // Close list to inspect marker
                        }}
                        className="p-3.5 bg-slate-50/50 dark:bg-slate-800/25 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-indigo-200 hover:bg-indigo-50/10 dark:hover:border-indigo-950 transition-all flex gap-3 cursor-pointer relative overflow-hidden group"
                      >
                        {/* Status/Distance badge */}
                        <div className="absolute top-3.5 left-3.5 flex flex-col items-end gap-1 select-none text-[10px]">
                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono font-extrabold px-2 py-0.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                            {distance} كم
                          </span>
                          <span className={`font-black px-1.5 py-0.5 rounded-md ${
                            tech.statusType === 'available' 
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' 
                              : tech.statusType === 'soon' 
                                ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400' 
                                : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400'
                          }`}>
                            {tech.statusAr}
                          </span>
                        </div>

                        {/* Profile Photo */}
                        <div className="relative shrink-0">
                          <img
                            src={tech.avatarUrl}
                            alt={tech.nameAr}
                            className={`w-12 h-12 rounded-full object-cover border-2 ${tech.isStore ? 'border-blue-500' : 'border-amber-500'}`}
                          />
                          <div className="absolute -bottom-1 -left-1 p-0.5 bg-indigo-600 text-white rounded-full border border-white">
                            {getCategoryIcon(tech.category, "w-3 h-3")}
                          </div>
                        </div>

                        {/* Name & Credentials */}
                        <div className="flex-1 text-right mt-0.5">
                          <div className="font-extrabold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {tech.nameAr}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-semibold">
                            {tech.titleAr}
                          </div>
                          <div className="flex items-center gap-1 text-amber-500 font-bold text-xs mt-1">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{tech.rating.toFixed(1)}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">({tech.reviewsCount} تقييم)</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. GORGEOUS POPUP DETAIL MODAL FOR SELECTED TECHNICIAN */}
      <AnimatePresence>
        {selectedTech && activeTab === 'map' && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none select-none">
            {/* Backdrop click to dismiss */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs pointer-events-auto"
              onClick={() => setSelectedTech(null)}
            />

            {/* Modal Card */}
            <motion.div
              initial={{ y: "100%", scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: "100%", scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full md:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl shadow-2xl border-t md:border border-slate-100 dark:border-slate-800/80 overflow-hidden z-10 pointer-events-auto text-right"
            >
              {/* Profile Top Banner with color category */}
              <div className="h-2.5 bg-linear-to-r from-indigo-500 via-amber-500 to-indigo-600"></div>

              <div className="p-6 space-y-5">
                {/* Close Button */}
                <button
                  onClick={() => setSelectedTech(null)}
                  className="absolute top-4 left-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Main Profile Info */}
                <div className="flex items-start gap-4">
                  <img
                    src={selectedTech.avatarUrl}
                    alt={selectedTech.nameAr}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 dark:border-slate-800 shadow-lg shrink-0"
                  />
                  <div className="flex-1 mt-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-lg text-slate-900 dark:text-white leading-tight">
                        {selectedTech.nameAr}
                      </h4>
                      {selectedTech.isStore && (
                        <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 text-[9px] font-black px-1.5 py-0.5 rounded-md">معرض معتمد</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
                      {selectedTech.titleAr}
                    </p>
                    
                    {/* Stars */}
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-xs mt-1.5">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{selectedTech.rating.toFixed(1)}</span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">({selectedTech.reviewsCount} تقييم)</span>
                    </div>
                  </div>
                </div>

                {/* Credentials list details */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl space-y-2.5 border border-slate-100 dark:border-slate-800/50">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-bold">حالة التوفر:</span>
                    <span className={`font-black px-2 py-0.5 rounded-lg text-[10px] ${
                      selectedTech.statusType === 'available' 
                        ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' 
                        : selectedTech.statusType === 'soon' 
                          ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400' 
                          : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400'
                    }`}>
                      {selectedTech.statusAr}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-bold">رقم الهاتف الفوري:</span>
                    <a href={`tel:${selectedTech.phone}`} className="font-mono text-xs font-black tracking-wide text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedTech.phone}</span>
                    </a>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-bold">المسافة الحالية من بيتك:</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">
                      {getDistanceInKm(userLocation.lat, userLocation.lng, selectedTech.lat, selectedTech.lng)} كم
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-bold">التصنيف المعماري:</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {CATEGORIES.find(c => c.id === selectedTech.category)?.nameAr || 'صيانة عامة'}
                    </span>
                  </div>
                </div>

                {/* Call to Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => handleStartBooking(selectedTech)}
                    disabled={selectedTech.statusType === 'busy' || !!bookingTech}
                    className={`flex-1 py-3.5 rounded-2xl font-black text-sm transition-all active:scale-[0.98] shadow-lg flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedTech.statusType === 'busy'
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                    }`}
                  >
                    <Truck className="w-4.5 h-4.5" />
                    <span>اطلب فني الآن لموقعي</span>
                  </button>

                  <a
                    href={`tel:${selectedTech.phone}`}
                    className="p-3.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-2xl transition-all active:scale-[0.98] border border-indigo-100/40"
                    title="اتصال مباشر"
                  >
                    <Phone className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. DISTRICTS NAVIGATOR MODAL */}
      <AnimatePresence>
        {isDistrictModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setIsDistrictModalOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl max-w-md w-full relative z-10 border border-slate-100 dark:border-slate-800 text-right"
            >
              <button
                onClick={() => setIsDistrictModalOpen(false)}
                className="absolute top-5 left-5 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-black text-slate-900 dark:text-white text-lg mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <span>اختر منطقتك الحالية للانتقال السريع</span>
              </h3>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-medium leading-relaxed">
                انقر على أي حي في القاهرة والجيزة وسيتم تغيير الخريطة إليه تلقائياً ومحاكاة توفر فنيين وصيانة بالقرب من هذا الحي.
              </p>

              <div className="grid grid-cols-2 gap-2 max-h-[45vh] overflow-y-auto custom-scrollbar p-1">
                {CAIRO_NEIGHBORHOODS.map(district => (
                  <button
                    key={district.name}
                    onClick={() => handleDistrictChange(district.name, district.lat, district.lng)}
                    className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded-xl text-xs font-black text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 transition-all text-right cursor-pointer"
                  >
                    {district.name}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 8. ADVANCED FILTERS AND SEARCH DIALOG */}
      <AnimatePresence>
        {isFiltersOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setIsFiltersOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl max-w-md w-full relative z-10 border border-slate-100 dark:border-slate-800 text-right space-y-4"
            >
              <button
                onClick={() => setIsFiltersOpen(false)}
                className="absolute top-5 left-5 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-black text-slate-900 dark:text-white text-base flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
                <span>البحث المتقدم والفلاتر الذكية</span>
              </h3>

              {/* Text search */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">البحث بالاسم أو المهنة</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="مثال: سباك، نجار، أحمد، أبو عفيفي..."
                    className="w-full pr-9 pl-3 py-2.5 rounded-xl border text-xs font-medium outline-none transition-all bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700/60 focus:ring-2 focus:ring-indigo-400 text-right"
                  />
                </div>
              </div>

              {/* Status checkboxes */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">فرز حسب معايير التقييم والتوفر</label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">الأعلى تقييماً (5.0 ★)</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">فنيين معتمدين فقط</span>
                  </div>
                </div>
              </div>

              {/* Category selections */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">التصنيف الرئيسي</label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(cat => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                          isSelected 
                            ? 'bg-indigo-600 text-white shadow-md' 
                            : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/50'
                        }`}
                      >
                        {getCategoryIcon(cat.id, "w-3 h-3")}
                        <span>{cat.nameAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => {
                  setIsFiltersOpen(false);
                  setActiveTab('directory');
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl text-xs font-black transition-all shadow-lg shadow-indigo-500/10 cursor-pointer text-center"
              >
                تطبيق الفلاتر وعرض النتائج ({processedTechnicians.length} فني)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
