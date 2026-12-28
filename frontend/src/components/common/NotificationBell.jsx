import { useEffect, useState } from "react";

import { getNotifications, getUnreadCount, markNotificationAsRead } from "../../services/notificationService";
import { FiCornerUpLeft, FiHeart, FiMessageCircle } from "react-icons/fi";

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

        const interval = setInterval(loadUnreadCount, 3000);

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
    }
}