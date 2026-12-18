
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addComment,
    getBlogComments,
    deleteComment
} = require("../controllers/commentController");

// Get comments for a blog
router.get("/blog/:blogId", getBlogComments);

// Add a comment (login required)
router.post("/blog/:blogId", protect, addComment);

// Delete a comment (login required)
router.delete("/:commentId", protect, deleteComment);

module.exports = router;
