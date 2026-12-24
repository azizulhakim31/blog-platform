const Notification = require("../models/Notification");

const getNotifications = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

        const skip = (page - 1) * limit;

        const filter = {
            recipient: req.user._id
        };

        const [notifications, total, unreadCount] =
            await Promise.all([
                Notification.find(filter)
                    .populate("sender", "name username avatar")
                    .populate("blog", "title slug")
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit),

                Notification.countDocuments(filter),

                Notification.countDocuments({
                    ...filter,
                    isRead: false,
                }),
            ]);

        res.status(200).json({
            success: true,
            notifications,
            total,
            unreadCount,
            currentPage: page,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        next(error);
    }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        res.status(200).json({
            sucess: true,
            unreadCount
        });
    } catch (error) {
        next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                recipient: req.user._id
            },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });
    } catch (error) {
        next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false
            },
            { isRead: true }
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });
    } catch (error) {
        next(error)
    }
};

const deleteNotification = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user._id,
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};


module.exports = { getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification };