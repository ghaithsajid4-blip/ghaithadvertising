import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardOverview } from './components/DashboardOverview';
import { PagesManager } from './components/PagesManager';
import { AdsManagerTable } from './components/AdsManagerTable';
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { AICopilotDrawer } from './components/AICopilotDrawer';
import { MetaTokenSettings } from './components/MetaTokenSettings';
import { CampaignWizardModal } from './components/CampaignWizardModal';
import { MetaOmnichannelHub } from './components/MetaOmnichannelHub';
import { MarketingTasksDrawer } from './components/MarketingTasksDrawer';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { AdCreativePreviewModal } from './components/AdCreativePreviewModal';
import {
  MetaTokenConfig,
  MetaPage,
  MetaAdAccount,
  CampaignListItem,
  DEFAULT_FALLBACK_PAGES,
  DEFAULT_FALLBACK_AD_ACCOUNTS,
  MetaNotification,
} from './types';
import { calculateMessagingMetrics } from './utils/messagingMetrics';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('DASHBOARD');

  // Token Config State
  const [tokenConfig, setTokenConfig] = useState<MetaTokenConfig>(() => {
    const saved = localStorage.getItem('META_TOKEN_CONFIG');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore invalid json
      }
    }
    return { accessToken: '', isValid: false };
  });

  // Meta Entities State - Real entities only (no demo/mock placeholders)
  const [pages, setPages] = useState<MetaPage[]>([]);
  const [selectedPage, setSelectedPage] = useState<MetaPage | null>(null);

  const [adAccounts, setAdAccounts] = useState<MetaAdAccount[]>([]);
  const [selectedAdAccount, setSelectedAdAccount] = useState<MetaAdAccount | null>(null);

  const [campaigns, setCampaigns] = useState<CampaignListItem[]>([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState<boolean>(false);

  // Campaign Wizard Modal State
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);

  // Marketing Tasks Drawer State
  const [isTasksDrawerOpen, setIsTasksDrawerOpen] = useState<boolean>(false);

  // Command Palette State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Ad Creative Preview Modal State
  const [isAdPreviewOpen, setIsAdPreviewOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dark / Light Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('META_DARK_MODE') === 'true';
  });

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('META_DARK_MODE', String(next));
      return next;
    });
  };

  // Real-time Notifications System State (Real notifications only)
  const [notifications, setNotifications] = useState<MetaNotification[]>([]);

  const handleAddNotification = (newNotif: MetaNotification) => {
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const handleSimulateNotification = () => {
    // Generate real time test notification
    const timeNow = new Date().toLocaleTimeString('ar-IQ', {
      hour: '2-digit',
      minute: '2-digit',
    });

    handleAddNotification({
      id: `live_sync_${Date.now()}`,
      type: 'CAMPAIGN_STATUS',
      title: '🔄 مزامنة بيانات Meta المباشرة',
      message: `تم تحديث بيانات الحساب الإعلاني "${selectedAdAccount?.name || 'الرئيسي'}" مباشرة من Meta Marketing API.`,
      timestamp: timeNow,
      read: false,
      priority: 'medium',
      accountName: selectedAdAccount?.name,
    });
  };

  // Auto-verify token on mount or when tokenConfig changes
  useEffect(() => {
    if (tokenConfig.accessToken) {
      verifyAndFetchMetaEntities(tokenConfig.accessToken);
    }
  }, [tokenConfig.accessToken]);

  // Fetch campaigns and live account details whenever ad account changes
  useEffect(() => {
    if (selectedAdAccount && tokenConfig.accessToken) {
      fetchLiveCampaigns(selectedAdAccount.id, tokenConfig.accessToken);
      fetchLiveAdAccountDetails(selectedAdAccount.id, tokenConfig.accessToken);
    }
  }, [selectedAdAccount?.id]);

  const fetchLiveAdAccountDetails = async (adAccountId: string, token: string) => {
    try {
      const resp = await fetch('/api/meta/adaccount-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adAccountId, accessToken: token }),
      });
      const data = await resp.json();
      if (data.success && data.account) {
        setSelectedAdAccount((prev) => (prev ? { ...prev, ...data.account } : data.account));
        setAdAccounts((prev) =>
          prev.map((acc) => (acc.id === data.account.id ? { ...acc, ...data.account } : acc))
        );
      }
    } catch (err) {
      console.warn('Could not fetch live ad account details:', err);
    }
  };

  const verifyAndFetchMetaEntities = async (token: string) => {
    setIsLoadingMeta(true);
    try {
      // 1. Test token
      const testResp = await fetch('/api/meta/test-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: token }),
      });

      const contentType = testResp.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('السيرفر الخلفي غير متاح (404 / Non-JSON). هذا التطبيق متكامل (Full-Stack) ويحتاج سيرفر Node.js/Express للعمل مع Meta API. ينصح بالنشر على Render أو Railway بدلاً من الاستضافة الساكنة.');
      }

      const testData = await testResp.json();

      if (testData.success) {
        const updatedConfig: MetaTokenConfig = {
          accessToken: token,
          isValid: true,
          user: testData.user,
          permissions: testData.permissions,
          lastError: undefined,
        };
        setTokenConfig(updatedConfig);
        localStorage.setItem('META_TOKEN_CONFIG', JSON.stringify(updatedConfig));

        const realPages = testData.pages || [];
        setPages(realPages);
        if (realPages.length > 0) {
          setSelectedPage(realPages[0]);
        } else {
          setSelectedPage(null);
        }

        const realAdAccounts = testData.adAccounts || [];
        setAdAccounts(realAdAccounts);
        if (realAdAccounts.length > 0) {
          setSelectedAdAccount(realAdAccounts[0]);
        } else {
          setSelectedAdAccount(null);
        }
      } else {
        const errorMsg = testData.error || 'تعذر الاتصال بـ Meta Graph API. يرجى التأكد من صحة التوكن.';
        setTokenConfig((prev) => ({ ...prev, isValid: false, lastError: errorMsg }));
      }
    } catch (err: any) {
      console.error('Meta Token verification error:', err);
      setTokenConfig((prev) => ({
        ...prev,
        isValid: false,
        lastError: err.message || 'حدث خطأ أثناء الاتصال بشبكة Meta',
      }));
    } finally {
      setIsLoadingMeta(false);
    }
  };

  const fetchLiveCampaigns = async (adAccountId: string, token: string) => {
    setIsLoadingMeta(true);
    try {
      const resp = await fetch('/api/meta/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adAccountId, accessToken: token }),
      });

      const contentType = resp.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('Backend API endpoint /api/meta/campaigns returned non-JSON response.');
        return;
      }

      const data = await resp.json();
      if (data.success && Array.isArray(data.campaigns)) {
        const mapped: CampaignListItem[] = data.campaigns.map((c: any) => {
          const ins = c.insights?.data?.[0] || c.insights || {};
          const spend = parseFloat(c.spend ?? ins.spend ?? '0');
          const clicks = parseInt(c.clicks ?? ins.clicks ?? '0', 10);
          const impressions = parseInt(c.impressions ?? ins.impressions ?? '0', 10);
          const rawCtr = c.ctr ?? ins.ctr;
          const ctr = rawCtr ? parseFloat(rawCtr) : impressions > 0 ? (clicks / impressions) * 100 : 0;
          const rawRoas = ins.purchase_roas?.[0]?.value ?? c.roas ?? 0;
          const roas = typeof rawRoas === 'number' ? rawRoas : parseFloat(rawRoas || '0');
          const actions = ins.actions || c.actions;
          const msgMetrics = calculateMessagingMetrics(spend, clicks, c.objective, actions);

          // Support effective_status along with status
          const campaignStatus = (c.status || c.effective_status || 'PAUSED').toUpperCase();
          const normalizedStatus = campaignStatus.includes('ACTIVE')
            ? 'ACTIVE'
            : campaignStatus.includes('PAUSED')
            ? 'PAUSED'
            : campaignStatus.includes('ARCHIVED')
            ? 'ARCHIVED'
            : campaignStatus;

          return {
            id: c.id,
            name: c.name || `حملة إعلانية (${c.id})`,
            objective: c.objective || 'OUTCOME_TRAFFIC',
            status: normalizedStatus as any,
            dailyBudget: c.daily_budget ? parseInt(c.daily_budget, 10) / 100 : c.dailyBudget,
            lifetimeBudget: c.lifetime_budget ? parseInt(c.lifetime_budget, 10) / 100 : c.lifetimeBudget,
            createdTime: c.created_time || c.start_time || new Date().toISOString(),
            spend,
            impressions,
            clicks,
            ctr,
            roas,
            isRealMeta: true,
            actions,
            messages: msgMetrics.messages,
            costPerMessage: msgMetrics.costPerMessage,
            whatsappMessages: msgMetrics.whatsappMessages,
            costPerWhatsapp: msgMetrics.costPerWhatsapp,
            instagramMessages: msgMetrics.instagramMessages,
            costPerInstagram: msgMetrics.costPerInstagram,
            messengerMessages: msgMetrics.messengerMessages,
            costPerMessenger: msgMetrics.costPerMessenger,
          };
        });
        setCampaigns(mapped);
      }
    } catch (err) {
      console.error('Fetch campaigns error:', err);
    } finally {
      setIsLoadingMeta(false);
    }
  };

  const handleSaveToken = async (newToken: string) => {
    await verifyAndFetchMetaEntities(newToken);
  };

  const handleDisconnectToken = () => {
    const emptyConfig: MetaTokenConfig = {
      accessToken: '',
      isValid: false,
      user: undefined,
      permissions: [],
      lastError: undefined,
    };
    setTokenConfig(emptyConfig);
    localStorage.removeItem('META_TOKEN_CONFIG');
    setPages([]);
    setSelectedPage(null);
    setAdAccounts([]);
    setSelectedAdAccount(null);
    setCampaigns([]);
  };

  const handleAddCustomAccount = async (adAccountId: string) => {
    const token = tokenConfig.accessToken || 'demo_token';
    const resp = await fetch('/api/meta/add-custom-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adAccountId, accessToken: token }),
    });
    const data = await resp.json();
    if (!data.success) throw new Error(data.error || 'فشل جلب الحساب الإعلاني');

    setAdAccounts((prev) => {
      const exists = prev.some((a) => a.id === data.account.id);
      if (exists) return prev.map((a) => (a.id === data.account.id ? data.account : a));
      return [data.account, ...prev];
    });
    setSelectedAdAccount(data.account);
    if (tokenConfig.accessToken) {
      fetchLiveCampaigns(data.account.id, tokenConfig.accessToken);
    }
  };

  const handleAddCustomPage = async (pageId: string) => {
    const token = tokenConfig.accessToken || 'demo_token';
    const resp = await fetch('/api/meta/add-custom-page', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId, accessToken: token }),
    });
    const data = await resp.json();
    if (!data.success) throw new Error(data.error || 'فشل جلب الصفحة');

    setPages((prev) => {
      const exists = prev.some((p) => p.id === data.page.id);
      if (exists) return prev.map((p) => (p.id === data.page.id ? data.page : p));
      return [data.page, ...prev];
    });
    setSelectedPage(data.page);
  };

  const handleRefreshAllData = async () => {
    if (!tokenConfig.accessToken) {
      setActiveTab('META_SETTINGS');
      return;
    }
    setIsLoadingMeta(true);
    try {
      await verifyAndFetchMetaEntities(tokenConfig.accessToken);
      if (selectedAdAccount) {
        await Promise.all([
          fetchLiveCampaigns(selectedAdAccount.id, tokenConfig.accessToken),
          fetchLiveAdAccountDetails(selectedAdAccount.id, tokenConfig.accessToken),
        ]);
      }
      handleAddNotification({
        id: `sync_${Date.now()}`,
        type: 'CAMPAIGN_STATUS',
        title: '✅ تم جلب البيانات الحية بنجاح',
        message: `تمت مزامنة كافة بيانات الحملات والحساب الإعلاني الحقيقي من Meta Graph API مباشرة.`,
        timestamp: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
        read: false,
        priority: 'low',
        accountName: selectedAdAccount?.name,
      });
    } catch (err: any) {
      console.error('Manual refresh error:', err);
    } finally {
      setIsLoadingMeta(false);
    }
  };

  // Metrics aggregates
  const totalSpend = campaigns.reduce((acc, c) => acc + c.spend, 0);
  const totalImpressions = campaigns.reduce((acc, c) => acc + c.impressions, 0);
  const totalClicks = campaigns.reduce((acc, c) => acc + c.clicks, 0);
  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  return (
    <div className={`min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white transition-colors duration-200 dir-rtl ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F0F2F5] text-slate-900'
    }`}>
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        tokenConfig={tokenConfig}
        pages={pages}
        selectedPage={selectedPage}
        setSelectedPage={setSelectedPage}
        adAccounts={adAccounts}
        selectedAdAccount={selectedAdAccount}
        setSelectedAdAccount={setSelectedAdAccount}
        onOpenCampaignWizard={() => setIsWizardOpen(true)}
        onRefreshData={handleRefreshAllData}
        isLoadingMeta={isLoadingMeta}
        notifications={notifications}
        onMarkNotificationAsRead={handleMarkNotificationAsRead}
        onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
        onClearAllNotifications={handleClearAllNotifications}
        onSimulateNotification={handleSimulateNotification}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenTasksDrawer={() => setIsTasksDrawerOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'DASHBOARD' && (
          <DashboardOverview
            tokenConfig={tokenConfig}
            pages={pages}
            selectedPage={selectedPage}
            adAccounts={adAccounts}
            selectedAdAccount={selectedAdAccount}
            campaigns={campaigns}
            totalSpend={totalSpend}
            totalImpressions={totalImpressions}
            totalClicks={totalClicks}
            avgCtr={avgCtr}
            onOpenCampaignWizard={() => setIsWizardOpen(true)}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onAddNotification={handleAddNotification}
            onRefreshData={handleRefreshAllData}
          />
        )}

        {activeTab === 'PAGES_POSTS' && (
          <PagesManager
            tokenConfig={tokenConfig}
            pages={pages}
            selectedPage={selectedPage}
            setSelectedPage={setSelectedPage}
            onAddCustomPage={handleAddCustomPage}
            onRefreshPages={() => tokenConfig.accessToken && verifyAndFetchMetaEntities(tokenConfig.accessToken)}
          />
        )}

        {activeTab === 'ADS_MANAGER' && (
          <AdsManagerTable
            tokenConfig={tokenConfig}
            campaigns={campaigns}
            selectedAdAccount={selectedAdAccount}
            adAccounts={adAccounts}
            setSelectedAdAccount={setSelectedAdAccount}
            onOpenCampaignWizard={() => setIsWizardOpen(true)}
            onOpenAdPreview={() => setIsAdPreviewOpen(true)}
            onRefreshCampaigns={handleRefreshAllData}
            isLoading={isLoadingMeta}
          />
        )}

        {activeTab === 'ANALYTICS' && (
          <ReportsAnalytics
            tokenConfig={tokenConfig}
            selectedAdAccount={selectedAdAccount}
            onAddNotification={handleAddNotification}
          />
        )}

        {activeTab === 'AI_COPILOT' && <AICopilotDrawer onAddNotification={handleAddNotification} />}

        {activeTab === 'OMNICHANNEL' && (
          <MetaOmnichannelHub
            tokenConfig={tokenConfig}
            pages={pages}
            selectedPage={selectedPage}
            adAccounts={adAccounts}
            selectedAdAccount={selectedAdAccount}
          />
        )}

        {activeTab === 'META_SETTINGS' && (
          <MetaTokenSettings
            tokenConfig={tokenConfig}
            onSaveToken={handleSaveToken}
            isLoading={isLoadingMeta}
            onAddCustomAccount={handleAddCustomAccount}
            onAddCustomPage={handleAddCustomPage}
            onDisconnectToken={handleDisconnectToken}
          />
        )}
      </main>

      {/* Campaign Creation Modal */}
      <CampaignWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        tokenConfig={tokenConfig}
        pages={pages}
        adAccounts={adAccounts}
        selectedAdAccount={selectedAdAccount}
        onAddCustomPage={handleAddCustomPage}
        onCampaignCreated={(newCampaign) => {
          if (newCampaign) {
            setCampaigns((prev) => [newCampaign, ...prev]);
          }
          if (selectedAdAccount && tokenConfig.accessToken) {
            fetchLiveCampaigns(selectedAdAccount.id, tokenConfig.accessToken);
          }
        }}
      />
      {/* Marketing Tasks Drawer */}
      <MarketingTasksDrawer
        isOpen={isTasksDrawerOpen}
        onClose={() => setIsTasksDrawerOpen(false)}
        isDarkMode={isDarkMode}
      />

      {/* Global Command Palette (Ctrl+K) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenCampaignWizard={() => setIsWizardOpen(true)}
        onOpenTasksDrawer={() => setIsTasksDrawerOpen(true)}
        onOpenAdPreview={() => setIsAdPreviewOpen(true)}
        onToggleDarkMode={handleToggleDarkMode}
        isDarkMode={isDarkMode}
      />

      {/* Ad Creative Preview Modal */}
      <AdCreativePreviewModal
        isOpen={isAdPreviewOpen}
        onClose={() => setIsAdPreviewOpen(false)}
        campaigns={campaigns}
        pageName={selectedPage?.name || 'الصفحة الرسمية - Meta Suite'}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
