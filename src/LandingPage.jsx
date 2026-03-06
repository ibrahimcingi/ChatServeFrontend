import React, { useState } from 'react';
import { 
  MessageCircle, MessageSquareText, Instagram, ShieldCheck, 
  UserCheck, ArrowRight, Check, BookOpen, Workflow,
  BarChart3, Bell, Menu, X, ChevronRight, Clock,
  DollarSign, HeartHandshake, Headphones
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

export  function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate=useNavigate()

  const features = [
    {
      icon: MessageSquareText,
      title: 'Otomatik Mesaj Akışı',
      description: 'Müşteri mesajlarını 7/24 karşılayan yanıt akışları ile iletişimi kesintisiz yönetin'
    },
    {
      icon: BookOpen,
      title: 'Bilgi Tabanı Entegrasyonu',
      description: 'Yanıtlarınızı ürün, teslimat ve iade gibi işletme bilgilerinizle tutarlı hale getirin'
    },
    {
      icon: ShieldCheck,
      title: 'Güvenilirlik Skoru',
      description: 'Her yanıt için confidence score üretir, düşük güvende insana devreder'
    },
    {
      icon: UserCheck,
      title: 'İnsan Devralma',
      description: 'Gerektiğinde müşteri temsilciniz sohbeti anında devralabilir'
    },
    {
      icon: BarChart3,
      title: 'Detaylı Analitik',
      description: 'Tüm konuşmaları ve metrikleri gerçek zamanlı takip edin'
    },
    {
      icon: Bell,
      title: 'Anlık Bildirimler',
      description: 'İnsan müdahalesi gerektiğinde anında bildirim alın'
    }
  ];

  const benefits = [
    {
      icon: DollarSign,
      title: 'Karınızı Artırın',
      description: '7/24 müşteri hizmeti ile hiçbir satış fırsatını kaçırmayın. Otomatik yanıtlarla müşterilerinizi anında bilgilendirin.',
      color: 'from-green-600 to-emerald-600'
    },
    {
      icon: Clock,
      title: 'Zaman Tasarrufu',
      description: 'Rutin soruları bot yanıtlasın, siz stratejik işlere odaklanın. Ekibinizin verimliliğini %80\'e kadar artırın.',
      color: 'from-blue-600 to-cyan-600'
    },
    {
      icon: HeartHandshake,
      title: 'Müşteri Kaybetmeyin',
      description: 'Anında yanıt alamayan müşteriler rakiplere gider. Bot sayesinde tüm mesajlara hemen cevap verin.',
      color: 'from-teal-600 to-cyan-600'
    },
    {
      icon: Headphones,
      title: 'Daha İyi Destek',
      description: 'Bot basit soruları hallederken, ekibiniz karmaşık problemlere odaklanır. Müşteri memnuniyetini artırın.',
      color: 'from-orange-600 to-red-600'
    }
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '49',
      period: '/ay',
      features: [
        '1,000 mesaj/ay',
        '1 WhatsApp hesabı',
        '1 Instagram hesabı',
        'Temel otomasyon özellikleri',
        'Email desteği'
      ]
    },
    {
      name: 'Professional',
      price: '149',
      period: '/ay',
      popular: true,
      features: [
        '10,000 mesaj/ay',
        '3 WhatsApp hesabı',
        '3 Instagram hesabı',
        'Gelişmiş otomasyon özellikleri',
        'Öncelikli destek',
        'Özel eğitim',
        'Detaylı analitik'
      ]
    },
    {
      name: 'Enterprise',
      price: 'Özel',
      period: '',
      features: [
        'Sınırsız mesaj',
        'Sınırsız hesap',
        'Özel yanıt modeli',
        '7/24 destek',
        'Özel entegrasyon',
        'API erişimi',
        'Dedicated hesap yöneticisi'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-lg">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ChatConnect</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">Özellikler</a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">Fiyatlandırma</a>
              <a href="#contact" className="text-gray-300 hover:text-white transition-colors">İletişim</a>
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <button onClick={()=>navigate('/login')}  className="text-white hover:text-cyan-300 transition-colors font-medium">
                Giriş Yap
              </button>
              <button onClick={()=>navigate('/register')} className="bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white font-semibold px-6 py-2 rounded-lg transition-all">
                Hemen Başla
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900/95 backdrop-blur-lg border-t border-white/10">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" className="block text-gray-300 hover:text-white transition-colors py-2">Özellikler</a>
              <a href="#pricing" className="block text-gray-300 hover:text-white transition-colors py-2">Fiyatlandırma</a>
              <a href="#contact" className="block text-gray-300 hover:text-white transition-colors py-2">İletişim</a>
              <div className="pt-3 border-t border-white/10 space-y-2">
                <button onClick={()=>navigate('/login')} className="w-full text-white hover:text-cyan-300 transition-colors font-medium py-2">
                  Giriş Yap
                </button>
                <button onClick={()=>navigate('/register')} className="w-full bg-gradient-to-r from-cyan-600 to-sky-600 text-white font-semibold px-6 py-2 rounded-lg">
                  Hemen Başla
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-400/30 rounded-full text-cyan-200 text-sm font-semibold mb-6">
                <Workflow className="w-4 h-4" />
                WhatsApp ve Instagram Otomasyonu
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                WhatsApp & Instagram
                <span className="block bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
                  Otomasyonu
                </span>
              </h1>
              
              <p className="text-xl text-gray-300 mb-4 leading-relaxed">
                <strong className="text-white">E-ticaret ve işletmeniz için otomatik müşteri iletişim altyapısı.</strong> WhatsApp ve Instagram'dan gelen mesajlara anında otomatik yanıt verin.
              </p>

              <p className="text-lg text-gray-400 mb-8 leading-relaxed">
                Botunuzu işletmenizin bilgileriyle eğitin. Güven skoru düşük olduğunda otomatik olarak insan temsilciye devretsin. Tüm konuşmaları admin panelinden takip edin.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button onClick={()=>navigate('/register')} className="bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white font-semibold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20">
                  Hemen Başla
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button onClick={()=>navigate('/login')} className="bg-white/10 hover:bg-white/20 backdrop-blur-lg text-white font-semibold px-8 py-4 rounded-xl transition-all border border-white/20">
                  Hesabınız var mı? Giriş Yapın
                </button>
              </div>

              {/* Info Box */}
              <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
                <p className="text-sm text-cyan-200">
                  <strong>Sorularınız mı var?</strong> Sağdaki destek alanından yazın veya WhatsApp/Instagram üzerinden bizimle iletişime geçin.
                </p>
              </div>
            </div>

            {/* Right Content - Contact Bot */}
            <div className="relative">
              <div className="relative bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 shadow-2xl">
                {/* Mock Chat Interface */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-full flex items-center justify-center">
                      <Headphones className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold">Destek Asistanı</p>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-xs text-gray-400">Çevrimiçi - Size yardımcı olabilirim</span>
                      </div>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    <div className="bg-gradient-to-r from-cyan-600 to-sky-600 rounded-lg p-3 max-w-[85%]">
                      <p className="text-sm text-white">Merhaba! ChatConnect hakkında sorularınızı yanıtlayabilirim. Ne öğrenmek istersiniz?</p>
                    </div>
                    
                    <div className="bg-white/10 rounded-lg p-3 ml-auto max-w-[85%]">
                      <p className="text-sm text-white">Botunuz nasıl çalışıyor?</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-cyan-600 to-sky-600 rounded-lg p-3 max-w-[85%]">
                      <p className="text-sm text-white">Sistem işletmenizin bilgileriyle yapılandırılır ve WhatsApp/Instagram'dan gelen müşteri mesajlarına otomatik yanıt verir. Güven skoru düşük olduğunda sizi bilgilendirir.</p>
                    </div>

                    <div className="bg-white/10 rounded-lg p-3 ml-auto max-w-[85%]">
                      <p className="text-sm text-white">Fiyatlar nasıl?</p>
                    </div>

                    <div className="bg-gradient-to-r from-cyan-600 to-sky-600 rounded-lg p-3 max-w-[85%]">
                      <p className="text-sm text-white">$49/ay'dan başlayan planlarımız var. 14 gün ücretsiz deneme sunuyoruz.</p>
                    </div>
                  </div>

                  {/* Chat Input */}
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Sorunuzu yazın..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                      <button className="bg-gradient-to-r from-cyan-600 to-sky-600 p-2 rounded-lg hover:from-cyan-700 hover:to-sky-700 transition-all">
                        <ArrowRight className="w-5 h-5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contact Channels */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <p className="text-xs text-gray-400 text-center mb-3">Veya bu kanallardan bize ulaşın:</p>
                  <div className="flex items-center justify-center gap-3">
                    <a 
                      href="https://wa.me/YOUR_PHONE_NUMBER" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 p-3 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg transition-all group"
                    >
                      <MessageCircle className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
                      <span className="text-sm text-green-300 font-medium">WhatsApp</span>
                    </a>
                    <a 
                      href="https://instagram.com/YOUR_INSTAGRAM" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 p-3 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/30 rounded-lg transition-all group"
                    >
                      <Instagram className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" />
                      <span className="text-sm text-pink-300 font-medium">Instagram</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Neden ChatConnect?</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              İşletmeniz için somut faydalar
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-8 hover:bg-white/10 transition-all group">
                <div className={`inline-flex p-4 bg-gradient-to-r ${benefit.color} rounded-xl mb-4 group-hover:scale-110 transition-transform`}>
                  <benefit.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">{benefit.title}</h3>
                <p className="text-gray-300 text-lg leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Güçlü Özellikler</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              İşletmenizi bir üst seviyeye taşıyacak otomasyon özellikleri
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all group">
                <div className="inline-flex p-3 bg-gradient-to-r from-cyan-600 to-sky-600 rounded-lg mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Fiyatlandırma</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Her büyüklükteki işletme için uygun planlar
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`bg-white/5 backdrop-blur-lg border rounded-2xl p-8 ${
                  plan.popular
                    ? 'border-cyan-500/50 shadow-2xl shadow-cyan-500/20 scale-105'
                    : 'border-white/10'
                }`}
              >
                {plan.popular && (
                  <div className="bg-gradient-to-r from-cyan-600 to-sky-600 text-white text-sm font-semibold px-4 py-1 rounded-full inline-block mb-4">
                    En Popüler
                  </div>
                )}
                
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button className={`w-full py-3 px-4 rounded-xl font-semibold transition-all ${
                  plan.popular
                    ? 'bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}>
                  Başla
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-cyan-600/15 to-emerald-600/15 border border-cyan-500/30 rounded-2xl p-12 backdrop-blur-lg">
            <h2 className="text-4xl font-bold text-white mb-4">
              Bugün Başlamaya Hazır mısınız?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              14 gün ücretsiz deneme. Kredi kartı gerektirmez.
            </p>
            <button className="bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white font-semibold px-8 py-4 rounded-xl transition-all inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20">
              Hemen Başla
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-cyan-500 to-sky-500 rounded-lg">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">ChatConnect</span>
          </div>
          <p className="text-gray-400 text-sm">
            © 2025 ChatConnect. Tüm hakları saklıdır.
          </p>
        </div>
      </footer>

    </div>
  );
}
