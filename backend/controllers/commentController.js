
const Comment = require("../models/Comment");
const Blog = require("../models/Blog");

// Add a comment to a blog
const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const { blogId } = req.params;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment content is required"
            });
        }

        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        const comment = await Comment.create({
            content: content.trim(),
            author: req.user.id,
            blog: blogId
        });

        await comment.populate("author", "name");

        res.status(201).json({
            message: "Comment added successfully",
            comment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all comments for a blog
const getBlogComments = async (req, res) => {
    try {
        const { blogId } = req.params;

        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        const comments = await Comment.find({ blog: blogId })
            .populate("author", "name")
            .sort({ createdAt: 1 });

        res.status(200).json({
            count: comments.length,
            comments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete a comment
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own comments"
            });
        }

        await comment.deleteOne();

        res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addComment,
    getBlogComments,
    deleteComment
};
