
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiBookmark, FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import BlogCard from "../components/blog/BlogCard";

import { getBookmarks } from "../services/bookmarkService";
import formatBlog from "../utils/formatBlog";

const SavedArticles = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookmarks = async () => {
            try {
                const data = await getBookmarks();

                setBlogs((data.blogs || []).map(formatBlog));
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to load saved articles."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBookmarks();
    }, []);

    return (
        <>
            <Navbar />

            <main className="mx-auto min-h-[65vh] max-w-6xl px-5 py-12">
                <Link
                    to="/dashboard"
                    className="mb-8 inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-primary"
                >
                    <FiArrowLeft />
                    Back to dashboard
                </Link>

                {/* Page heading */}
                <div className="mb-10">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <FiBookmark className="text-2xl" />
                        </div>

                        <div>
                            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                                Your reading list
                            </p>

                            <h1 className="text-3xl font-bold">
                                Saved articles
                            </h1>
                        </div>
                    </div>

                    <p className="text-base-content/60">
                        Keep interesting stories in one place and read them whenever you want.
                    </p>
                </div>

                {/* Loading state */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <span className="loading loading-spinner loading-lg text-primary"></span>
                    </div>
                ) : blogs.length === 0 ? (
                    /* Empty state */
                    <div className="rounded-2xl border border-base-300 px-5 py-16 text-center">
                        <FiBookmark className="mx-auto mb-4 text-4xl text-base-content/40" />

                        <h2 className="mb-2 text-xl font-bold">
                            Your reading list is empty
                        </h2>

                        <p className="mx-auto mb-6 max-w-md text-base-content/60">
                            When you find an interesting article, save it here to read later.
                        </p>

                        <Link to="/" className="btn btn-primary">
                            Explore articles
                        </Link>
                    </div>
                ) : (
                    /* Saved article grid */
                    <>
                        <div className="mb-6 flex items-center justify-between">
                            <p className="text-sm text-base-content/60">
                                {blogs.length} saved{" "}
                                {blogs.length === 1 ? "article" : "articles"}
                            </p>
                        </div>

                        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                            {blogs.map((blog) => (
                                <BlogCard
                                    key={blog.id}
                                    blog={blog}
                                />
                            ))}
                        </div>
                    </>
                )}
            </main>

            <Footer />
        </>
    );
};

export default SavedArticles;