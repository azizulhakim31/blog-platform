import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { FiHeart, FiMessageCircle } from "react-icons/fi";
import { addBlogComment, getBlogComments, toggleBlogLike } from "../../services/blogService";
import CommentThread from "./CommentThread";

const BlogEngagement = ({ blogId, initialLikes = [] }) => {
    const { user, isAuthenticated } = useAuth();

    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(initialLikes.length);

    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState("");

    const [loadingComments, setLoadingComments] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const refreshComments = useCallback(async () => {
        const response = await getBlogComments(blogId);
        setComments(response.comments || []);
    }, [blogId]);

    useEffect(() => {
        const userId = user?.id || user?._id;

        const hasLiked = initialLikes.some((like) => {
            const likeId = like?._id || like;
            return likeId?.toString() === userId?.toString();
        });

        setLiked(Boolean(userId && hasLiked));
        setLikesCount(initialLikes.length);
    }, [initialLikes, user]);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                setLoadingComments(true);

                await refreshComments();
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Unable to load comments."
                );
            } finally {
                setLoadingComments(false);
            }
        };
        fetchComments();
    }, [blogId, refreshComments]);

    const handleLike = async () => {
        if (!isAuthenticated) {
            toast.error("Please log in to like this article.");
            return;
        }

        try {
            const data = await toggleBlogLike(blogId);

            setLiked(data.liked);
            setLikesCount(data.likesCount);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to update like."
            );
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!commentText.trim()) {
            toast.error("Please write a comment first.");
            return;
        }

        try {
            setSubmitting(true);

            const data = await addBlogComment(blogId, commentText);

            setComments((previous) => [
                data.comment,
                ...previous
            ]);

            setCommentText("");
            toast.success("Comment added succesfully!");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to add comment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="border-t border-base-300 pt-10">
            <div className="mb-10 flex items-center gap-4">
                <button
                    onClick={handleLike}
                    className={`btn btn-outline gap-2 ${liked ? "border-error text-error" : ""}`}
                >
                    <FiHeart className={liked ? "fill-current" : ""} />
                    {liked ? "Liked" : "Like"}
                </button>
                <span className="text-sm text-base-content/60">
                    {likesCount} {likesCount === 1 ? "like" : "likes"}
                </span>
            </div>

            <div>
                <div className="mb-6 flex items-center gap-2">
                    <FiMessageCircle className="text-sl" />

                    <h2 className="text-2xl font-bold">
                        Comments ({comments.reduce(
                            (total, comment) =>
                                total + 1 + (comment.replies?.length || 0),
                            0
                        )})
                    </h2>
                </div>

                {isAuthenticated ? (
                    <form
                        onSubmit={handleAddComment}
                        className="mb-8"
                    >
                        <textarea
                            className="textarea textarea-bordered min-h-28 w-full"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            maxLength={1000}
                            placeholder="Share your thoughts..."
                        />

                        <div className="mt-3 flex justify-between gap-3">
                            <span className="text-xs text-base-content/50">
                                {commentText.length}/1000
                            </span>

                            <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                disabled={submitting || !commentText.trim()}
                            >

                                {submitting ? (
                                    <span className="loading loadnig-spinner loading-sm"></span>
                                ) : (
                                    "Post comment"
                                )}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="mb-8 rounded-xl bg-base-200 p-5">
                        <p className="mb-3 text-base-content/70">
                            Log in to join the discussion.
                        </p>
                        <Link
                            to="/login"
                            className="btn btn-primary btn-sm">
                            Log in
                        </Link>
                    </div>
                )}

                {loadingComments ? (
                    <div className="flex justify-center py-10">
                        <span className="loading loading-spinner loading-md text-primary"></span>
                    </div>
                ) : (
                    <CommentThread
                        blogId={blogId}
                        comments={comments}
                        currentUser={user}
                        onRefresh={refreshComments}
                    />
                )}
            </div>

        </div>
    );
};

export default BlogEngagement;