import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles,
  Tag,
  ListTodo,
  Mic,
  MicOff,
  Volume2,
  Repeat,
  Bell,
  BellRing,
} from 'lucide-react';

export interface TaskItem {
  id: string;
  title: string;
  category: 'CAMPAIGN' | 'REPORT' | 'CREATIVE' | 'META_DEADLINE' | 'GENERAL';
  dueDate: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  completed: boolean;
  recurrence?: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  enablePushNotif?: boolean;
}

interface MarketingTasksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const MarketingTasksDrawer: React.FC<MarketingTasksDrawerProps> = ({
  isOpen,
  onClose,
  isDarkMode = false,
}) => {
  const [tasks, setTasks] = useState<TaskItem[]>(() => [
    {
      id: 'task_meta_1',
      title: 'موعد Meta النهائي: تحديث توكن الوصول وتجديد تصاريح Graph API الأسبوعية',
      category: 'META_DEADLINE',
      dueDate: 'كل إثنين - 09:00 AM',
      priority: 'HIGH',
      completed: false,
      recurrence: 'WEEKLY',
      enablePushNotif: true,
    },
    {
      id: 'task_1',
      title: 'مراجعة أداء حملة عروض الصيف ومقارنة الـ CTR والـ CPC الحقيقي',
      category: 'CAMPAIGN',
      dueDate: 'اليوم - 05:00 PM',
      priority: 'HIGH',
      completed: false,
      recurrence: 'DAILY',
      enablePushNotif: true,
    },
    {
      id: 'task_2',
      title: 'إرسال تقرير الأداء الأسبوعي وتحديث ميزانية الحسابات الإعلانية',
      category: 'REPORT',
      dueDate: 'غداً - 10:00 AM',
      priority: 'MEDIUM',
      completed: false,
      recurrence: 'WEEKLY',
      enablePushNotif: false,
    },
    {
      id: 'task_3',
      title: 'تحديث تصاميم الإعلانات المستهدفة وتجديد الصور لمنع الإجهاد الإعلاني',
      category: 'CREATIVE',
      dueDate: '2026-08-08',
      priority: 'LOW',
      completed: true,
      recurrence: 'MONTHLY',
    },
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<TaskItem['category']>('CAMPAIGN');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskItem['priority']>('MEDIUM');
  const [newTaskDate, setNewTaskDate] = useState('اليوم');
  const [newTaskRecurrence, setNewTaskRecurrence] = useState<TaskItem['recurrence']>('NONE');
  const [enablePushForNewTask, setEnablePushForNewTask] = useState<boolean>(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // Notification Push Permission State
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setPushPermission(perm);
        if (perm === 'granted') {
          new Notification('🔔 تم تفعيل التنبيهات المباشرة بنجاح', {
            body: 'ستصلك تذكيرات دورية بمواعيد Meta النهائية ومهامك المجدولة بنجاح.',
            icon: '/favicon.ico',
          });
        }
      } catch (e) {
        console.error('Push notification permission error:', e);
      }
    } else {
      alert('المتصفح الحالي لا يدعم التنبيهات المنبثقة (Push Notifications).');
    }
  };

  const handleToggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('عذراً، متصفحك الحالي لا يدعم التعرف الصوتي المباشر. يرجى استخدام متصفح Chrome أو Edge.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-SA';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceTranscript('جاري الاستماع لصوتك الآن...');
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setNewTaskTitle(transcript);
        setVoiceTranscript(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  if (!isOpen) return null;

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const item: TaskItem = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      category: newTaskCategory,
      dueDate: newTaskDate || 'اليوم',
      priority: newTaskPriority,
      completed: false,
      recurrence: newTaskRecurrence,
      enablePushNotif: enablePushForNewTask,
    };

    setTasks([item, ...tasks]);
    setNewTaskTitle('');

    // Trigger Browser Push Notification if enabled & granted
    if (enablePushForNewTask && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('📅 تم إضافة تذكير مجدول جديد', {
        body: `المهمة: ${newTaskTitle} (${newTaskRecurrence !== 'NONE' ? `تكرار: ${getRecurrenceText(newTaskRecurrence)}` : 'بدون تكرار'})`,
      });
    }
  };

  const getRecurrenceText = (rec?: TaskItem['recurrence']) => {
    switch (rec) {
      case 'DAILY':
        return 'يتكرر يومياً';
      case 'WEEKLY':
        return 'يتكرر أسبوعياً';
      case 'MONTHLY':
        return 'يتكرر شهرياً';
      default:
        return 'بدون تكرار';
    }
  };

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'PENDING') return !t.completed;
    if (filter === 'COMPLETED') return t.completed;
    return true;
  });

  const getCategoryBadge = (cat: TaskItem['category']) => {
    switch (cat) {
      case 'META_DEADLINE':
        return <span className="bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">⏰ موعد Meta النهائي</span>;
      case 'CAMPAIGN':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-md">حملة إعلانية</span>;
      case 'REPORT':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md">تقارير</span>;
      case 'CREATIVE':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-md">تصاميم وسائط</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-md">عام</span>;
    }
  };

  const getPriorityDot = (p: TaskItem['priority']) => {
    if (p === 'HIGH') return <span className="w-2 h-2 rounded-full bg-red-500" title="أولوية عالية" />;
    if (p === 'MEDIUM') return <span className="w-2 h-2 rounded-full bg-amber-500" title="أولوية متوسطة" />;
    return <span className="w-2 h-2 rounded-full bg-blue-500" title="أولوية منخفضة" />;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden text-right" dir="rtl">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className={`w-screen max-w-md shadow-2xl flex flex-col ${
          isDarkMode ? 'bg-slate-900 text-white border-l border-slate-800' : 'bg-white text-slate-900'
        }`}>
          {/* Header */}
          <div className={`p-5 flex items-center justify-between border-b ${
            isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-900 text-white border-slate-800'
          }`}>
            <div className="flex items-center gap-2.5">
              <ListTodo className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="font-black text-sm text-white">قائمة مهام وتذكيرات التسويق (To-Do & Reminders)</h3>
                <p className="text-[11px] text-slate-400 font-medium">تذكيرات متكررة، أوامر صوتية، وتنبيهات مواعيد Meta</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Push Notification Banner */}
          <div className={`px-4 py-2.5 border-b text-xs flex items-center justify-between ${
            pushPermission === 'granted'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-indigo-50 border-indigo-200 text-indigo-900'
          }`}>
            <div className="flex items-center gap-2">
              <BellRing className={`w-4 h-4 ${pushPermission === 'granted' ? 'text-emerald-600' : 'text-indigo-600 animate-bounce'}`} />
              <span className="font-bold">
                {pushPermission === 'granted'
                  ? 'التنبيهات المنبثقة (Push Notifications) مفعلة 🔔'
                  : 'تفعيل التنبيهات المباشرة لمواعيد Meta'}
              </span>
            </div>

            {pushPermission !== 'granted' && (
              <button
                onClick={requestNotificationPermission}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
              >
                تفعيل الآن
              </button>
            )}
          </div>

          {/* Quick Add Task Form */}
          <div className={`p-4 border-b space-y-3 ${
            isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="relative flex items-center gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="إضافة تذكير أو مهمة جديدة (أو انقر الأيقونة للإملاء)..."
                className={`w-full p-2.5 pl-10 rounded-xl text-xs font-bold outline-none border transition ${
                  isDarkMode
                    ? 'bg-slate-950 border-slate-800 text-white focus:border-indigo-500'
                    : 'bg-white border-slate-200 text-slate-900 focus:border-indigo-600'
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTask();
                }}
              />

              {/* Voice Command Dictation Button */}
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`p-2 rounded-lg transition cursor-pointer flex items-center justify-center shrink-0 ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30'
                    : isDarkMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
                title={isListening ? 'إيقاف الاستماع الصوتي' : 'إضافة عبر الأمر الصوتي المباشر'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-indigo-600" />}
              </button>
            </div>

            {isListening && (
              <div className="flex items-center gap-2 text-xs text-red-600 font-bold animate-pulse bg-red-50 p-2 rounded-lg border border-red-200">
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>جاري الاستماع لصوتك باللغة العربية... تحدث الآن وسيتم تحويله لنص تلقائي.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">نوع التذكير:</label>
                <select
                  value={newTaskCategory}
                  onChange={(e: any) => setNewTaskCategory(e.target.value)}
                  className={`w-full p-1.5 rounded-lg text-xs font-bold outline-none border cursor-pointer ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="CAMPAIGN">حملة إعلانية</option>
                  <option value="META_DEADLINE">⏰ موعد Meta النهائي</option>
                  <option value="REPORT">تقرير أداء</option>
                  <option value="CREATIVE">تصميم وسائط</option>
                  <option value="GENERAL">عام</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">التكرار (Recurring):</label>
                <select
                  value={newTaskRecurrence}
                  onChange={(e: any) => setNewTaskRecurrence(e.target.value)}
                  className={`w-full p-1.5 rounded-lg text-xs font-bold outline-none border cursor-pointer ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="NONE">بدون تكرار</option>
                  <option value="DAILY">🔄 يتكرر يومياً</option>
                  <option value="WEEKLY">🔄 يتكرر أسبوعياً</option>
                  <option value="MONTHLY">🔄 يتكرر شهرياً</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs pt-1">
              <select
                value={newTaskPriority}
                onChange={(e: any) => setNewTaskPriority(e.target.value)}
                className={`p-1.5 rounded-lg text-xs font-bold outline-none border cursor-pointer ${
                  isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="HIGH">أولوية عاجلة</option>
                <option value="MEDIUM">أولوية متوسطة</option>
                <option value="LOW">أولوية هادئة</option>
              </select>

              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enablePushForNewTask}
                  onChange={(e) => setEnablePushForNewTask(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>تنبيه منبثق 🔔</span>
              </label>

              <button
                onClick={handleAddTask}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة المهمة
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className={`flex items-center gap-1 px-4 py-2 border-b text-xs font-bold ${
            isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-100'
          }`}>
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition ${
                filter === 'ALL'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              الكل ({tasks.length})
            </button>
            <button
              onClick={() => setFilter('PENDING')}
              className={`px-3 py-1 rounded-lg transition ${
                filter === 'PENDING'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              المعلقة ({tasks.filter((t) => !t.completed).length})
            </button>
            <button
              onClick={() => setFilter('COMPLETED')}
              className={`px-3 py-1 rounded-lg transition ${
                filter === 'COMPLETED'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              المكتملة ({tasks.filter((t) => t.completed).length})
            </button>
          </div>

          {/* Task List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 divide-y divide-slate-100">
            {filteredTasks.length === 0 ? (
              <div className="text-center p-8 text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold">لا توجد مهام في القائمة حالياً.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`pt-2.5 flex items-start justify-between gap-3 transition ${
                    task.completed ? 'opacity-50 line-through' : ''
                  }`}
                >
                  <div className="flex items-start gap-2.5 flex-1">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="mt-0.5 text-indigo-600 hover:text-indigo-800 transition cursor-pointer shrink-0"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {getPriorityDot(task.priority)}
                        <span className="font-bold text-xs leading-snug">{task.title}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-medium">
                        {getCategoryBadge(task.category)}

                        {task.recurrence && task.recurrence !== 'NONE' && (
                          <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Repeat className="w-3 h-3 text-amber-600" /> {getRecurrenceText(task.recurrence)}
                          </span>
                        )}

                        {task.enablePushNotif && (
                          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                            <Bell className="w-3 h-3" /> تنبيه
                          </span>
                        )}

                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-slate-400" /> {task.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1 text-slate-400 hover:text-red-500 transition cursor-pointer"
                    title="حذف المهمة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className={`p-4 border-t text-xs font-medium flex items-center justify-between ${
            isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            <span>Meta Marketing Assistant</span>
            <span className="font-bold text-indigo-600">{tasks.filter((t) => !t.completed).length} مهام متبقية</span>
          </div>
        </div>
      </div>
    </div>
  );
};
