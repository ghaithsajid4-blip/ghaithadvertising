import React, { useState, useEffect } from 'react';
import {
  Search,
  LayoutDashboard,
  FileText,
  Megaphone,
  BarChart3,
  Bot,
  MessageSquare,
  Settings,
  PlusCircle,
  ListTodo,
  Moon,
  Sun,
  X,
  Command,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: string) => void;
  onOpenCampaignWizard: () => void;
  onOpenTasksDrawer: () => void;
  onOpenAdPreview?: () => void;
  onToggleDarkMode?: () => void;
  isDarkMode?: boolean;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'NAVIGATION' | 'ACTION';
  icon: React.ReactNode;
  action: () => void;
  badge?: string;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onOpenCampaignWizard,
  onOpenTasksDrawer,
  onOpenAdPreview,
  onToggleDarkMode,
  isDarkMode = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle modal with Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent or state
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const commands: CommandItem[] = [
    {
      id: 'nav_dashboard',
      title: 'لوحة التحكم الرئيسية (Overview)',
      subtitle: 'الانتقال إلى نظرة عامة على المؤشرات والأداء الأسبوعي',
      category: 'NAVIGATION',
      icon: <LayoutDashboard className="w-4 h-4 text-blue-500" />,
      action: () => {
        onNavigateTab('DASHBOARD');
        onClose();
      },
      badge: 'Tab 1',
    },
    {
      id: 'nav_ads_manager',
      title: 'مدير الإعلانات (Ads Manager Table)',
      subtitle: 'عرض جدول الحملات الإعلانية ومقارنة الأداء والنتائج',
      category: 'NAVIGATION',
      icon: <Megaphone className="w-4 h-4 text-emerald-500" />,
      action: () => {
        onNavigateTab('ADS_MANAGER');
        onClose();
      },
      badge: 'Tab 2',
    },
    {
      id: 'nav_pages',
      title: 'إدارة الصفحات والمنشورات (Pages & Posts)',
      subtitle: 'متابعة منشورات صفحات فيسبوك وإنستغرام',
      category: 'NAVIGATION',
      icon: <FileText className="w-4 h-4 text-purple-500" />,
      action: () => {
        onNavigateTab('PAGES_POSTS');
        onClose();
      },
      badge: 'Tab 3',
    },
    {
      id: 'nav_analytics',
      title: 'التحليلات والتقارير المتقدمة (Analytics & Heatmap)',
      subtitle: 'خريطة التفاعل ومقارنة نتائج المنصات',
      category: 'NAVIGATION',
      icon: <BarChart3 className="w-4 h-4 text-amber-500" />,
      action: () => {
        onNavigateTab('ANALYTICS');
        onClose();
      },
      badge: 'Tab 4',
    },
    {
      id: 'nav_omnichannel',
      title: 'مركز المحادثات الموحد (Omnichannel Messaging)',
      subtitle: 'إدارة رسائل واتساب وفيسبوك وإنستغرام في مكان واحد',
      category: 'NAVIGATION',
      icon: <MessageSquare className="w-4 h-4 text-teal-500" />,
      action: () => {
        onNavigateTab('OMNICHANNEL');
        onClose();
      },
      badge: 'Tab 5',
    },
    {
      id: 'nav_ai_copilot',
      title: 'المساعد الذكي (AI Marketing Copilot)',
      subtitle: 'استشارات وتحليلات ذكية بواسطة Gemini AI',
      category: 'NAVIGATION',
      icon: <Bot className="w-4 h-4 text-indigo-500" />,
      action: () => {
        onNavigateTab('AI_COPILOT');
        onClose();
      },
      badge: 'AI',
    },
    {
      id: 'nav_settings',
      title: 'إعدادات ربط Meta API والتوكن',
      subtitle: 'إدارة توكن الوصول وفحص سلامة الاتصال',
      category: 'NAVIGATION',
      icon: <Settings className="w-4 h-4 text-slate-500" />,
      action: () => {
        onNavigateTab('META_SETTINGS');
        onClose();
      },
    },
    {
      id: 'action_create_campaign',
      title: 'إنشاء حملة إعلانية جديدة (New Campaign)',
      subtitle: 'فتح معالج إنشاء الحملات الإعلانية الخطوة بخطوة',
      category: 'ACTION',
      icon: <PlusCircle className="w-4 h-4 text-blue-600" />,
      action: () => {
        onClose();
        onOpenCampaignWizard();
      },
      badge: 'Action',
    },
    {
      id: 'action_open_tasks',
      title: 'فتح قائمة المهام والتذكيرات (Marketing Tasks)',
      subtitle: 'إدارة تذكيرات التسويق والأوامر الصوتية والتنبيهات',
      category: 'ACTION',
      icon: <ListTodo className="w-4 h-4 text-indigo-600" />,
      action: () => {
        onClose();
        onOpenTasksDrawer();
      },
      badge: 'Tasks',
    },
    {
      id: 'action_open_ad_preview',
      title: 'معاينة الإعلانات الحية (Ad Creative Preview)',
      subtitle: 'معاينة ظهور إعلانات فيسبوك وإنستغرام في Feed و Story قبل الإطلاق',
      category: 'ACTION',
      icon: <Sparkles className="w-4 h-4 text-pink-500" />,
      action: () => {
        onClose();
        if (onOpenAdPreview) onOpenAdPreview();
      },
      badge: 'Preview',
    },
    {
      id: 'action_toggle_dark',
      title: isDarkMode ? 'تفعيل المظهر الفاتح (Light Mode)' : 'تفعيل المظهر الليلي (Dark Mode)',
      subtitle: 'تغيير ألوان الواجهة بين الوضع الليلي والنهاري',
      category: 'ACTION',
      icon: isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />,
      action: () => {
        if (onToggleDarkMode) onToggleDarkMode();
        onClose();
      },
      badge: 'Theme',
    },
  ];

  const filteredCommands = commands.filter((cmd) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.id.toLowerCase().includes(q)
    );
  });

  const handleKeyDownModal = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20 text-right dir-rtl" dir="rtl">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        className={`relative mx-auto max-w-xl rounded-2xl shadow-2xl border transition-all overflow-hidden ${
          isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
        onKeyDown={handleKeyDownModal}
      >
        {/* Search Bar Input */}
        <div className={`flex items-center px-4 border-b ${
          isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-slate-100 bg-slate-50/50'
        }`}>
          <Search className="w-5 h-5 text-slate-400 shrink-0 ml-3" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="ابحث عن صفحة، إجراء، أو أمر سريع... (Ctrl + K)"
            className={`w-full py-4 text-sm font-bold bg-transparent outline-none ${
              isDarkMode ? 'placeholder-slate-500 text-white' : 'placeholder-slate-400 text-slate-900'
            }`}
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold">لم يتم العثور على أمر مطابق لـ "{searchQuery}"</p>
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? isDarkMode
                        ? 'bg-indigo-600/30 border border-indigo-500/40 text-white'
                        : 'bg-indigo-50 border border-indigo-200 text-indigo-950'
                      : isDarkMode
                      ? 'hover:bg-slate-800/60 text-slate-200'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isDarkMode ? 'bg-slate-800' : 'bg-slate-100'
                    }`}>
                      {cmd.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold leading-snug">{cmd.title}</h4>
                      <p className={`text-[11px] font-medium ${
                        isDarkMode ? 'text-slate-400' : 'text-slate-500'
                      }`}>
                        {cmd.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {cmd.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {cmd.badge}
                      </span>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Helper */}
        <div className={`p-3 border-t text-[11px] flex items-center justify-between ${
          isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
        }`}>
          <div className="flex items-center gap-3 font-medium">
            <span>استخدم <kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">↑</kbd> <kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">↓</kbd> للتنقل</span>
            <span><kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">Enter</kbd> للاختيار</span>
            <span><kbd className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">ESC</kbd> للإغلاق</span>
          </div>
          <span className="font-bold text-indigo-600 flex items-center gap-1">
            <Command className="w-3 h-3" /> Meta Quick Cmd
          </span>
        </div>
      </div>
    </div>
  );
};
