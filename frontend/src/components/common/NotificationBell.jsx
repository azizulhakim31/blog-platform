import { useEffect, useState } from "react";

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

        const interval = setInterval(loadUnreadCount, 3000);

        return () => clearInterval(interval);
    }, []);
}