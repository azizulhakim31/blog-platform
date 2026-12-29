import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiBell, FiHeart, FiMessageCircle, FiCornerUpLeft } from "react-icons/fi";

import { getNotifications, getUnreadCount, markNotificationAsRead } from "../../services/notificationService";

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const loadUnreadCount = async () => {
        try {
            const data = await getUnreadCount();
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error("Unread count error:", error);
        }
    };

    const loadNotifications = async () => {
        try {
            setLoading(true);

            const data = await getNotifications({
                page: 1,
                limit: 8
            });

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error("Notification loading error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUnreadCount();

        const interval = setInterval(loadUnreadCount, 30000);

        return () => clearInterval(interval);
    }, []);

    const handleOpen = () => {
        const nextOpen = !open;
        setOpen(nextOpen);

        if (nextOpen) {
            loadNotifications();
        }
    };

    const handleRead = async (notification) => {
        try {
            if (!notification.isRead) {
                await markNotificationAsRead(notification._id);

                setNotifications((previous) =>
                    previous.map((item) =>
                        item._id === notification._id
                            ? { ...item, isRead: true }
                            : item
                    )
                );

                setUnreadCount((previous) =>
                    Math.max(0, previous - 1)
                );
            }

            setOpen(false);
        } catch (error) {
            console.error("Mark read error:", error);
        }
    };

    const getIcon = (type) => {
        if (type === "like") return <FiHeart className="text-error" />;
        if (type === "reply") return <FiCornerUpLeft />;
        return <FiMessageCircle className="text-primary" />;
    };

    return (
        <div className="relative">
            <button
                onClick={handleOpen}
                className="btn btn-ghost btn-circle"
                aria-label="Notifications"
            >
                <div className="indicator">
                    <FiBell size={21} />

                    {unreadCount > 0 && (
                        <span className="badge badge-error badge-xs indicator-item">
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
                </div>
            </button>

            {open && (
                <>
                    <button
                        className="fixed inset-0 z-40 cursor-default"
                        aria-label="Close notifications"
                        onClick={() => setOpen(false)}
                    />

                    <div className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-xl sm:w-96">
                        <div className="flex items-center justify-between border-b border-base-300 p-4">
                            <h3 className="font-semibold">
                                Notifications
                            </h3>

                            <span className="badge badge-primary badge-sm">
                                {unreadCount} unread
                            </span>
                        </div>

                        <div className="max-h-96 overflow-y-auto">
                            {loading ? (
                                <div className="p-6 text-center">
                                    <span className="loading loading-spinner loading-md" />
                                </div>
                            ) : notifications.length === 0 ? (
                                <p className="p-6 text-center text-sm text-base-content/60">
                                    No notifications yet.
                                </p>
                            ) : (
                                notifications.map((notification) => (
                                    <button
                                        key={notification._id}
                                        onClick={() => handleRead(notification)}
                                        className={`flex w-full items-start gap-3 border-b border-base-300 p-3 text-left hover:bg-base-200 ${!notification.isRead
                                            ? "bg-primary/5"
                                            : ""
                                            }`}
                                    >
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-base-200">
                                            {getIcon(notification.type)}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm">
                                                <span className="font-semibold">
                                                    {notification.sender?.name || "Someone"}
                                                </span>{" "}
                                                {notification.message}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-base-content/60">
                                                {notification.blog?.title || "BlogSpace"}
                                            </p>

                                            <p className="mt-1 text-xs text-base-content/50">
                                                {new Date(
                                                    notification.createdAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                        {!notification.isRead && (
                                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                                        )}
                                    </button>
                                ))
                            )}
                        </div>

                        <div className="border-t border-base-300 p-3">
                            <Link
                                to="/notifications"
                                onClick={() => setOpen(false)}
                                className="btn btn-ghost btn-sm w-full"
                            >
                                View all notifications
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationBell;