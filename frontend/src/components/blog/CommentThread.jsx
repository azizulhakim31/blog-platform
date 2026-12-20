import { useState } from "react";
import { FiCornerDownRight, FiSend } from "react-icons/fi";
import { addBlogComment, updateBlogComment, deleteBlogComment } from "../../services/blogService";

const CommentThread = ({ blogId, comments, currentUser, onRefresh }) => {
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState("");
    const [loading, setLoading] = useState(false);

    const isOwner = (comment) =>
        currentUser &&
        comment.author?._id === currentUser._id;

    const handleReply = async (parentCommentId) => {
        if (!replyText.trim()) return;

        try {
            setLoading(true);
            await addBlogComment(blogId, replyText, parentCommentId);
            setReplyText("");
            setReplyingTo(null);
            await onRefresh();
        } catch (error) {
            console.error("Reply error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (commentId) => {
        if (!editText.trim()) return;

        try {
            setLoading(true);
            await updateBlogComment(commentId, editText);
            setEditingId(null);
            setEditText("");
            await onRefresh();
        } catch (error) {
            console.error("Comment update error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (commentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this comment?"
        );

        if (!confirmed) return;

        try {
            setLoading(true);
            await deleteBlogComment(commentId);
            await onRefresh();
        } catch (error) {
            console.error("Comment deletion error:", error);
        } finally {
            setLoading(false);
        }
    };

    const renderComment = (comment, isReply = false) => (
        <div
            key={comment._id}
            className={`${isReply ? "ml-6 border-l-2 border-base-300 pl-4" : ""} py-4`}
        >
            <div className="flex items-start gap-3">
                <div className="avatar">
                    <div className="w-10 rounded-full bg-base-300">
                        {comment.author?.avatar ? (
                            <img
                                src={comment.author.avatar}
                                alt={comment.author.name || "User"}
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center font-semibold">
                                {comment.author?.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                        )}
                    </div>
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                            {comment.author?.name || "Unknown user"}
                        </span>

                        <span className="text-xs text-base-content/50">
                            @{comment.author?.username || "user"}
                        </span>

                        <span className="text-xs text-base-content/50">
                            {new Date(comment.createdAt).toLocaleString()}
                        </span>

                        {comment.updatedAt !== comment.createdAt && (
                            <span className="text-xs text-base-content/50">
                                (edited)
                            </span>
                        )}
                    </div>

                    {editingId === comment._id ? (
                        <div className="mt-2 space-y-2">
                            <textarea
                                className="textarea textarea-bordered w-full"
                                maxLength={1000}
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                            />

                            <div className="flex gap-2">
                                <button
                                    className="btn btn-primary btn-sm"
                                    disabled={loading}
                                    onClick={() => handleUpdate(comment._id)}
                                >
                                    Save
                                </button>

                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setEditingId(null)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                            {comment.content}
                        </p>
                    )}

                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                        {!isReply && currentUser && (
                            <button
                                className="font-medium text-primary"
                                onClick={() => {
                                    setReplyingTo(
                                        replyingTo === comment._id ? null : comment._id
                                    );
                                    setReplyText("");
                                }}
                            >
                                Reply
                            </button>
                        )}

                        {isOwner(comment) && editingId !== comment._id && (
                            <button
                                className="text-base-content/60"
                                onClick={() => {
                                    setEditingId(comment._id);
                                    setEditText(comment.content);
                                }}
                            >
                                Edit
                            </button>
                        )}

                        {isOwner(comment) && (
                            <button
                                className="text-error"
                                disabled={loading}
                                onClick={() => handleDelete(comment._id)}
                            >
                                Delete
                            </button>
                        )}
                    </div>

                    {replyingTo === comment._id && (
                        <div className="mt-3 flex items-start gap-2">
                            <textarea
                                className="textarea textarea-bordered textarea-sm w-full"
                                placeholder="Write a reply..."
                                maxLength={1000}
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                            />

                            <button
                                className="btn btn-primary btn-sm"
                                disabled={loading || !replyText.trim()}
                                onClick={() => handleReply(comment._id)}
                                aria-label="Send reply"
                            >
                                <FiSend />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {!isReply &&
                comment.replies?.map((reply) =>
                    renderComment(reply, true)
                )}
        </div>
    );

    if (!comments?.length) {
        return (
            <p className="py-6 text-center text-sm text-base-content/60">
                No comments yet. Start the discussion!
            </p>
        );
    }

    return (
        <div className="divide-y divide-base-300">
            {comments.map((comment) => renderComment(comment))}
        </div>
    );
};

export default CommentThread;