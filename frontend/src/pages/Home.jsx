import { useEffect, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import BlogCard from "../components/blog/BlogCard";
import FeaturedPost from "../components/blog/FeaturedPost";
import CategoryFilter from "../components/blog/CategoryFilter";
import Newsletter from "../components/common/Newsletter";
import Pagination from "../components/common/Pagination";

import { categories } from "../data/blogs";
import { getBlogs } from "../services/blogService";
import formatBlog from "../utils/formatBlog";

const Home = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("latest");
  const [blogs, setBlogs] = useState([]);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBlogs({
          search: debouncedSearch,
          category,
          sort,
          page: currentPage,
          limit: 9,
        });

        if (!active) return;

        setBlogs((data.blogs || []).map(formatBlog));
        setTotalBlogs(data.totalBlogs || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to load articles. Please try again."
        );
        setBlogs([]);
        setTotalBlogs(0);
        setTotalPages(1);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchBlogs();

    return () => {
      active = false;
    };
  }, [debouncedSearch, category, sort, currentPage, retryCount]);

  const handleCategoryChange = (selectedCategory) => {
    setCategory(selectedCategory);
    setCurrentPage(1);
  };

  const handleSortChange = (event) => {
    setSort(event.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setSort("latest");
    setCurrentPage(1);
  };

  const hasFilters =
    search.trim() !== "" || category !== "All" || sort !== "latest";
  const featuredBlog =
    currentPage === 1 && !hasFilters && blogs.length > 0 ? blogs[0] : null;
  const regularBlogs = featuredBlog ? blogs.slice(1) : blogs;

  return (
    <>
      <Navbar />

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-16 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Ideas worth sharing
          </p>

          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Discover stories that
            <span className="text-primary"> inspire </span>
            you.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base-content/60 md:text-lg">
            Explore ideas, knowledge, and experiences from writers around the
            world.
          </p>

          <div className="mx-auto mt-9 flex max-w-2xl items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-4 py-2 shadow-sm">
            <FiSearch className="shrink-0 text-xl text-base-content/50" />

            <input
              type="search"
              placeholder="Search articles, topics, or tags..."
              className="h-11 w-full bg-transparent outline-none"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search articles"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="btn btn-ghost btn-sm btn-circle"
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16">
          <div className="mb-7">
            <CategoryFilter
              categories={categories}
              activeCategory={category}
              onChange={handleCategoryChange}
            />
          </div>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">
                {hasFilters ? "Search results" : "Explore stories"}
              </h2>

              <p className="mt-1 text-sm text-base-content/60">
                {loading
                  ? "Finding articles..."
                  : `${totalBlogs} ${totalBlogs === 1 ? "article" : "articles"
                  } found`}
              </p>
            </div>

            <select
              className="select select-bordered select-sm w-44"
              value={sort}
              onChange={handleSortChange}
              aria-label="Sort articles"
            >
              <option value="latest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="popular">Most liked</option>
            </select>
          </div>

          {hasFilters && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {debouncedSearch && (
                <span className="badge badge-outline gap-2 p-3">
                  Search: {debouncedSearch}
                </span>
              )}

              {category !== "All" && (
                <span className="badge badge-outline p-3">{category}</span>
              )}

              {sort !== "latest" && (
                <span className="badge badge-outline p-3">
                  {sort === "popular" ? "Most liked" : "Oldest first"}
                </span>
              )}

              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-ghost btn-xs text-primary"
              >
                Clear filters
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-error/30 p-10 text-center">
              <h3 className="mb-2 text-xl font-bold">Something went wrong</h3>
              <p className="mb-5 text-base-content/60">{error}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Retry
              </button>
            </div>
          ) : blogs.length === 0 ? (
            <div className="rounded-2xl border border-base-300 px-5 py-16 text-center">
              <FiSearch className="mx-auto mb-4 text-4xl text-base-content/40" />

              <h3 className="mb-2 text-xl font-bold">No articles found</h3>
              <p className="mb-6 text-base-content/60">
                Try a different search term or category.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-primary"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {featuredBlog && (
                <div className="mb-12">
                  <FeaturedPost blog={featuredBlog} />
                </div>
              )}

              {regularBlogs.length > 0 && (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {regularBlogs.map((blog) => (
                    <BlogCard key={blog.id} blog={blog} />
                  ))}
                </div>
              )}

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>

        <Newsletter />
      </main>

      <Footer />
    </>
  );
};

export default Home;