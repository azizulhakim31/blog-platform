import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) {
        return null;
    }

    const getPages = () => {
        const pages = [];

        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1
            ) {
                pages.push(i);
            }
        }

        return pages;
    };

    const pages = getPages();

    return (
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
                aria-label="Previous page"
            >
                <FiChevronLeft />
                Previous
            </button>

            {pages.map((page, index) => {
                const previousPage = pages[index - 1];

                return (
                    <div
                        key={page}
                        className="flex items-center gap-2"
                    >
                        {previousPage && page - previousPage > 1 && (
                            <span>
                                ...
                            </span>
                        )}

                        <button
                            type="button"
                            className={`btn btn-sm ${currentPage === page
                                ? "btn-primary"
                                : "btn-outline"
                                }`}
                            onClick={() => onPageChange(page)}
                            aria-current={
                                currentPage === page ? "page" : undefined
                            }
                        >
                            {page}
                        </button>
                    </div>
                );
            })}

            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                aria-label="Next page"
            >
                Next
                <FiChevronRight />
            </button>
        </div>
    );
};

export default Pagination;