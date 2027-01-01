const Report = require("../models/Report");
const Blog = require("../models/Blog");

const createReport = async (req, res, next) => {
    try {
        const { blogId, reason, details = "" } = req.body;

        const allowedReasons = [
            "spam",
            "harassment",
            "misinformation",
            "inappropriate",
            "copyright",
            "other"
        ];

        if (!blogId || !allowedReasons.includes(reason)) {
            return res.status(400).json({
                success: false,
                message: "Valid blog ID and report reason are required"
            });
        }

        const blog = await Blog.findOne({
            _id: blogId,
            status: "published"
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Published blog not found"
            });
        }

        if (blog.author.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot report your own blog"
            });
        }

        const existingReport = await Report.findOne({
            reporter: req.user._id,
            blog: blogId,
            status: "pending"
        });

        if (existingReport) {
            return res.status(409).json({
                success: false,
                message: "You have already reported this blog"
            });
        }

        const report = await Report.create({
            reporter: req.user._id,
            blog: blogId,
            reason,
            details
        });

        res.status(201).json({
            success: true,
            message: "Report submitted successfully",
            report
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createReport };