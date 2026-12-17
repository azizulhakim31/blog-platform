import api from './api';

export const getBlogs = async (params = {}) => {
    const { data } = await api.get("/blogs", { params });

    return data;
};

export const getBlogBySlug = async (slug) => {
    const { data } = await api.get(`/blogs/${slug}`);

    return data;
};

export const getMyBlogs = async () => {
    const { data } = await api.get("/blogs/my-blogs");

    return data;
};