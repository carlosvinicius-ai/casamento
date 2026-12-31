import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Gift,
  Hotel,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminGuestsTab } from '../components/admin/AdminGuestsTab';
import { AdminGiftsTab } from '../components/admin/AdminGiftsTab';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';
import { AdminAccommodationsTab } from '../components/admin/AdminAccommodationsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { useAuth } from '../hooks/useAuth';
import { DEFAULT_WEDDING_SETTINGS } from '../hooks/useWeddingSettings';
import { listAllInvitationsWithGuests } from '../services/rsvpService';
import { listAllGiftsAdmin, listGiftPurchasesAdmin } from '../services/giftsService';
import { listAllMessagesAdmin } from '../services/messagesService';
import { listAllAccommodationsAdmin } from '../services/accommodationsService';
import { getWeddingSettings } from '../services/settingsService';
import type {
  Accommodation,
  Gift as GiftModel,
  GiftPurchase,
  Guest,
  GuestMessage,
  Invitation,
  WeddingSettings,
} from '../types/database';

type AdminTab = 'overview' | 'guests' | 'gifts' | 'messages' | 'accommodations' | 'settings';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Resumo', icon: LayoutDashboard },
  { id: 'guests', label: 'Convidados', icon: Users },
  { id: 'gifts', label: 'Presentes & Pix', icon: Gift },
  { id: 'messages', label: 'Recados', icon: MessageSquareHeart },
  { id: 'accommodations', label: 'Hospedagens', icon: Hotel },
  { id: 'settings', label: 'Configurações', icon: Settings },
];

export function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [invitations, setInvitations] = useState<Array<Invitation & { guests: Guest[] }>>([]);
  const [gifts, setGifts] = useState<GiftModel[]>([]);
  const [purchases, setPurchases] = useState<
    Array<GiftPurchase & { gifts: Pick<GiftModel, 'title' | 'category'> | null }>
  >([]);
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [settings, setSettings] = useState<WeddingSettings>(DEFAULT_WEDDING_SETTINGS);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [invData, giftsData, purchasesData, messagesData, accData, settingsData] =
        await Promise.all([
          listAllInvitationsWithGuests(),
          listAllGiftsAdmin(),
          listGiftPurchasesAdmin(),
          listAllMessagesAdmin(),
          listAllAccommodationsAdmin(),
          getWeddingSettings(),
        ]);

      setInvitations(invData);
      setGifts(giftsData);
      setPurchases(purchasesData);
      setMessages(messagesData);
      setAccommodations(accData);
      if (settingsData) {
        setSettings({ ...DEFAULT_WEDDING_SETTINGS, ...settingsData });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar dados do painel. Verifique sua conexão.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border-hairline bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo variant="monogram" tone="ink" className="h-9 w-14" />
            <div>
              <p className="text-sm font-extrabold tracking-tight text-ink">Painel dos Noivos</p>
              <p className="font-tech text-[10px] text-ink-subtle">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refreshAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ver Site</span>
            </Link>

            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-fuchsia"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>

        {/* Navegação de Abas */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-5 sm:px-8">
          <nav className="flex gap-2 pb-3 pt-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'bg-fuchsia text-white shadow-[0_8px_20px_-6px_rgba(230,0,103,0.5)]'
                      : 'bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {activeTab === 'overview' && (
          <AdminOverviewTab
            invitations={invitations}
            purchases={purchases}
            messages={messages}
          />
        )}

        {activeTab === 'guests' && (
          <AdminGuestsTab invitations={invitations} onRefresh={refreshAll} />
        )}

        {activeTab === 'gifts' && (
          <AdminGiftsTab gifts={gifts} purchases={purchases} onRefresh={refreshAll} />
        )}

        {activeTab === 'messages' && (
          <AdminMessagesTab messages={messages} onRefresh={refreshAll} />
        )}

        {activeTab === 'accommodations' && (
          <AdminAccommodationsTab accommodations={accommodations} onRefresh={refreshAll} />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsTab settings={settings} onRefresh={refreshAll} />
        )}
      </main>
    </div>
  );
}
