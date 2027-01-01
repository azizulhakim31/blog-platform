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

module.exports = { getDashboardStats };