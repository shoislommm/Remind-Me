import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function Notifications() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    alerts: 0,
    updates: 0,
    info: 0,
  });

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchStats();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/notifications/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching notification stats:", error);
    }
  };

  // Фильтрация уведомлений
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.read;
    if (filter === "alerts") return notification.type === "alert";
    if (filter === "updates") return notification.type === "update";
    if (filter === "info") return notification.type === "info";
    return true;
  });

  // Пометить все как прочитанные
  const markAllAsRead = async () => {
    try {
      const res = await fetch("/api/notifications/mark-all-read", {
        method: "POST",
      });

      if (res.ok) {
        // Обновляем локальное состояние
        setNotifications(
          notifications.map((notif) => ({
            ...notif,
            read: true,
          }))
        );
        fetchStats(); // Обновляем статистику
      }
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  // Переключить статус прочтения
  const toggleReadStatus = async (id, currentReadStatus) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ read: !currentReadStatus }),
      });

      if (res.ok) {
        // Обновляем локальное состояние
        setNotifications(
          notifications.map((notif) =>
            notif.id === id ? { ...notif, read: !currentReadStatus } : notif
          )
        );
        fetchStats(); // Обновляем статистику
      }
    } catch (error) {
      console.error("Error toggling read status:", error);
    }
  };

  // Удалить уведомление
  const deleteNotification = async (id) => {
    if (!confirm("Are you sure you want to delete this notification?")) {
      return;
    }

    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        // Удаляем из локального состояния
        setNotifications(notifications.filter((notif) => notif.id !== id));
        fetchStats(); // Обновляем статистику
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  // Получить цвет для типа уведомления
  const getTypeColor = (type) => {
    switch (type) {
      case "alert":
        return "bg-red-100 text-red-800";
      case "update":
        return "bg-blue-100 text-blue-800";
      case "info":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Получить иконку для типа уведомления
  const getTypeIcon = (type) => {
    switch (type) {
      case "alert":
        return "🔴";
      case "update":
        return "🔵";
      case "info":
        return "🟢";
      default:
        return "⚪";
    }
  };

  // Форматирование даты
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)} days ago`;

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Layout>
      <ProtectedRoute>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Заголовок */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Notifications
              </h1>
              <p className="text-gray-600">
                Stay updated on product expiry alerts and important inventory
                changes
              </p>
            </div>

            {/* Карточки статистики */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : stats.total}
                </div>
                <div className="text-gray-500 text-sm mt-1">
                  Total Notifications
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-red-600">
                  {loading ? "..." : stats.unread}
                </div>
                <div className="text-gray-500 text-sm mt-1">Unread</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-yellow-600">
                  {loading ? "..." : stats.alerts}
                </div>
                <div className="text-gray-500 text-sm mt-1">Alerts</div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-2xl font-bold text-blue-600">
                  {loading ? "..." : stats.updates}
                </div>
                <div className="text-gray-500 text-sm mt-1">Updates</div>
              </div>
            </div>

            {/* Панель фильтров и действий */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Filter by Type:
                      </span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <button
                          onClick={() => setFilter("all")}
                          className={`px-3 py-1 text-sm rounded-full ${
                            filter === "all"
                              ? "bg-green-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          All ({stats.total || 0})
                        </button>
                        <button
                          onClick={() => setFilter("unread")}
                          className={`px-3 py-1 text-sm rounded-full flex items-center gap-1 ${
                            filter === "unread"
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          <span>Unread</span>
                          {stats.unread > 0 && (
                            <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {stats.unread}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => setFilter("alerts")}
                          className={`px-3 py-1 text-sm rounded-full ${
                            filter === "alerts"
                              ? "bg-red-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          Alerts ({stats.alerts || 0})
                        </button>
                        <button
                          onClick={() => setFilter("updates")}
                          className={`px-3 py-1 text-sm rounded-full ${
                            filter === "updates"
                              ? "bg-purple-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          Updates ({stats.updates || 0})
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={markAllAsRead}
                    disabled={stats.unread === 0}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark All as Read
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const res = await fetch(
                          "/api/notifications/check-expiry",
                          {
                            method: "POST",
                          }
                        );
                        if (res.ok) {
                          alert("Expiry check completed!");
                          fetchNotifications(); // Обновляем уведомления
                          fetchStats(); // Обновляем статистику
                        }
                      } catch (error) {
                        console.error("Error checking expiry:", error);
                      }
                    }}
                    className="bg-green-100 hover:bg-green-200 text-green-800 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Check Expiry Dates
                  </button>
                </div>
              </div>   

              {/* Список уведомлений */}
              <div className="divide-y divide-gray-200">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-2 text-gray-500">
                      Loading notifications...
                    </p>
                  </div>
                ) : filteredNotifications.length > 0 ? (
                  filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                        !notification.read ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {/* Индикатор прочтения */}
                          <div className="mt-1">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                !notification.read
                                  ? "bg-blue-500"
                                  : "bg-gray-300"
                              }`}
                            ></div>
                          </div>

                          {/* Иконка типа */}
                          <div className="text-lg">
                            {getTypeIcon(notification.type)}
                          </div>

                          {/* Контент уведомления */}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-gray-900">
                                {notification.title}
                              </h3>
                              <span
                                className={`px-2 py-0.5 text-xs rounded-full ${getTypeColor(
                                  notification.type
                                )}`}
                              >
                                {notification.type.charAt(0).toUpperCase() +
                                  notification.type.slice(1)}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-2">
                              {notification.message}
                            </p>

                            {/* Дополнительная информация */}
                            {notification.productName && (
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>
                                  Product:{" "}
                                  <span className="font-medium">
                                    {notification.productName}
                                  </span>
                                </span>
                                {notification.daysLeft !== undefined && (
                                  <span>
                                    Days Left:{" "}
                                    <span className="font-medium text-red-600">
                                      {notification.daysLeft}
                                    </span>
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="text-xs text-gray-400 mt-2">
                              {formatTimeAgo(notification.createdAt)}
                            </div>
                          </div>
                        </div>

                        {/* Кнопки действий */}
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.read ? (
                            <button
                              onClick={() =>
                                toggleReadStatus(
                                  notification.id,
                                  notification.read
                                )
                              }
                              className="text-sm text-blue-600 hover:text-blue-800"
                            >
                              Mark as Read
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                toggleReadStatus(
                                  notification.id,
                                  notification.read
                                )
                              }
                              className="text-sm text-gray-600 hover:text-gray-800"
                            >
                              Mark as Unread
                            </button>
                          )}
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="text-sm text-red-600 hover:text-red-800 ml-2"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-8 text-center">
                    <div className="text-gray-400 mb-2">
                      No notifications found
                    </div>
                    <div className="text-sm text-gray-500">
                      All caught up! No notifications match your filter.
                    </div>
                  </div>
                )}
              </div>

              {/* Пагинация */}
              <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Showing {filteredNotifications.length} of{" "}
                    {notifications.length} notifications
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                      ← Previous
                    </button>
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Настройки уведомлений */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Notification Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="expiry-alerts"
                    className="h-4 w-4 text-green-600 border-gray-300 rounded"
                    defaultChecked
                  />
                  <label
                    htmlFor="expiry-alerts"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Expiry alerts (3 days before)
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="low-stock"
                    className="h-4 w-4 text-green-600 border-gray-300 rounded"
                    defaultChecked
                  />
                  <label
                    htmlFor="low-stock"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Low stock alerts
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="product-updates"
                    className="h-4 w-4 text-green-600 border-gray-300 rounded"
                    defaultChecked
                  />
                  <label
                    htmlFor="product-updates"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Product updates
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="weekly-reports"
                    className="h-4 w-4 text-green-600 border-gray-300 rounded"
                    defaultChecked
                  />
                  <label
                    htmlFor="weekly-reports"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Weekly reports
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    </Layout>
  );
}
