import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiBell, FiHeart, FiMessageCircle, FiCornerUpLeft, FiCheck, FiTrash2 } from "react-icons/fi";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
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
        <>
            <Navbar />

            <main className="min-h-screen bg-base-200/40 px-4 py-10">
                <div className="mx-auto max-w-3xl">
                    <Link
                        to="/"
                        className="mb-6 inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-primary"
                    >
                        <FiArrowLeft />
                        Back to home
                    </Link>

                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold">
                                Notifications
                            </h1>

                            <p className="mt-2 text-sm text-base-content/60">
                                Stay updated with activity on your blogs.
                            </p>
                        </div>

                        <button
                            onClick={handleMarkAllRead}
                            disabled={unreadCount === 0 || loading}
                            className="btn btn-outline btn-sm"
                        >
                            <FiCheck />
                            Mark all as read
                        </button>
                    </div>

                    <div className="mb-4 flex items-center gap-2 text-sm text-base-content/60">
                        <FiBell />
                        {unreadCount} unread notifications
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-16">
                            <span className="loading loading-spinner loading-lg" />
                        </div>
                    ) : error ? (
                        <div className="alert alert-error">
                            <span>{error}</span>

                            <button
                                className="btn btn-sm"
                                onClick={loadNotifications}
                            >
                                Retry
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="rounded-xl border border-base-300 bg-base-100 p-12 text-center">
                            <FiBell
                                className="mx-auto mb-4 text-base-content/30"
                                size={40}
                            />

                            <h2 className="text-lg font-semibold">
                                No notifications yet
                            </h2>

                            <p className="mt-2 text-sm text-base-content/60">
                                When someone interacts with your blogs,
                                notifications will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
                            {notifications.map((notification) => (
                                <div
                                    key={notification._id}
                                    className={`flex items-start gap-3 border-b border-base-300 p-4 last:border-b-0 ${!notification.isRead
                                        ? "bg-primary/5"
                                        : ""
                                        }`}
                                >
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-base-200">
                                        {getIcon(notification.type)}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm">
                                            <strong>
                                                {notification.sender?.name || "Someone"}
                                            </strong>{" "}
                                            {notification.message}
                                        </p>

                                        {notification.blog?.slug && (
                                            <Link
                                                to={`/blogs/${notification.blog.slug}`}
                                                onClick={() => {
                                                    if (!notification.isRead) {
                                                        handleMarkRead(notification._id);
                                                    }
                                                }}
                                                className="mt-1 block truncate text-sm text-primary hover:underline"
                                            >
                                                {notification.blog.title}
                                            </Link>
                                        )}

                                        <p className="mt-2 text-xs text-base-content/50">
                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString()}
                                        </p>

                                        {!notification.isRead && (
                                            <button
                                                onClick={() =>
                                                    handleMarkRead(notification._id)
                                                }
                                                className="btn btn-ghost btn-xs mt-2"
                                            >
                                                <FiCheck />
                                                Mark as read
                                            </button>
                                        )}
                                    </div>

                                    <button
                                        onClick={() =>
                                            handleDelete(notification._id)
                                        }
                                        className="btn btn-ghost btn-sm btn-square text-error"
                                        aria-label="Delete notification"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && totalPages > 1 && (
                        <div className="mt-6 flex items-center justify-center gap-4">
                            <button
                                className="btn btn-outline btn-sm"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((previous) => previous - 1)
                                }
                            >
                                Previous
                            </button>

                            <span className="text-sm">
                                Page {page} of {totalPages}
                            </span>

                            <button
                                className="btn btn-outline btn-sm"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    setPage((previous) => previous + 1)
                                }
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
};

export default Notifications;