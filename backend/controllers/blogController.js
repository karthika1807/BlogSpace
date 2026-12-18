
const Blog = require("../models/Blog");

// =====================================
// CREATE A NEW BLOG
// =====================================

const createBlog = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Please provide title and content"
            });
        }

        const blog = await Blog.create({
            title,
            content,
            author: req.user.id
        });

        res.status(201).json({
            message: "Blog created successfully",
            blog
        });

    } catch (error) {
        console.error("Create Blog Error:", error);

        res.status(500).json({
            message: "Failed to create blog"
        });
    }
};


// =====================================
// GET ALL BLOGS
// =====================================

const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find()
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: blogs.length,
            blogs
        });

    } catch (error) {
        console.error("Get Blogs Error:", error);

        res.status(500).json({
            message: "Failed to fetch blogs"
        });
    }
};


// =====================================
// GET A SINGLE BLOG
// =====================================

const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "name email");

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json({ blog });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch blog"
        });
    }
};


// =====================================
// UPDATE A BLOG
// =====================================

const updateBlog = async (req, res) => {
    try {
        const { title, content } = req.body;

        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        // Only the author can update the blog
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to update this blog"
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: "Title cannot be empty"
                });
            }
            blog.title = title;
        }

        if (content !== undefined) {
            if (!content.trim()) {
                return res.status(400).json({
                    message: "Content cannot be empty"
                });
            }
            blog.content = content;
        }

        await blog.save();

        res.status(200).json({
            message: "Blog updated successfully",
            blog
        });

    } catch (error) {
        console.error("Update Blog Error:", error);

        res.status(500).json({
            message: "Failed to update blog"
        });
    }
};


// =====================================
// DELETE A BLOG
// =====================================

const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        // Only the author can delete the blog
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to delete this blog"
            });
        }

        await blog.deleteOne();

        res.status(200).json({
            message: "Blog deleted successfully"
        });

    } catch (error) {
        console.error("Delete Blog Error:", error);

        res.status(500).json({
            message: "Failed to delete blog"
        });
    }
};


// Export all functions
module.exports = {
    createBlog,
    getAllBlogs,
    getBlogById,
    updateBlog,
    deleteBlog
};
