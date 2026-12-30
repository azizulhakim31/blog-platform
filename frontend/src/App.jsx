import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Home from "./pages/Home";
import BlogDetails from "./pages/BlogDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import WriteBlog from "./pages/WriteBlog";
import EditBlog from "./pages/EditBlog";
import MyBlogs from "./pages/MyBlogs";
import AuthorProfile from "./pages/AuthorProfile";
import MyProfile from "./pages/MyProfile";
import SavedArticles from "./pages/SavedArticles";
import Notifications from "./pages/Notifications";

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />

        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/blogs/:slug" element={<BlogDetails />} />
          <Route path="/authors/:username" element={<AuthorProfile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/write" element={<WriteBlog />} />
            <Route path="/edit/:id" element={<EditBlog />} />
            <Route path="/my-blogs" element={<MyBlogs />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/saved-articles" element={<SavedArticles />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
