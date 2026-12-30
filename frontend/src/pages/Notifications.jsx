import { useEffect, useState } from "react";
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } from "../services/notificationService";
const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getNotifications({
                page,
                limit: 15,
            });

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
            setTotalPages(data.totalPages || 1);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, [page]);

    const handleMarkRead = async (id) => {
        try {
            await markNotificationAsRead(id);

            setNotifications((previous) =>
                previous.map((item) =>
                    item._id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (error) {
            console.error(error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    isRead: true,
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id) => {
        try {
            const notification = notifications.find(
                (item) => item._id === id
            );

            await deleteNotification(id);

            setNotifications((previous) =>
                previous.filter((item) => item._id !== id)
            );

            if (notification && !notification.isRead) {
                setUnreadCount((previous) =>
                    Math.max(0, previous - 1)
                );
            }
        } catch (error) {
            console.error(error);
        }
    };

    const getIcon = (type) => {
        if (type === "like") {
            return <FiHeart className="text-error" size={20} />;
        }

        if (type === "reply") {
            return <FiCornerUpLeft size={20} />;
        }

        return <FiMessageCircle className="text-primary" size={20} />;
    };
    return (
        <div>

        </div>
    );
};

export default Notifications;