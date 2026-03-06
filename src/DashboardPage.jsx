import React, { useEffect, useState } from 'react';
import { 
  MessageCircle, Instagram, Settings, Users, BookOpen, 
  Bell, Menu, X, Clock, AlertCircle, AlertTriangle,
  CheckCircle, User, LogOut, Phone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Root } from '../config';

const HANDOFF_LIST_ENDPOINT = `${Root}/api/admin/human-handoff?limit=100`;
const HANDOFF_STREAM_ENDPOINT = `${Root}/api/admin/human-handoff/stream`;

function normalizeHandoffRecord(row) {
  const id = row.id ?? row.telefon_numarasi ?? row.wa_id ?? Math.random().toString(36).slice(2);
  return {
    id: String(id),
    islem_durumu: row.islem_durumu ?? 'takipte'
  };
}

function upsertHandoffRecord(list, record) {
  const idx = list.findIndex((item) => item.id === record.id);
  if (idx === -1) return [record, ...list];

  const next = [...list];
  next[idx] = { ...next[idx], ...record };
  return next;
}

export  function AdminDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('whatsapp');
  const [whatsappChats, setWhatsappChats] = useState([]);
  const [whatsappLoading, setWhatsappLoading] = useState(true);
  const [whatsappError, setWhatsappError] = useState('');
  const [handoffRecords, setHandoffRecords] = useState([]);

  // Mock data - would come from backend
  const adminInfo = {
    name: 'Ahmet Yılmaz',
    email: 'ahmet@sirket.com',
    role: 'Admin'
  };

  const instagramChats = [
      {
        chatId: 'IG-78901',
        phoneNumber: '@ahmet_kullanici',
        customerName: 'Ahmet Kullanıcı',
        lastMessage: 'Stokta var mı?',
        timestamp: '8 dk önce',
        unreadCount: 1,
        status: 'active',
        botConfidence: 78
      },
      {
        chatId: 'IG-78902',
        phoneNumber: '@fatma_yilmaz',
        customerName: 'Fatma Yılmaz',
        lastMessage: 'Kargo ücreti ne kadar?',
        timestamp: '15 dk önce',
        unreadCount: 0,
        status: 'active',
        botConfidence: 88
      }
    ];

  useEffect(() => {
    const controller = new AbortController();

    const fetchWhatsappChats = async () => {
      setWhatsappLoading(true);
      setWhatsappError('');

      try {
        const response = await fetch('http://localhost:8000/api/admin/chat-conversations?limit=100', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal
        });

        const result = await response.json();

        if (!response.ok || !result?.success || !Array.isArray(result?.data)) {
          throw new Error('WhatsApp sohbetleri alınamadı');
        }

        const mappedWhatsappChats = result.data.map((item, index) => {
          const normalizedId = String(item?.wa_id || index).replace(/\D/g, '').slice(-6);
          return {
            chatId: `WA-${normalizedId || index + 1}`,
            phoneNumber: item?.wa_id || '-',
            customerName: item?.hasta_adi || 'İsimsiz Müşteri',
            lastMessage: item?.last_message || 'Yeni mesaj',
            timestamp: 'Az önce',
            unreadCount: 0,
            status: 'active',
            botConfidence: 75
          };
        });

        setWhatsappChats(mappedWhatsappChats);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setWhatsappError('WhatsApp sohbetleri yüklenemedi.');
          setWhatsappChats([]);
        }
      } finally {
        setWhatsappLoading(false);
      }
    };

    fetchWhatsappChats();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    let mounted = true;
    let eventSource = null;

    const fetchHandoffRecords = async () => {
      try {
        const response = await fetch(HANDOFF_LIST_ENDPOINT, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        const result = await response.json();

        if (!response.ok || !result?.success || !Array.isArray(result?.data)) {
          throw new Error('Insana devir kayitlari alinamadi');
        }

        if (!mounted) return;
        setHandoffRecords(result.data.map(normalizeHandoffRecord));
      } catch (error) {
        console.error('human-handoff fetch error:', error);
      }
    };

    const connectHandoffStream = () => {
      try {
        eventSource = new EventSource(HANDOFF_STREAM_ENDPOINT);

        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);

            setHandoffRecords((prev) => {
              if (payload?.type === 'SNAPSHOT' && Array.isArray(payload?.data)) {
                return payload.data.map(normalizeHandoffRecord);
              }

              if ((payload?.type === 'INSERT' || payload?.type === 'UPDATE' || payload?.type === 'UPSERT') && payload?.data) {
                return upsertHandoffRecord(prev, normalizeHandoffRecord(payload.data));
              }

              if (payload?.type === 'DELETE' && payload?.data) {
                const id = String(payload.data.id ?? payload.data.telefon_numarasi ?? payload.data.wa_id ?? '');
                return prev.filter((item) => item.id !== id);
              }

              return prev;
            });
          } catch (parseError) {
            console.error('human-handoff stream parse error:', parseError);
          }
        };
      } catch (error) {
        console.error('human-handoff stream connection error:', error);
      }
    };

    fetchHandoffRecords();
    connectHandoffStream();

    return () => {
      mounted = false;
      if (eventSource) eventSource.close();
    };
  }, []);

  const ongoingChats = {
    whatsapp: whatsappChats,
    instagram: instagramChats
  };

  const handoffCount = handoffRecords.filter((item) => item.islem_durumu === 'insana_devredildi').length;
  const humanRequiredCount =
    selectedPlatform === 'whatsapp'
      ? handoffCount
      : ongoingChats.instagram.filter((c) => c.botConfidence < 60).length;

  const handleChatClick = (chat) => {
    console.log('Opening chat:', chat.chatId);
    // Navigate to chat detail page or open modal
  };

  const getStatusColor = (status) => {
    return status === 'active' 
      ? 'bg-green-500/20 text-green-400 border-green-500/30'
      : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-screen w-72 bg-slate-900/95 backdrop-blur-lg border-r border-white/10 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        
        {/* Logo */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-lg">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white">ChatServe</span>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 200px)' }}>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-white bg-cyan-500/10 border border-cyan-400/25 rounded-xl transition-colors">
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">Sohbetler</span>
            {ongoingChats.whatsapp.length + ongoingChats.instagram.length > 0 && (
              <span className="ml-auto bg-cyan-500 text-white text-xs px-2 py-1 rounded-full">
                {ongoingChats.whatsapp.length + ongoingChats.instagram.length}
              </span>
            )}
          </a>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <Users className="w-5 h-5" />
            <span>Kullanıcılar</span>
          </a>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <BookOpen className="w-5 h-5" />
            <span>Otomasyon Eğitimi</span>
          </a>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <Instagram className="w-5 h-5" />
            <span>Sosyal Medya</span>
          </a>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors relative">
            <Bell className="w-5 h-5" />
            <span>Bildirimler</span>
            {handoffCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {handoffCount}
              </span>
            )}
          </a>

          <button
            type="button"
            onClick={() => {
              navigate('/human-handoff');
              setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors text-left"
          >
            <AlertTriangle className="w-5 h-5" />
            <span>Manuel İşlemler</span>
            {handoffCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {handoffCount}
              </span>
            )}
          </button>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <Settings className="w-5 h-5" />
            <span>Ayarlar</span>
          </a>
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-slate-900/95">
          <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-xl mb-2">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{adminInfo.name}</p>
              <p className="text-xs text-gray-400 truncate">{adminInfo.email}</p>
            </div>
          </div>
          <button className="flex items-center gap-3 px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-72">
        
        {/* Top Bar */}
        <header className="bg-slate-900/65 backdrop-blur-lg border-b border-white/10 sticky top-0 z-30">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white">
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">Sohbetler</h1>
                <p className="text-sm text-gray-400">Devam eden müşteri görüşmeleri</p>
              </div>
            </div>
            
            {/* Platform Selector */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedPlatform('whatsapp')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  selectedPlatform === 'whatsapp'
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 shadow-lg shadow-cyan-500/10'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm font-medium">WhatsApp</span>
                <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">
                  {ongoingChats.whatsapp.length}
                </span>
              </button>
              
              <button
                onClick={() => setSelectedPlatform('instagram')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  selectedPlatform === 'instagram'
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 shadow-lg shadow-cyan-500/10'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <Instagram className="w-4 h-4" />
                <span className="text-sm font-medium">Instagram</span>
                <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">
                  {ongoingChats.instagram.length}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Chat List */}
        <main className="p-6">
          {selectedPlatform === 'whatsapp' && whatsappError && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {whatsappError}
            </div>
          )}
          
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <MessageCircle className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {ongoingChats[selectedPlatform].length}
                  </p>
                  <p className="text-sm text-gray-400">Aktif Sohbet</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {ongoingChats[selectedPlatform].filter(c => c.botConfidence >= 80).length}
                  </p>
                  <p className="text-sm text-gray-400">Bot Yönetiyor</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/20 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {humanRequiredCount}
                  </p>
                  <p className="text-sm text-gray-400">İnsan Gerekli</p>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Cards */}
          <div className="space-y-4">
            {selectedPlatform === 'whatsapp' && whatsappLoading ? (
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4 animate-pulse" />
                <h3 className="text-xl font-semibold text-white mb-2">WhatsApp Sohbetleri Yükleniyor</h3>
                <p className="text-gray-400">Sohbetler birkaç saniye içinde listelenecek.</p>
              </div>
            ) : ongoingChats[selectedPlatform].length === 0 ? (
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-12 text-center">
                <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Aktif Sohbet Yok</h3>
                <p className="text-gray-400">
                  {selectedPlatform === 'whatsapp' ? 'WhatsApp' : 'Instagram'} üzerinde devam eden bir sohbet bulunmuyor.
                </p>
              </div>
            ) : (
              ongoingChats[selectedPlatform].map((chat) => (
                <div
                  key={chat.chatId}
                  onClick={() => handleChatClick(chat)}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-5 hover:bg-white/10 hover:border-cyan-400/20 hover:shadow-xl hover:shadow-cyan-500/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-white font-semibold truncate">{chat.customerName}</h3>
                          {chat.unreadCount > 0 && (
                            <span className="bg-cyan-500 text-white text-xs px-2 py-0.5 rounded-full">
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          {selectedPlatform === 'whatsapp' ? (
                            <Phone className="w-3 h-3" />
                          ) : (
                            <Instagram className="w-3 h-3" />
                          )}
                          <span>{chat.phoneNumber}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <span className={`text-xs px-3 py-1 rounded-full border ${getStatusColor(chat.status)}`}>
                        {chat.status === 'active' ? 'Aktif' : 'Beklemede'}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{chat.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm mb-3 line-clamp-1">
                    {chat.lastMessage}
                  </p>

                  <div className="flex items-center justify-end pt-3 border-t border-white/10">
                    <button className="text-cyan-300 hover:text-cyan-200 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      Sohbeti Aç →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
        ></div>
      )}
    </div>
  );
}
