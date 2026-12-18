
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createBlog,
    getAllBlogs,
    getBlogById,
    updateBlog,
    deleteBlog
} = require("../controllers/blogController");

// Get all blogs
router.get("/", getAllBlogs);

// Get a single blog
router.get("/:id", getBlogById);

// Create a blog (login required)
router.post("/", protect, createBlog);

// Update a blog (login required)
router.put("/:id", protect, updateBlog);

// Delete a blog (login required)
router.delete("/:id", protect, deleteBlog);

module.exports = router;
