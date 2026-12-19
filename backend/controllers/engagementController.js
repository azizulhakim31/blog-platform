const Blog = require("../models/Blog");
const Comment = require("../models/Comment");

const toggleLike = async (req, res, next) => {
    try {
        const blog = await Blog.findOne({
            _id: req.params.id,
            status: "published",
        });

        if (!blog) {
            res.status(404);
            throw new Error("Blog not found");
        }

        const userId = req.user._id.toString();

        const alreadyLiked = blog.likes.some(
            (id) => id.toString() === userId
        );

        if (alreadyLiked) {
            blog.likes.pull(req.user._id);
        } else {
            blog.likes.addToSet(req.user._id);
        }

        await blog.save();

        res.status(200).json({
            success: true,
            liked: !alreadyLiked,
            likesCount: blog.likes.length,
            message: alreadyLiked
                ? "Like removed"
                : "Blog liked successfully",
        });
    } catch (error) {
        next(error);
    }
};

const getComments = async (req, res, next) => {
    try {
        const { id } = req.params;

        const comments = await Comment.find({ blog: id })
            .populate("author", "name username avatar")
            .sort({ createdAt: -1 });

        const topLevelComments = comments.filter(
            (comment) => !comment.parentComment
        );

        const replies = comments.filter(
            (comment) => comment.parentComment
        );

        const threadedComments = topLevelComments.map((comment) => ({
            ...comment.toObject(),
            replies: replies.filter(
                (reply) =>
                    reply.parentComment.toString() === comment._id.toString()
            )
        }));

        res.status(200).json({
            success: true,
            count: comments.length,
            comments: threadedComments,
        });
    } catch (error) {
        next(error);
    }
};

const addComment = async (req, res, next) => {
    try {
        const { content } = req.body;

        if (!content || !content.trim()) {
            res.status(400);
            throw new Error("Comment cannot be empty");
        }

        if (content.trim().length > 1000) {
            res.status(400);
            throw new Error("Comment cannot exceed 1000 characters");
        }

        const blog = await Blog.findOne({
            _id: req.params.id,
            status: "published",
        });

        if (!blog) {
            res.status(404);
            throw new Error("Blog not found.");
        }


        const comment = await Comment.create({
            blog: blog._id,
            author: req.user._id,
            content: content.trim(),
        });

        const populatedComment = await Comment.findById(comment._id)
            .populate("author", "name username avatar");

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: populatedComment,
        });
    } catch (error) {
        next(error);
    }
};

const updateComment = async (req, res, next) => {
    try {
        const { content } = req.body;

        if (!content || !content.trim()) {
            res.status(400);
            throw new Error("Comment cannot be empty.");
        }

        if (content.trim().length > 1000) {
            res.status(400);
            throw new Error("Comment cannot exceed 1000 characters");
        }

        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            res.status(404);
            throw new Error("Comment not found.");
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error("You are not allowed to edit this comment.");
        }

        comment.content = content.trim();
        await comment.save();

        const updatedComment = await Comment.findById(comment._id)
            .populate("author", "name username avatar");

        res.status(200).json({
            success: true,
            message: "Comment updated successfully.",
            comment: updatedComment
        });
    } catch (error) {
        next(error);
    }
};

const deleteComment = async (req, res, next) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            res.status(404);
            throw new Error("Comment not found.");
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error("You are not allowed to delete this comment.");
        }

        await comment.deleteOne();

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });
    } catch (error) {
        next(error)
    }
};

module.exports = { toggleLike, getComments, addComment, updateComment, deleteComment };