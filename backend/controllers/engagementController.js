const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");
const createNotification = require("../utils/createNotification");

const toggleLike = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog || blog.status !== "published") {
            return res.status(404).json({
                success: false,
                message: "Published blog not found"
            });
        }

        const userId = req.user._id.toString();

        const alreadyLiked = blog.likes.some(
            (id) => id.toString() === userId
        );

        if (alreadyLiked) {
            blog.likes.pull(req.user._id);

            await Notification.deleteOne({
                recipient: blog.author,
                sender: req.user._id,
                blog: blog._id,
                type: "like"
            });
        } else {
            blog.likes.addToSet(req.user._id);

            await createNotification({
                recipient: blog.author,
                sender: req.user._id,
                type: "like",
                blog: blog._id,
                message: "liked your blog"
            });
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
        const { id } = req.params;
        const { content, parentCommentId } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required"
            });
        }

        const blog = await Blog.findById(id);

        if (!blog || blog.status !== "published") {
            return res.status(404).json({
                success: false,
                message: "Published blog not found"
            });
        }

        let parentComment = null;

        if (parentCommentId) {
            parentComment = await Comment.findOne({
                _id: parentCommentId,
                blog: id
            });

            if (!parentComment) {
                return res.status(404).json({
                    success: false,
                    message: "Parent comment not found"
                });
            }

            if (parentComment.parentComment) {
                return res.status(400).json({
                    success: false,
                    message: "You can only reply to a main comment"
                });
            }
        }

        const comment = await Comment.create({
            blog: id,
            author: req.user._id,
            content: content.trim(),
            parentComment: parentComment ? parentComment._id : null
        });

        const populatedComment = await Comment.findById(comment._id)
            .populate("author", "name username avatar");

        await Blog.findByIdAndUpdate(id, {
            $inc: { commentsCount: 1 }
        });

        const notificationRecipients = new Map();

        if (blog.author.toString() !== req.user._id.toString()) {
            notificationRecipients.set(
                blog.author.toString(),
                {
                    recipient: blog.author,
                    type: "comment",
                    message: "comment on your blog"
                }
            );
        }

        if (parentComment) {
            const parentAuthor = parentComment.author;

            if (parentAuthor.toString() !== req.user._id.toString()) {
                notificationRecipients.set(
                    parentAuthor.toString(),
                    {
                        recipient: parentAuthor,
                        type: "reply",
                        message: "replied to your comment"
                    }
                );
            }
        }

        await Promise.all(
            [...notificationRecipients.values()].map((item) =>
                createNotification({
                    recipient: item.recipient,
                    sender: req.user._id,
                    type: item.type,
                    blog: blog._id,
                    comment: comment._id,
                    message: item.message
                })
            )
        );

        res.status(201).json({
            success: true,
            message: parentComment ? "Reply added successfully" : "Comment added successfully",
            comment: populatedComment
        });
    } catch (error) {
        next(error);
    }
};

const updateComment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required."
            });
        }

        const comment = await Comment.findById(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to edit this comment."
            });
        }

        comment.content = content.trim();
        await comment.save();

        const updatedComment = await Comment.findById(id)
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
        const { id } = req.params;

        const comment = await Comment.findById(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this comment."
            });
        }

        if (!comment.parentComment) {
            await Comment.deleteMany({ parentComment: comment._id });
        }

        await comment.deleteOne();

        const remainingCount = await Comment.countDocuments({
            blog: comment.blog
        });

        await Blog.findByIdAndUpdate(comment.blog, {
            commentsCount: remainingCount
        })

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully.",
            commentsCount: remainingCount
        });
    } catch (error) {
        next(error)
    }
};

module.exports = { toggleLike, getComments, addComment, updateComment, deleteComment };