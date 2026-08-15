import React from 'react';
import {
  LayoutDashboard,
  Megaphone,
  BarChart3,
  Bot,
  Settings,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Facebook,
  Instagram,
  Layers,
  Building2,
  Moon,
  Sun,
  ListTodo,
  Search,
  Command,
  RefreshCw,
} from 'lucide-react';
import { MetaPage, MetaAdAccount, MetaTokenConfig, MetaNotification } from '../types';
import { NotificationsDropdown } from './NotificationsDropdown';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tokenConfig: MetaTokenConfig;
  pages: MetaPage[];
  selectedPage: MetaPage | null;
  setSelectedPage: (page: MetaPage) => void;
  adAccounts: MetaAdAccount[];
  selectedAdAccount: MetaAdAccount | null;
  setSelectedAdAccount: (account: MetaAdAccount) => void;
  onOpenCampaignWizard: () => void;
  onRefreshData?: () => void;
  isLoadingMeta?: boolean;
  notifications?: MetaNotification[];
  onMarkNotificationAsRead?: (id: string) => void;
  onMarkAllNotificationsAsRead?: () => void;
  onClearAllNotifications?: () => void;
  onSimulateNotification?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenTasksDrawer?: () => void;
  onOpenCommandPalette?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  tokenConfig,
  pages,
  selectedPage,
  setSelectedPage,
  adAccounts,
  selectedAdAccount,
  setSelectedAdAccount,
  onOpenCampaignWizard,
  onRefreshData,
  isLoadingMeta = false,
  notifications = [],
  onMarkNotificationAsRead = () => {},
  onMarkAllNotificationsAsRead = () => {},
  onClearAllNotifications = () => {},
  onSimulateNotification,
  isDarkMode = false,
  onToggleDarkMode,
  onOpenTasksDrawer,
  onOpenCommandPalette,
}) => {
  return (
    <header className={`border-b text-slate-900 sticky top-0 z-40 shadow-xs transition-colors duration-200 ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'
    }`} dir="rtl">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 text-white font-black text-xl">
            M
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight flex items-center gap-2 text-slate-900">
              Meta Ads Suite
              <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                USD ($)
              </span>
              <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                🇮🇶 العراق (بغداد UTC+3)
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">نظام إعلاني حي يرتبط بـ Meta Marketing API مباشرة ($ USD)</p>
          </div>
        </div>

        {/* Account & Page Quick Selectors */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Selected Page */}
          {pages.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-medium">
              <Facebook className="w-3.5 h-3.5 text-blue-600" />
              <select
                value={selectedPage?.id || ''}
                onChange={(e) => {
                  const p = pages.find((pg) => pg.id === e.target.value);
                  if (p) setSelectedPage(p);
                }}
                className="bg-transparent border-none outline-none cursor-pointer text-slate-800 font-bold"
              >
                {pages.map((p) => (
                  <option key={p.id} value={p.id} className="bg-white text-slate-900">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Selected Ad Account */}
          {adAccounts.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-medium">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <select
                value={selectedAdAccount?.id || ''}
                onChange={(e) => {
                  const acc = adAccounts.find((a) => a.id === e.target.value);
                  if (acc) setSelectedAdAccount(acc);
                }}
                className="bg-transparent border-none outline-none cursor-pointer text-slate-800 font-bold"
              >
                {adAccounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-white text-slate-900">
                    {a.name} ({a.currency})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Meta Live Connection Pill */}
          {tokenConfig.isValid ? (
            <div
              onClick={() => setActiveTab('META_SETTINGS')}
              className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-100 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Meta Graph API Live</span>
            </div>
          ) : (
            <div
              onClick={() => setActiveTab('META_SETTINGS')}
              className="flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer hover:bg-amber-100 transition"
            >
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>ربط التوكن الحقيقي</span>
            </div>
          )}

          {/* Direct Live Meta Fetch Button */}
          {onRefreshData && (
            <button
              onClick={onRefreshData}
              disabled={isLoadingMeta}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black transition cursor-pointer border shadow-xs ${
                isLoadingMeta
                  ? 'bg-blue-100 border-blue-300 text-blue-800 cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 active:scale-95'
              }`}
              title="إعادة جلب ومزامنة كافة بيانات الحساب الإعلاني والحملات الحقيقية من Meta Graph API مباشرة"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMeta ? 'animate-spin text-blue-700' : 'text-white'}`} />
              <span>{isLoadingMeta ? 'جاري جلب البيانات...' : 'جلب البيانات الحية'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Direct Live Meta Fetch Button (Visible on all screen sizes) */}
          {onRefreshData && (
            <button
              onClick={onRefreshData}
              disabled={isLoadingMeta}
              className={`flex lg:hidden items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer border shadow-xs ${
                isLoadingMeta
                  ? 'bg-blue-100 text-blue-800 border-blue-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
              }`}
              title="جلب البيانات الحية من Meta"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMeta ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">جلب البيانات الحية</span>
            </button>
          )}
          {/* Command Palette Trigger Button */}
          <button
            onClick={onOpenCommandPalette}
            className={`hidden sm:flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="البحث السريع والتنقل الأوامر (Ctrl + K)"
          >
            <Search className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden md:inline">أمر سريع</span>
            <kbd className="text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 rounded shadow-xs text-slate-600 dark:text-slate-300">
              Ctrl K
            </kbd>
          </button>

          {/* Dark / Light Mode Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-center ${
              isDarkMode
                ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title={isDarkMode ? 'التحويل للوضع النهاري' : 'التحويل للوضع الليلي'}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Marketing Tasks Drawer Toggle Button */}
          <button
            onClick={onOpenTasksDrawer}
            className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-center relative ${
              isDarkMode
                ? 'bg-slate-800 text-indigo-300 border-slate-700 hover:bg-slate-700'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
            }`}
            title="قائمة مهام وتذكيرات التسويق"
          >
            <ListTodo className="w-4 h-4" />
          </button>

          {/* Real-time Notifications Dropdown */}
          <NotificationsDropdown
            notifications={notifications}
            onMarkAsRead={onMarkNotificationAsRead}
            onMarkAllAsRead={onMarkAllNotificationsAsRead}
            onClearAll={onClearAllNotifications}
            onSimulateNotification={onSimulateNotification}
            onSelectTab={setActiveTab}
          />

          {/* Main CTA: Create Campaign Button */}
          <button
            onClick={onOpenCampaignWizard}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-blue-500/20 transition transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>إنشاء حملة إعلانية</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 scrollbar-none text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('DASHBOARD')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'DASHBOARD'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-blue-600" />
            <span>لوحة التحكم الرئيسية</span>
          </button>

          <button
            onClick={() => setActiveTab('PAGES_POSTS')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'PAGES_POSTS'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Facebook className="w-4 h-4 text-blue-600" />
            <span>الصفحات والمنشورات</span>
          </button>

          <button
            onClick={() => setActiveTab('ADS_MANAGER')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'ADS_MANAGER'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Megaphone className="w-4 h-4 text-indigo-600" />
            <span>إدارة الحملات (Meta Ads Manager)</span>
          </button>

          <button
            onClick={() => setActiveTab('ANALYTICS')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'ANALYTICS'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>التقارير والإحصائيات المباشرة</span>
          </button>

          <button
            onClick={() => setActiveTab('AI_COPILOT')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'AI_COPILOT'
                ? 'bg-violet-50 text-violet-700 border border-violet-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Bot className="w-4 h-4 text-violet-600" />
            <span>مساعد الذكاء الاصطناعي</span>
          </button>

          <button
            onClick={() => setActiveTab('OMNICHANNEL')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ${
              activeTab === 'OMNICHANNEL'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4 text-blue-600" />
            <span>خدمات Meta الموحدة (Omnichannel Suite)</span>
          </button>

          <button
            onClick={() => setActiveTab('META_SETTINGS')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition whitespace-nowrap ms-auto ${
              activeTab === 'META_SETTINGS'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-700" />
            <span>إعدادات الاتصال بـ Meta</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
