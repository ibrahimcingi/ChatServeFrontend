import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, MessageCircle, Phone, Send, UserRound } from 'lucide-react';
import { Root } from '../config';

const API_BASE = Root;
const HANDOFF_LIST_ENDPOINT = `${API_BASE}/api/admin/human-handoff?limit=100`;
const HANDOFF_STREAM_ENDPOINT = `${API_BASE}/api/admin/human-handoff/stream`;
const SEND_INSTRUCTION_ENDPOINT = `${API_BASE}/api/admin/human-handoff/instruction`;

const MOCK_PREVIEW_PATIENTS = [
  {
    id: 'demo-1',
    ad: 'Elif',
    soyad: 'Kara',
    telefon_numarasi: '+90 532 998 11 22',
    islem_durumu: 'insana_devredildi',
    admin_bildirimi:
      'Musteri anlasmali oteller yerine Swissotel tercih etmek istedigini belirtti. Internet taramasinda 15 Mart 2026 giris, 3 gece icin gecelik 200 EUR gorunuyor. Toplam fiyat hesaplamasini bu internet fiyatina gore mi yapayim, yoksa sizin belirlediginiz ozel fiyatlandirma mi kullanayim? Lutfen yonlendirme verin.',
    updated_at: '2026-03-05T11:10:00Z'
  },
  {
    id: 'demo-2',
    ad: 'Mert',
    soyad: 'Aydin',
    telefon_numarasi: '+90 541 222 77 55',
    islem_durumu: 'insana_devredildi',
    admin_bildirimi:
      'Musteri tarihini 22 Nisan 2026 olarak guncellemek istiyor ve erken check-in talep ediyor. Internet taramasinda secilen tarih araliginda en dusuk fiyat gecelik 180 EUR. Bu fiyati baz alip toplam teklif sunmami ister misiniz, yoksa kampanyali alternatif paket mi onereyim?',
    updated_at: '2026-03-05T10:55:00Z'
  }
];

function stableLocalId(row) {
  if (row.id !== undefined && row.id !== null) return String(row.id);
  const phone = row.telefon_numarasi ?? row.wa_id ?? '';
  if (phone) return phone;
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizePatient(row) {
  return {
    id: stableLocalId(row),
    ad: row.ad ?? row.adi ?? row.hasta_adi ?? 'Isimsiz',
    soyad: row.soyad ?? row.hasta_soyadi ?? '',
    telefon_numarasi: row.telefon_numarasi ?? row.wa_id ?? '-',
    islem_durumu: row.islem_durumu ?? 'takipte',
    admin_bildirimi: row.admin_bildirimi ?? '',
    updated_at: row.updated_at ?? new Date().toISOString()
  };
}

function upsertPatient(list, next) {
  const idx = list.findIndex((item) => String(item.id) === String(next.id));
  if (idx === -1) return [next, ...list];

  const updated = [...list];
  updated[idx] = { ...updated[idx], ...next };
  return updated;
}

export function HumanHandoffPanel() {
  const [patients, setPatients] = useState(MOCK_PREVIEW_PATIENTS.map(normalizePatient));
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [dataMode, setDataMode] = useState('mock');
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [instruction, setInstruction] = useState('');
  const [sendingInstruction, setSendingInstruction] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState(null);

  useEffect(() => {
    if (patients.length === 0) {
      setSelectedPatientId(null);
      return;
    }

    const exists = patients.some((p) => String(p.id) === String(selectedPatientId));
    if (!selectedPatientId || !exists) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  useEffect(() => {
    let mounted = true;
    let eventSource = null;

    const loadPatients = async () => {
      setErrorText('');

      try {
        const response = await fetch(HANDOFF_LIST_ENDPOINT, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });

        const result = await response.json();
        if (!response.ok || !result?.success || !Array.isArray(result?.data)) {
          throw new Error('Gecersiz response');
        }

        if (!mounted) return;
        if (result.data.length > 0) {
          setPatients(result.data.map(normalizePatient));
          setDataMode('live');
        }
      } catch (error) {
        console.error('human-handoff list fetch error:', error);
        if (mounted) {
          setErrorText('Canli veri hatti bekleniyor. Gosterim demo verilerle devam ediyor.');
        }
      }
    };

    const connectRealtime = () => {
      try {
        eventSource = new EventSource(HANDOFF_STREAM_ENDPOINT);

        eventSource.onopen = () => {
          if (mounted) setRealtimeConnected(true);
        };

        eventSource.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);

            setPatients((prev) => {
              if (payload?.type === 'SNAPSHOT' && Array.isArray(payload?.data)) {
                if (payload.data.length === 0) return prev;
                setDataMode('live');
                return payload.data.map(normalizePatient);
              }

              if (payload?.type === 'DELETE' && payload?.data) {
                const deletedId = String(stableLocalId(payload.data));
                return prev.filter((item) => String(item.id) !== deletedId);
              }

              if ((payload?.type === 'INSERT' || payload?.type === 'UPDATE' || payload?.type === 'UPSERT') && payload?.data) {
                return upsertPatient(prev, normalizePatient(payload.data));
              }

              return prev;
            });
          } catch (parseError) {
            console.error('human-handoff stream parse error:', parseError);
          }
        };

        eventSource.onerror = () => {
          if (mounted) setRealtimeConnected(false);
        };
      } catch (error) {
        console.error('human-handoff stream connection error:', error);
        if (mounted) setRealtimeConnected(false);
      }
    };

    loadPatients();
    connectRealtime();

    return () => {
      mounted = false;
      if (eventSource) eventSource.close();
    };
  }, []);

  const waitingCount = useMemo(
    () => patients.filter((p) => p.islem_durumu === 'insana_devredildi').length,
    [patients]
  );

  const selectedPatient = useMemo(
    () => patients.find((p) => String(p.id) === String(selectedPatientId)) ?? null,
    [patients, selectedPatientId]
  );
  useEffect(() => {
    if (!submitFeedback) return;
    const timer = setTimeout(() => setSubmitFeedback(null), 3500);
    return () => clearTimeout(timer);
  }, [submitFeedback]);

  const handleSendInstruction = async () => {
    if (!selectedPatient || !instruction.trim() || sendingInstruction) return;
    const cleanInstruction = instruction.trim();

    setSendingInstruction(true);
    setSubmitFeedback(null);

    try {
      const response = await fetch(SEND_INSTRUCTION_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hedef_oturum_id: selectedPatient.telefon_numarasi,
          admin_talimati: cleanInstruction
        })
      });

      if (!response.ok) {
        throw new Error('Instruction request failed');
      }

      setInstruction('');
      const sentPatientId = String(selectedPatient.id);
      setPatients((prev) => prev.filter((patient) => String(patient.id) !== sentPatientId));
      setSubmitFeedback({
        type: 'success',
        message: 'Talimat basariyla iletildi.'
      });
    } catch (error) {
      console.error('instruction send failed:', error);
      setSubmitFeedback({
        type: 'error',
        message: 'Gonderim basarisiz oldu.'
      });
    } finally {
      setSendingInstruction(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Insana Devir Paneli</h1>
            <p className="text-sm text-slate-400">Kriz durumlarini canli takip edin ve bota talimat verin.</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-cyan-500/35 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              {dataMode === 'live' ? 'Canli Veri' : 'Demo Hazir'}
            </span>
            <div className="flex items-center gap-2 rounded-full border border-red-500/35 bg-red-500/15 px-4 py-2">
              <span className="text-sm font-medium text-red-200">Bekleyen Onaylar</span>
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">{waitingCount}</span>
            </div>
          </div>
        </div>

        {errorText && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {errorText}
          </div>
        )}
        {submitFeedback && (
          <div
            className={`mb-4 rounded-xl px-4 py-3 text-sm border ${
              submitFeedback.type === 'success'
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                : 'border-red-500/35 bg-red-500/15 text-red-200'
            }`}
          >
            {submitFeedback.message}
          </div>
        )}

        <div className="grid min-h-[680px] grid-cols-1 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/55 shadow-2xl shadow-cyan-900/10 lg:grid-cols-[360px,1fr]">
          <aside className="border-r border-white/10 bg-slate-900/70">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <h2 className="text-sm font-semibold text-slate-100">Hasta Listesi</h2>
              <span className="text-xs text-slate-400">{patients.length} kayit</span>
            </div>

            <div className="max-h-[620px] overflow-y-auto">
              {loading ? (
                <div className="px-4 py-6 text-sm text-slate-400">Kayitlar yukleniyor...</div>
              ) : patients.length === 0 ? (
                <div className="px-4 py-6 text-sm text-slate-400">Kayit bulunamadi.</div>
              ) : (
                patients.map((patient) => {
                  const active = String(selectedPatientId) === String(patient.id);
                  const waiting = patient.islem_durumu === 'insana_devredildi';
                  return (
                    <button
                      key={patient.id}
                      onClick={() => setSelectedPatientId(patient.id)}
                      className={`w-full border-b border-white/5 px-4 py-4 text-left transition ${
                        active ? 'bg-cyan-500/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-100">
                            {patient.ad} {patient.soyad}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">{patient.telefon_numarasi}</p>
                        </div>
                        {waiting && (
                          <span className="mt-1 inline-flex h-2.5 w-2.5 rounded-full bg-red-500" aria-label="insana-devredildi" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex min-h-[680px] flex-col">
            {selectedPatient ? (
              <>
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-sky-500">
                      <UserRound className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">
                        {selectedPatient.ad} {selectedPatient.soyad}
                      </p>
                      <p className="text-xs text-slate-400">{selectedPatient.telefon_numarasi}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className={`h-2 w-2 rounded-full ${realtimeConnected ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    {realtimeConnected ? 'Realtime bagli' : 'Realtime baglanti bekliyor'}
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto bg-slate-950/40 px-6 py-6">
                  {selectedPatient.islem_durumu === 'insana_devredildi' ? (
                    <>
                      <div className="max-w-2xl rounded-2xl border border-amber-400/30 bg-amber-200/10 p-4 text-sm text-amber-100 shadow">
                        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-amber-200">
                          <AlertTriangle className="h-4 w-4" />
                          Bot to Admin Brifingi
                        </div>
                        <p className="leading-relaxed">
                          {selectedPatient.admin_bildirimi || 'Bu hasta icin bot brifingi bulunamadi.'}
                        </p>
                      </div>

                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <MessageCircle className="mb-3 h-10 w-10 text-slate-500" />
                      <p className="text-sm text-slate-400">Bu kayitta aktif insana devir brifingi yok.</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 bg-slate-900/65 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      value={instruction}
                      onChange={(e) => setInstruction(e.target.value)}
                      placeholder="Bota verilecek talimati yazin..."
                      className="h-11 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder-slate-400 outline-none ring-0 transition focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-500/25"
                      disabled={sendingInstruction}
                    />
                    <button
                      onClick={handleSendInstruction}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 px-5 text-sm font-semibold text-white transition hover:from-cyan-700 hover:to-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={!instruction.trim() || sendingInstruction}
                    >
                      <Send className="h-4 w-4" />
                      {sendingInstruction ? 'Gonderiliyor...' : 'Talimati Gonder'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Talimat backend uzerinden n8n akisina iletilir. Durum guncellemeleri realtime yansir.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center text-slate-400">
                <Phone className="mb-3 h-10 w-10 text-slate-500" />
                <p className="text-sm">Detaylari gormek icin soldan bir hasta secin.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
