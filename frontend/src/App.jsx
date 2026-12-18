
import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("blogspaceToken") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("blogspaceUser") || "null")
  );
  const [blogs, setBlogs] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [blogForm, setBlogForm] = useState({ title: "", content: "" });
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const loadBlogs = async () => {
    try {
      const response = await fetch(`${API}/blogs`);
      const data = await response.json();
      if (response.ok) setBlogs(data.blogs || []);
    } catch {
      setMessage("Cannot connect to BlogSpace server.");
    }
  };

  const loadComments = async (blogId) => {
    try {
      const response = await fetch(`${API}/comments/blog/${blogId}`);
      const data = await response.json();
      if (response.ok) setComments(data.comments || []);
    } catch {
      setMessage("Unable to load comments.");
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  useEffect(() => {
    if (selectedBlog) loadComments(selectedBlog._id);
  }, [selectedBlog]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = authMode === "login" ? "login" : "register";
      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm)
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Authentication failed");

      if (authMode === "register") {
        setMessage("Registration successful! Please log in.");
        setAuthMode("login");
        setAuthForm({ name: "", email: authForm.email, password: "" });
      } else {
        localStorage.setItem("blogspaceToken", data.token);
        localStorage.setItem("blogspaceUser", JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setMessage("Welcome to BlogSpace!");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("blogspaceToken");
    localStorage.removeItem("blogspaceUser");
    setToken("");
    setUser(null);
    setSelectedBlog(null);
    setMessage("You have logged out.");
  };

  const saveBlog = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        editingId ? `${API}/blogs/${editingId}` : `${API}/blogs`,
        {
          method: editingId ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(blogForm)
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save blog");

      setMessage(data.message);
      setBlogForm({ title: "", content: "" });
      setEditingId(null);
      await loadBlogs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const startEdit = (blog) => {
    setEditingId(blog._id);
    setBlogForm({ title: blog.title, content: blog.content });
    setSelectedBlog(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteBlog = async (blogId) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      const response = await fetch(`${API}/blogs/${blogId}`, {
        method: "DELETE",
        headers: authHeaders
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setSelectedBlog(null);
      setMessage(data.message);
      await loadBlogs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await fetch(
        `${API}/comments/blog/${selectedBlog._id}`,
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ content: commentText })
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setCommentText("");
      await loadComments(selectedBlog._id);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      const response = await fetch(`${API}/comments/${commentId}`, {
        method: "DELETE",
        headers: authHeaders
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      await loadComments(selectedBlog._id);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const isBlogAuthor = (blog) =>
    user && blog.author?._id === user.id;

  const isCommentAuthor = (comment) =>
    user && comment.author?._id === user.id;

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#" onClick={() => setSelectedBlog(null)}>
          <span className="logo-icon">B</span>
          BlogSpace
        </a>

        <div className="nav-right">
          {user ? (
            <>
              <span className="welcome">Hi, {user.name}</span>
              <button className="outline-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <span className="nav-tag">A space for your stories</span>
          )}
        </div>
      </header>

      <main className="container">
        {message && (
          <div className="message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {!user ? (
          <section className="auth-layout">
            <div className="hero">
              <span className="eyebrow">YOUR STORIES MATTER</span>
              <h1>Every story deserves a <span>space.</span></h1>
              <p>
                Share your ideas, discover new perspectives and connect
                through stories that matter.
              </p>
              <div className="hero-decoration">✦</div>
            </div>

            <form className="auth-card" onSubmit={handleAuth}>
              <h2>{authMode === "login" ? "Welcome back" : "Create account"}</h2>
              <p className="muted">
                {authMode === "login"
                  ? "Log in to continue your journey."
                  : "Join our community of storytellers."}
              </p>

              {authMode === "register" && (
                <label>
                  Full name
                  <input
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Your name"
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  required
                  minLength="6"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="At least 6 characters"
                />
              </label>

              <button className="primary-btn full-btn" disabled={loading}>
                {loading ? "Please wait..." : authMode === "login" ? "Log In →" : "Create Account →"}
              </button>

              <p className="switch-auth">
                {authMode === "login" ? "New to BlogSpace?" : "Already have an account?"}
                <button type="button" onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setMessage("");
                }}>
                  {authMode === "login" ? " Sign up" : " Log in"}
                </button>
              </p>
            </form>
          </section>
        ) : (
          <>
            <section className="page-heading">
              <div>
                <span className="eyebrow">THE BLOGSPACE COMMUNITY</span>
                <h1>Discover stories.</h1>
                <p className="muted">Ideas, experiences and thoughts from our community.</p>
              </div>
              <div className="blog-count">{blogs.length} {blogs.length === 1 ? "STORY" : "STORIES"}</div>
            </section>

            <section className="editor">
              <h2>{editingId ? "Edit your story" : "Write something today ✍️"}</h2>
              <form onSubmit={saveBlog}>
                <input
                  required
                  placeholder="Give your story a title..."
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                />
                <textarea
                  required
                  rows="4"
                  placeholder="Start writing your story..."
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                />
                <div className="editor-actions">
                  {editingId && (
                    <button type="button" className="outline-btn" onClick={() => {
                      setEditingId(null);
                      setBlogForm({ title: "", content: "" });
                    }}>Cancel</button>
                  )}
                  <button className="primary-btn">
                    {editingId ? "Save Changes" : "Publish Story →"}
                  </button>
                </div>
              </form>
            </section>

            {selectedBlog ? (
              <section className="detail-card">
                <button className="back-btn" onClick={() => setSelectedBlog(null)}>← Back to stories</button>
                <div className="detail-content">
                  <span className="eyebrow">COMMUNITY STORY</span>
                  <h1>{selectedBlog.title}</h1>
                  <p className="byline">
                    By {selectedBlog.author?.name || "Unknown author"} ·{" "}
                    {new Date(selectedBlog.createdAt).toLocaleDateString()}
                  </p>
                  <p className="article-content">{selectedBlog.content}</p>

                  {isBlogAuthor(selectedBlog) && (
                    <div className="editor-actions">
                      <button className="outline-btn" onClick={() => startEdit(selectedBlog)}>Edit story</button>
                      <button className="danger-btn" onClick={() => deleteBlog(selectedBlog._id)}>Delete story</button>
                    </div>
                  )}
                </div>

                <div className="comments-section">
                  <h2>Conversation ({comments.length})</h2>

                  {token ? (
                    <form className="comment-form" onSubmit={addComment}>
                      <textarea
                        rows="2"
                        required
                        placeholder="Share your thoughts..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                      />
                      <button className="primary-btn">Post Comment</button>
                    </form>
                  ) : (
                    <p className="muted">Log in to leave a comment.</p>
                  )}

                  {comments.length === 0 ? (
                    <p className="muted">No comments yet. Start the conversation!</p>
                  ) : comments.map((comment) => (
                    <div className="comment" key={comment._id}>
                      <div className="avatar">
                        {(comment.author?.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="comment-body">
                        <strong>{comment.author?.name || "User"}</strong>
                        <p>{comment.content}</p>
                        <small>{new Date(comment.createdAt).toLocaleString()}</small>
                      </div>
                      {isCommentAuthor(comment) && (
                        <button className="delete-link" onClick={() => deleteComment(comment._id)}>
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section className="blog-grid">
                {blogs.length === 0 ? (
                  <div className="empty-state">
                    <span>✦</span>
                    <h2>No stories yet</h2>
                    <p>Be the first to share something with the community.</p>
                  </div>
                ) : blogs.map((blog) => (
                  <article className="blog-card" key={blog._id}>
                    <div className="card-top">
                      <span className="card-category">BLOGSPACE STORY</span>
                      <span className="card-date">{new Date(blog.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h2>{blog.title}</h2>
                    <p className="card-excerpt">
                      {blog.content.length > 150
                        ? blog.content.slice(0, 150) + "..."
                        : blog.content}
                    </p>
                    <div className="card-footer">
                      <span>By {blog.author?.name || "Unknown"}</span>
                      <button onClick={() => setSelectedBlog(blog)}>Read story →</button>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <footer>
        <a className="logo footer-logo" href="#">BlogSpace</a>
        <span>Made for stories worth sharing.</span>
        <span>© {new Date().getFullYear()} BlogSpace</span>
      </footer>
    </div>
  );
}

export default App;
