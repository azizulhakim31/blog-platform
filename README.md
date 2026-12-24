## About
Relato is a full-stack publishing platform. Readers browse and search published articles, open article details, and interact through likes, threaded comments, and bookmarks. Authors register or sign in, create and manage drafts or published posts, and maintain profiles; the app also supports image uploads and author pages. The frontend routes pages through shared authentication and API services to an Express backend, whose controllers enforce domain behavior and persist users, blogs, and comments.

## Architecture
```mermaid
flowchart TD

subgraph group_web["Web experience"]
  node_app["Route application<br/>[App.jsx]"]
  node_home["Article discovery<br/>[Home.jsx]"]
  node_details["Article details<br/>[BlogDetails.jsx]"]
  node_authorpage["Author page<br/>[AuthorProfile.jsx]"]
  node_dashboard["Author dashboard<br/>[Dashboard.jsx]"]
end

subgraph group_identity["Identity and profiles"]
  node_authui["Login and registration"]
  node_authcontext["Session context<br/>[AuthContext.jsx]"]
  node_protected["Protected routes<br/>[ProtectedRoute.jsx]"]
  node_profileui["Profile management<br/>[MyProfile.jsx]"]
end

subgraph group_publishing["Publishing"]
  node_blogeditor["Blog editor<br/>[BlogEditor.jsx]"]
  node_myblogs["My articles<br/>[MyBlogs.jsx]"]
  node_blogservice["Blog API client<br/>[blogService.js]"]
  node_format["Blog formatting<br/>[formatBlog.js]"]
end

subgraph group_engagement["Reader engagement"]
  node_engagementui["Likes and comments<br/>[BlogEngagement.jsx]"]
  node_bookmarkui["Saved articles<br/>[SavedArticles.jsx]"]
  node_bookmarkservice["Bookmark client<br/>[bookmarkService.js]"]
end

subgraph group_platform["API and persistence"]
  node_server["HTTP server<br/>[server.js]"]
  node_authroutes["Authentication routes<br/>[authRoutes.js]"]
  node_blogroutes["Blog routes<br/>[blogRoutes.js]"]
  node_engageroutes["Engagement routes"]
  node_profileroutes["Profile routes<br/>[profileRoutes.js]"]
  node_uploadroutes["Upload routes<br/>[uploadRoutes.js]"]
  node_bookmarkroutes["Bookmark routes<br/>[bookmarkRoutes.js]"]
  node_authcontroller["Auth operations<br/>[authController.js]"]
  node_blogcontroller["Blog operations<br/>[blogController.js]"]
  node_engagementcontroller["Engagement operations"]
  node_profilecontroller["Profile operations"]
  node_uploadcontroller["Image upload"]
  node_bookmarkcontroller["Bookmark operations"]
  node_authmiddleware["Token protection<br/>[authMiddleware.js]"]
  node_blogmodel[("Blog records<br/>[Blog.js]")]
  node_usermodel[("User records<br/>[User.js]")]
  node_commentmodel[("Comment records<br/>[Comment.js]")]
end

node_reader(("Reader or author"))

node_reader -->|"uses"| node_app
node_app -->|"routes to"| node_home
node_app -->|"routes to"| node_details
node_app -->|"routes to"| node_authui
node_app -->|"protects"| node_dashboard
node_app -->|"provides"| node_authcontext
node_app -->|"wraps routes"| node_protected
node_home -->|"fetches articles"| node_blogservice
node_details -->|"loads article"| node_blogservice
node_details -->|"renders"| node_engagementui
node_details -->|"renders"| node_bookmarkui
node_home -->|"formats articles"| node_format
node_dashboard -.->|"manages profile"| node_profileui
node_dashboard -.->|"creates articles"| node_blogeditor
node_myblogs -.->|"manages posts"| node_blogservice
node_bookmarkui -.->|"loads bookmarks"| node_bookmarkservice
node_authcontext -.->|"calls HTTP"| node_authroutes
node_blogservice -.->|"calls HTTP"| node_blogroutes
node_bookmarkservice -.->|"calls HTTP"| node_bookmarkroutes
node_server -->|"mounts"| node_authroutes
node_server -->|"mounts"| node_blogroutes
node_server -->|"mounts"| node_engageroutes
node_server -->|"mounts"| node_profileroutes
node_server -->|"mounts"| node_uploadroutes
node_server -->|"mounts"| node_bookmarkroutes
node_authroutes -->|"dispatches"| node_authcontroller
node_blogroutes -->|"dispatches"| node_blogcontroller
node_engageroutes -->|"dispatches"| node_engagementcontroller
node_profileroutes -->|"dispatches"| node_profilecontroller
node_uploadroutes -->|"dispatches"| node_uploadcontroller
node_bookmarkroutes -->|"dispatches"| node_bookmarkcontroller
node_blogroutes -->|"protects writes"| node_authmiddleware
node_engageroutes -->|"protects actions"| node_authmiddleware
node_authroutes -->|"protects session"| node_authmiddleware
node_blogcontroller -->|"reads and writes"| node_blogmodel
node_engagementcontroller -->|"updates likes"| node_blogmodel
node_engagementcontroller -->|"manages comments"| node_commentmodel
node_authmiddleware -->|"loads user"| node_usermodel
node_authcontroller -->|"manages accounts"| node_usermodel
node_profilecontroller -->|"updates profile"| node_usermodel
node_profilecontroller -->|"reads author posts"| node_blogmodel
node_bookmarkcontroller -->|"updates bookmarks"| node_usermodel
node_bookmarkcontroller -->|"reads articles"| node_blogmodel
node_uploadcontroller -->|"updates avatar"| node_usermodel

click node_app "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/App.jsx"
click node_home "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/Home.jsx"
click node_details "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/BlogDetails.jsx"
click node_authorpage "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/AuthorProfile.jsx"
click node_dashboard "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/Dashboard.jsx"
click node_authui "https://github.com/azizulhakim31/blog-platform/tree/main/frontend/src/pages"
click node_authcontext "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/context/AuthContext.jsx"
click node_protected "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/components/auth/ProtectedRoute.jsx"
click node_profileui "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/MyProfile.jsx"
click node_blogeditor "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/components/blog/BlogEditor.jsx"
click node_myblogs "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/MyBlogs.jsx"
click node_blogservice "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/services/blogService.js"
click node_format "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/utils/formatBlog.js"
click node_engagementui "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/components/blog/BlogEngagement.jsx"
click node_bookmarkui "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/pages/SavedArticles.jsx"
click node_bookmarkservice "https://github.com/azizulhakim31/blog-platform/blob/main/frontend/src/services/bookmarkService.js"
click node_server "https://github.com/azizulhakim31/blog-platform/blob/main/backend/server.js"
click node_authroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/authRoutes.js"
click node_blogroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/blogRoutes.js"
click node_engageroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/engagementRoutes.js"
click node_profileroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/profileRoutes.js"
click node_uploadroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/uploadRoutes.js"
click node_bookmarkroutes "https://github.com/azizulhakim31/blog-platform/blob/main/backend/routes/bookmarkRoutes.js"
click node_authcontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/authController.js"
click node_blogcontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/blogController.js"
click node_engagementcontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/engagementController.js"
click node_profilecontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/profileController.js"
click node_uploadcontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/uploadController.js"
click node_bookmarkcontroller "https://github.com/azizulhakim31/blog-platform/blob/main/backend/controllers/bookmarkController.js"
click node_authmiddleware "https://github.com/azizulhakim31/blog-platform/blob/main/backend/middleware/authMiddleware.js"
click node_blogmodel "https://github.com/azizulhakim31/blog-platform/blob/main/backend/models/Blog.js"
click node_usermodel "https://github.com/azizulhakim31/blog-platform/blob/main/backend/models/User.js"
click node_commentmodel "https://github.com/azizulhakim31/blog-platform/blob/main/backend/models/Comment.js"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_app,node_home,node_details,node_authorpage,node_dashboard toneBlue
class node_authui,node_authcontext,node_protected,node_profileui toneAmber
class node_blogeditor,node_myblogs,node_blogservice,node_format toneMint
class node_engagementui,node_bookmarkui,node_bookmarkservice toneRose
class node_server,node_authroutes,node_blogroutes,node_engageroutes,node_profileroutes,node_uploadroutes,node_bookmarkroutes,node_authcontroller,node_blogcontroller,node_engagementcontroller,node_profilecontroller,node_uploadcontroller,node_bookmarkcontroller,node_authmiddleware,node_blogmodel,node_usermodel,node_commentmodel,node_reader toneIndigo
```