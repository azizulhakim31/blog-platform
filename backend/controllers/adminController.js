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

module.exports = { getDashboardStats };