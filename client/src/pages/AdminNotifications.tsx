import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Bell, Check, CheckCheck, ExternalLink, Loader2, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { useLocation } from "wouter";
import "./AdminNotifications.css";

const typeLabels = {
  lead: "طلب حجز",
  coupon: "كوبون",
  system: "النظام",
  custom: "مخصص",
} as const;

const priorityLabels = {
  low: "منخفضة",
  normal: "عادية",
  high: "عالية",
} as const;

function AdminNotificationsPage() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<"low" | "normal" | "high">("normal");
  const [actionUrl, setActionUrl] = useState("/admin/bookings");
  const notifications = trpc.notifications.admin.list.useQuery(
    { unreadOnly: false, limit: 100 },
    { refetchInterval: 30_000 },
  );
  const createNotification = trpc.notifications.admin.create.useMutation({
    onSuccess: async () => {
      setTitle("");
      setContent("");
      setPriority("normal");
      await utils.notifications.admin.list.invalidate();
    },
  });
  const markRead = trpc.notifications.admin.markRead.useMutation({
    onSuccess: () => void utils.notifications.admin.list.invalidate(),
  });
  const markAllRead = trpc.notifications.admin.markAllRead.useMutation({
    onSuccess: () => void utils.notifications.admin.list.invalidate(),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await createNotification.mutateAsync({
      title: title.trim(),
      content: content.trim(),
      type: "custom",
      priority,
      actionUrl: actionUrl.trim(),
    });
  };

  const items = notifications.data?.items ?? [];
  const unreadCount = notifications.data?.unreadCount ?? 0;

  return (
    <main className="admin-notifications-page">
      <header className="admin-notifications-heading">
        <div>
          <p className="eyebrow">ZAVERRE / مركز التنبيه</p>
          <h1>الإشعارات المخصصة</h1>
          <p>تابع الطلبات الجديدة وأرسل تنبيهات داخلية لفريق ZAVERRE من مكان واحد.</p>
        </div>
        <div className="admin-notifications-count" aria-live="polite">
          <Bell size={18} />
          <strong>{unreadCount}</strong>
          <span>غير مقروء</span>
        </div>
      </header>

      <section className="admin-notifications-grid">
        <form className="admin-notification-compose" onSubmit={handleSubmit}>
          <div className="admin-notifications-section-title">
            <div>
              <p className="eyebrow">رسالة داخلية</p>
              <h2>إنشاء إشعار مخصص</h2>
            </div>
            <Send size={18} />
          </div>
          <label>
            عنوان الإشعار
            <input value={title} onChange={event => setTitle(event.target.value)} maxLength={160} placeholder="مثال: متابعة عميل مهم" required />
          </label>
          <label>
            نص الإشعار
            <textarea value={content} onChange={event => setContent(event.target.value)} maxLength={10_000} rows={6} placeholder="اكتب التفاصيل التي يحتاجها فريق العمل…" required />
          </label>
          <div className="admin-notification-form-row">
            <label>
              الأولوية
              <select value={priority} onChange={event => setPriority(event.target.value as typeof priority)}>
                <option value="low">منخفضة</option>
                <option value="normal">عادية</option>
                <option value="high">عالية</option>
              </select>
            </label>
            <label>
              رابط الإجراء
              <input value={actionUrl} onChange={event => setActionUrl(event.target.value)} maxLength={512} placeholder="/admin/bookings" />
            </label>
          </div>
          <button className="admin-notification-submit" type="submit" disabled={createNotification.isPending}>
            {createNotification.isPending ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}
            {createNotification.isPending ? "جارٍ الحفظ…" : "حفظ الإشعار"}
          </button>
          {createNotification.isSuccess ? <p className="admin-notification-success" role="status">تم حفظ الإشعار بنجاح.</p> : null}
          {createNotification.isError ? <p className="admin-notification-error" role="alert">تعذر حفظ الإشعار. حاول مرة أخرى.</p> : null}
        </form>

        <section className="admin-notification-feed" aria-labelledby="notification-feed-title">
          <div className="admin-notifications-section-title">
            <div>
              <p className="eyebrow">السجل الحي</p>
              <h2 id="notification-feed-title">آخر الإشعارات</h2>
            </div>
            <button type="button" className="admin-notification-mark-all" onClick={() => markAllRead.mutate()} disabled={!unreadCount || markAllRead.isPending}>
              <CheckCheck size={16} /> تعليم الكل كمقروء
            </button>
          </div>
          {notifications.isLoading ? (
            <div className="admin-notification-empty"><Loader2 className="animate-spin" /> جارٍ تحميل الإشعارات…</div>
          ) : items.length ? (
            <ol className="admin-notification-list">
              {items.map(item => (
                <li key={item.id} className={`admin-notification-item ${item.isRead ? "is-read" : "is-unread"} priority-${item.priority}`}>
                  <div className="admin-notification-item-top">
                    <span className="admin-notification-type">{typeLabels[item.type]}</span>
                    <span className="admin-notification-priority">{priorityLabels[item.priority]}</span>
                    <time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleString("ar-AE")}</time>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.content}</p>
                  <div className="admin-notification-actions">
                    {!item.isRead ? <button type="button" onClick={() => markRead.mutate({ id: item.id })}><Check size={15} /> تعليم كمقروء</button> : <span className="admin-notification-read"><Check size={15} /> مقروء</span>}
                    {item.actionUrl ? <button type="button" onClick={() => navigate(item.actionUrl!)}><ExternalLink size={15} /> فتح الإجراء</button> : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="admin-notification-empty"><Bell size={22} /> لا توجد إشعارات بعد. ستظهر هنا الطلبات الجديدة والتنبيهات المخصصة.</div>
          )}
        </section>
      </section>
    </main>
  );
}

export default function AdminNotifications() {
  return (
    <DashboardLayout>
      <AdminNotificationsPage />
    </DashboardLayout>
  );
}
