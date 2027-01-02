const User = require("../models/User");
const Blog = require("../models/Blog");
const Report = require("../models/Report");

const getDashboardStats = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalBlogs,
            publishedBlogs,
            draftBlogs,
            totalReports,
            pendingReports,
            totalComments,
        ] = await Promise.all([
            User.countDocuments(),
            Blog.countDocuments(),
            Blog.countDocuments({ status: "published" }),
            Blog.countDocuments({ status: "draft" }),
            Report.countDocuments(),
            Report.countDocuments({ status: "pending" }),
            require("../models/Comment").countDocuments(),
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalBlogs,
                publishedBlogs,
                draftBlogs,
                totalReports,
                pendingReports,
                totalComments,
            },
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const search = (req.query.search || "").trim();

        const filter = {};

        if (search) {
            const escaped = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const regex = new RegExp(escaped, "i");

            filter.$or = [
                { name: regex },
                { username: regex },
                { email: regex },
            ];
        }

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            User.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            users,
            totalUsers,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
        });
    } catch (error) {
        next(error);
    }
};

// Change a user's role
const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role",
            });
        }

        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role",
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

const getAllBlogs = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const filter = {};

        if (["published", "draft"].includes(req.query.status)) {
            filter.status = req.query.status;
        }

        const [blogs, totalBlogs] = await Promise.all([
            Blog.find(filter)
                .populate("author", "name username email")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Blog.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            blogs,
            totalBlogs,
            currentPage: page,
            totalPages: Math.ceil(totalBlogs / limit),
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDashboardStats, getAllUsers, updateUserRole };