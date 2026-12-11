# User Routes Documentation - JEB Incubator

<style>
/* Modal styles */
.modal {
  display: none;
  position: fixed;
  z-index: 1000;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.9);
  cursor: pointer;
}

.modal-content {
  margin: auto;
  display: block;
  max-width: 90%;
  max-height: 90%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}

.close {
  position: absolute;
  top: 15px;
  right: 35px;
  color: #f1f1f1;
  font-size: 40px;
  font-weight: bold;
  cursor: pointer;
  z-index: 1001;
}

.close:hover,
.close:focus {
  color: #bbb;
  text-decoration: none;
}

.screenshot-img {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.screenshot-img:hover {
  transform: scale(1.05);
}

/* Caption */
.caption {
  margin: auto;
  display: block;
  width: 80%;
  max-width: 700px;
  text-align: center;
  color: #ccc;
  padding: 10px 0;
  height: 150px;
  font-size: 16px;
}
</style>

<script>
function openModal(imgSrc, caption) {
  var modal = document.getElementById("imageModal");
  var modalImg = document.getElementById("modalImage");
  var captionText = document.getElementById("caption");

  modal.style.display = "block";
  modalImg.src = imgSrc;
  captionText.innerHTML = caption;

  // Prevent body scroll when modal is open
  document.body.style.overflow = "hidden";
}

function closeModal() {
  var modal = document.getElementById("imageModal");
  modal.style.display = "none";
  document.body.style.overflow = "auto";
}

// Close modal when clicking outside the image
document.addEventListener('DOMContentLoaded', function() {
  var modal = document.getElementById("imageModal");
  if (modal) {
    modal.onclick = function(event) {
      if (event.target == modal) {
        closeModal();
      }
    }
  }

  // Close modal with Escape key
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
      closeModal();
    }
  });
});
</script>

<!-- Modal HTML -->
<div id="imageModal" class="modal">
  <span class="close" onclick="closeModal()">&times;</span>
  <img class="modal-content" id="modalImage">
  <div id="caption" class="caption"></div>
</div>

## Overview

JEB Incubator is a startup incubation platform that manages three main user types with different access levels:
- **Admin**: Complete access to all administrative features
- **Founder**: Startup creators with access to project management
- **Investor**: Investors with access to consultation and messaging

## Application Architecture

The application is built with:
- **Frontend**: React.js with React Router for navigation
- **Backend**: Laravel (PHP) with REST API
- **Database**: JEB tables (jeb_users, jeb_startups, jeb_investors, etc.)

## Role System

### User Model (backend/app/Models/User.php)
```php
protected $fillable = [
    'name', 'email', 'password', 'role',
    'jeb_id', 'founder_id', 'investor_id'
];

public function isFounder(): bool {
    return $this->role === 'founder';
}

public function isInvestor(): bool {
    return $this->role === 'investor';
}
```

### Admin Route Protection
- **Component**: `AdminRoute.jsx`
- **Verification**: `user?.role === 'admin'`
- **Redirection**: Unauthenticated → `/login`, Non-admins → `/`

## Route Mapping by Role

### 🏠 Public Routes (All users)
| Route | Page Name | Component | Description |
|-------|-----------|-----------|-------------|
| `/` | **Homepage** | `Home` | Landing page |
| `/login` | **Login** | `Login` | User authentication |
| `/register` | **Register** | `Register` | User registration |
| `/reset-password` | **Reset Password** | `ResetPassword` | Password recovery |
| `/about` | **About** | `About` | About page |
| `/privacy-policy` | **Privacy Policy** | `PolicyPage` | Privacy policy |

### 📰 Content Routes (Authenticated users)
| Route | Page Name | Component | Description | Accessible by |
|-------|-----------|-----------|-------------|----------------|
| `/projects-catalog` | **Projects Catalog** | `ProjectsCatalog` | Projects catalog | All |
| `/projects/:id` | **Project Details** | `Project` | Single project view | All |
| `/news-catalog` | **News** | `NewsCatalog` | News catalog | All |
| `/news-article/:id` | **News Article** | `NewsArticle` | News article view | All |
| `/events-calendar` | **Events** | `EventsCalendar` | Events calendar | All |

### 🚀 Startup Routes (Founders + Admins)
| Route | Page Name | Component | Description | Accessible by |
|-------|-----------|-----------|-------------|----------------|
| `/startup` | **Startups** | `Startup` | Startups list | Founders, Investors, Admins |
| `/startup/create` | **Create Startup** | `CreateStartup` | Create new startup | Founders, Admins |
| `/startup/:id` | **Startup Details** | `StartupDetails` | Startup details view | All |

### 💬 Messaging Routes (Authenticated users)
| Route | Page Name | Component | Description | Accessible by |
|-------|-----------|-----------|-------------|----------------|
| `/messages` | **Messages** | `Messages` | Conversations list | All authenticated |
| `/messages/:conversationId` | **Conversation** | `Messages` | Specific conversation | All authenticated |

### 👤 Profile Routes (Authenticated users)
| Route | Page Name | Component | Description | Accessible by |
|-------|-----------|-----------|-------------|----------------|
| `/profile` | **Profile** | `Profile` | User profile | All authenticated |

### 🔧 Administration Routes (Admins only)
| Route | Page Name | Component | Description |
|-------|-----------|-----------|-------------|
| `/admin` | **Admin Dashboard** | `AdminDashboard` | Admin dashboard |
| `/admin/startups` | **Admin Startups** | `AdminStartups` | Startups management |
| `/admin/startups/create` | **Admin Create Startup** | `AdminStartups` | Create startup |
| `/admin/startups/:id` | **Admin Edit Startup** | `AdminStartups` | Edit startup |
| `/admin/news` | **Admin News** | `AdminNews` | News management |
| `/admin/news/create` | **Admin Create News** | `AdminNews` | Create news |
| `/admin/news/:id` | **Admin Edit News** | `AdminNews` | Edit news |
| `/admin/events` | **Admin Events** | `AdminEvents` | Events management |
| `/admin/events/create` | **Admin Create Event** | `AdminEvents` | Create event |
| `/admin/events/:id` | **Admin Edit Event** | `AdminEvents` | Edit event |
| `/admin/users` | **Admin Users** | `AdminUsers` | Users management |
| `/admin/users/:id` | **Admin Edit User** | `AdminUsers` | Edit user |

## API Routes (Backend)

### 🔐 Authentication Routes
| Method | Route | Controller | Page Name | Description |
|--------|-------|------------|-----------|-------------|
| POST | `/api/login` | `AuthController@login` | **Login API** | User login |
| POST | `/api/register` | `AuthController@register` | **Register API** | User registration |
| POST | `/api/logout` | `AuthController@logout` | **Logout API** | User logout (protected) |
| GET | `/api/user` | `AuthController@getUser` | **User Data API** | Get user data (protected) |

### 📊 JEB Data Routes (Public)
| Method | Route | Page Name | Description | Accessible by |
|--------|-------|-----------|-------------|----------------|
| GET | `/api/jeb/startups` | **Startups API** | Startups list | All |
| GET | `/api/jeb/startups/{id}` | **Startup API** | Specific startup | All |
| POST | `/api/jeb/startups` | **Create Startup API** | Create startup | Authenticated |
| PUT | `/api/jeb/startups/{id}` | **Update Startup API** | Update startup | Authenticated |
| DELETE | `/api/jeb/startups/{id}` | **Delete Startup API** | Delete startup | Admins |
| GET | `/api/jeb/investors` | **Investors API** | Investors list | All |
| GET | `/api/jeb/news` | **News API** | News list | All |
| GET | `/api/jeb/events` | **Events API** | Events list | All |
| GET | `/api/jeb/users` | **Users API** | Users list | All |

### 💬 Messaging Routes (Protected)
| Method | Route | Page Name | Description |
|--------|-------|-----------|-------------|
| GET | `/api/jeb/direct-messages` | **Conversations API** | User conversations |
| POST | `/api/jeb/direct-messages` | **Create Conversation API** | Create conversation |
| GET | `/api/jeb/direct-messages/{id}/messages` | **Messages API** | Conversation messages |
| POST | `/api/jeb/direct-messages/{id}/messages` | **Send Message API** | Send message |

### 🖼️ Image Routes
| Method | Route | Page Name | Description |
|--------|-------|-----------|-------------|
| GET | `/api/jeb/images/founders/{startupId}/{founderId}` | **Founder Image API** | Founder image |
| GET | `/api/jeb/images/investors/{investorId}` | **Investor Image API** | Investor image |
| GET | `/api/jeb/images/news/{newsId}` | **News Image API** | News image |
| GET | `/api/jeb/images/events/{eventId}` | **Event Image API** | Event image |

## Navigation Flow by Role

### 🔵 Admin User Journey
```
1. Login → Admin Dashboard (/admin)
2. Entity management:
   - Startups (/admin/startups)
   - News (/admin/news)
   - Events (/admin/events)
   - Users (/admin/users)
3. Content creation/editing
4. Messaging (/messages)
5. Profile (/profile)
```

### 🟢 Founder User Journey
```
1. Login → Homepage (/)
2. Browse content:
   - Projects Catalog (/projects-catalog)
   - News (/news-catalog)
   - Events (/events-calendar)
3. Startup management:
   - My Startups (/startup)
   - Create Startup (/startup/create)
4. Messaging (/messages)
5. Profile (/profile)
```

### 🟡 Investor User Journey
```
1. Login → Homepage (/)
2. Explore:
   - Projects Catalog (/projects-catalog)
   - Startup Details (/startup/:id)
   - News (/news-catalog)
   - Events (/events-calendar)
3. Messaging with founders (/messages)
4. Profile (/profile)
```

## Navigation Diagrams

### Role-based Access Flow

```mermaid
graph TB
    A[Visitor] --> B{Authenticated?}
    B -->|No| C[Public Pages]
    B -->|Yes| D{Role?}

    C --> C1[Homepage]
    C --> C2[Login]
    C --> C3[Register]
    C --> C4[About]
    C --> C5[Privacy Policy]

    D -->|Admin| E[All Routes]
    D -->|Founder| F[Founder Routes]
    D -->|Investor| G[Investor Routes]

    E --> E1[Admin Dashboard]
    E --> E2[Admin Startups]
    E --> E3[Admin News]
    E --> E4[Admin Events]
    E --> E5[Admin Users]

    F --> F1[Startups]
    F --> F2[Create Startup]
    F --> F3[Projects Catalog]
    F --> F4[Messages]
    F --> F5[Profile]

    G --> G1[Startup Details]
    G --> G2[Projects Catalog]
    G --> G3[Messages]
    G --> G4[Profile]

    style A fill:#f9f,stroke:#333,stroke-width:2px
    style E fill:#ffcccc,stroke:#333,stroke-width:2px
    style F fill:#ccffcc,stroke:#333,stroke-width:2px
    style G fill:#ffffcc,stroke:#333,stroke-width:2px
```

### Component Architecture

```mermaid
graph TD
    A[App.jsx] --> B[BrowserRouter]
    B --> C[AppRoutes]

    C --> D[Public Routes]
    C --> E[Protected Routes]
    C --> F[Admin Routes]

    F --> G[AdminRoute]
    G --> H{user.role === 'admin'?}
    H -->|Yes| I[Admin Component]
    H -->|No| J[Navigate to Homepage]

    E --> K[useAuth Hook]
    K --> L{isAuthenticated?}
    L -->|No| M[Navigate to Login]
    L -->|Yes| N[Protected Component]

    style A fill:#e1f5fe
    style G fill:#ffebee
    style K fill:#f3e5f5
```

### API Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (React)
    participant M as Middleware (auth:sanctum)
    participant C as Controller
    participant D as Database

    U->>F: Access protected route
    F->>F: Local verification (useAuth)
    F->>M: API request with token
    M->>M: Token validation
    alt Valid token
        M->>C: Authorize request
        C->>D: Database query
        D-->>C: Data
        C-->>F: JSON response
        F-->>U: Display content
    else Invalid token
        M-->>F: 401 Unauthorized
        F->>F: Redirect to Login
        F-->>U: Login page
    end
```

## File Structure

### Frontend (React)
```
src/
├── components/
│   ├── AdminRoute.jsx          # Admin route protection
│   ├── Layout.jsx              # Main layout
│   └── ...other components
├── hooks/
│   ├── useAuth.js              # Authentication hook
│   └── useAdminCheck.js        # Admin verification hook
├── pages/
│   ├── Admin*.jsx              # Administration pages
│   ├── Home.jsx                # Homepage
│   ├── Login.jsx               # Login page
│   └── ...other pages
├── routes.jsx                  # Route configuration
└── services/
    ├── userService.js          # User service
    └── ...other services
```

### Backend (Laravel)
```
app/
├── Http/Controllers/
│   ├── Auth/
│   │   └── AuthController.php  # Authentication
│   └── Api/
│       ├── JebDataController.php    # JEB data
│       └── JebImageController.php   # Images
├── Models/
│   ├── User.php                # User model
│   └── Jeb*.php               # JEB models
└── routes/
    └── api.php                 # API routes
```

## Page-by-Page Guide

### For Administrators
1. **Login Page**: Use admin credentials
2. **Admin Dashboard**: Access via `/admin` for overview
3. **Management Pages**:
   - **Admin Startups**: Create, edit, delete startups
   - **Admin News**: Complete content management
   - **Admin Events**: Event planning and organization
   - **Admin Users**: Role assignment

### For Founders
1. **Register Page**: Create account with "founder" role
2. **Startup Pages**:
   - **Create Startup**: Via `/startup/create`
   - **Startups**: Manage via `/startup`
3. **Networking**:
   - Browse **Projects Catalog**
   - Use **Messages** system

### For Investors
1. **Register Page**: Create account with "investor" role
2. **Exploration Pages**:
   - Browse **Projects Catalog**
   - View **Startup Details**
3. **Communication**:
   - **Messages** with founders
   - **Events** participation

## Security and Best Practices

### Frontend Protection
- Role verification before display
- Automatic redirection if unauthorized
- Secure token storage (localStorage with precautions)

### Backend Protection
- `auth:sanctum` middleware on sensitive routes
- Input data validation
- Restrictive CORS policy

### Recommendations
1. **HTTPS**: Required in production
2. **Validation**: Double frontend/backend validation
3. **Logs**: Admin access traceability
4. **Backup**: Regular data backups

## Site Screenshots & Access Control

### 🌍 **Public Pages** (All Users)

| Page | Access | Screenshot | Functionality |
|------|--------|-----------|---------------|
| **Homepage** (`/`) | 🌐 Everyone | <img src="./images/homepage.png" width="300" class="screenshot-img" onclick="openModal('./images/homepage.png', 'Homepage - Main landing page with hero section, projects showcase, and navigation menu')"> | **Landing Page**: Hero section, project showcase, company presentation, navigation to other sections |
| **Login** (`/login`) | 🌐 Everyone | <img src="./images/login.png" width="300" class="screenshot-img" onclick="openModal('./images/login.png', 'Login Page - User authentication for all roles (Admin, Founder, Investor)')"> | **Authentication**: Email/password login for all user types, role-based redirection after login |
| **About** (`/about`) | 🌐 Everyone | <img src="./images/about.png" width="300" class="screenshot-img" onclick="openModal('./images/about.png', 'About Page - JEB Incubator mission, team presentation, and company values')"> | **Company Info**: JEB Incubator mission, team presentation, company values and history |

### 👥 **Authenticated User Pages** (All Roles)

| Page | Access | Screenshot | Functionality |
|------|--------|-----------|---------------|
| **Projects Catalog** (`/projects-catalog`) | 🔒 All Users | <img src="./images/project_catalog.png" width="300" class="screenshot-img" onclick="openModal('./images/project_catalog.png', 'Projects Catalog - Browse and filter startup projects with detailed information')"> | **Browse Startups**: Filter and search startup projects, view basic information, access to detailed views |
| **News Catalog** (`/news-catalog`) | 🔒 All Users | <img src="./images/catalog-news.png" width="300" class="screenshot-img" onclick="openModal('./images/catalog-news.png', 'News Catalog - Latest incubator news, industry updates, and success stories')"> | **News & Articles**: Latest incubator news, industry updates, success stories, press releases |
| **Events Calendar** (`/events-calendar`) | 🔒 All Users | <img src="./images/events-calendar.png" width="300" class="screenshot-img" onclick="openModal('./images/events-calendar.png', 'Events Calendar - Upcoming workshops, networking events, and investor meetups')"> | **Event Management**: Upcoming workshops, networking events, investor meetups, registration system |

### 🚀 **Founder & Admin Pages**

| Page | Access | Screenshot | Functionality |
|------|--------|-----------|---------------|
| **Startups Management** (`/startup`) | 👤 Founder + 🔧 Admin | <img src="./images/startup.png" width="300" class="screenshot-img" onclick="openModal('./images/startup.png', 'Startups Management - Dashboard for founders and admins to manage startup projects')"> | **Startup Dashboard**: View owned startups, edit existing projects, track progress and metrics |
| **Create Startup** (`/startup/create`) | 👤 Founder + 🔧 Admin | <img src="./images/startup-create.png" width="300" class="screenshot-img" onclick="openModal('./images/startup-create.png', 'Create Startup - Form for founders and admins to register new startup projects')"> | **Project Creation**: Complete startup registration form, upload documents, set funding goals |

### 🔧 **Admin Only Pages**

| Page | Access | Screenshot | Functionality |
|------|--------|-----------|---------------|
| **Admin Dashboard** (`/admin`) | 🔧 Admin Only | <img src="./images/admin_dashboard.png" width="300" class="screenshot-img" onclick="openModal('./images/admin_dashboard.png', 'Admin Dashboard - Administrative control panel with system statistics and management tools')"> | **Administrative Control**: System statistics, user management, content moderation, platform analytics |

## Role-Based Access Schema

```mermaid
graph TD
    A[🌐 Public Pages] --> A1[Homepage]
    A --> A2[Login]
    A --> A3[About]

    B[🔒 Authenticated Users] --> B1[Projects Catalog]
    B --> B2[News Catalog]
    B --> B3[Events Calendar]
    B --> B4[Messages]
    B --> B5[Profile]

    C[👤 Founders] --> C1[Startup Management]
    C --> C2[Create Startup]
    C --> B

    D[💰 Investors] --> D1[Browse Startups]
    D --> D2[Contact Founders]
    D --> B

    E[🔧 Admins] --> E1[Admin Dashboard]
    E --> E2[User Management]
    E --> E3[Content Moderation]
    E --> C

    style A fill:#e8f5e8
    style B fill:#fff2cc
    style C fill:#cce5ff
    style D fill:#ffe6cc
    style E fill:#ffcccc
```

## Page Access Control Summary

### 🌐 **Public Access** (No authentication required)
- **Homepage**: Company presentation and navigation hub
- **Login**: Authentication portal for all user types
- **About**: Static information about the incubator

### 🔒 **Authenticated Access** (Login required)
- **Projects Catalog**: Browse and filter startup projects
- **News Catalog**: Read industry news and updates
- **Events Calendar**: View and register for events
- **Messages**: Communication system between users
- **Profile**: Personal account management

### 👤 **Founder Privileges** (Includes all authenticated features)
- **Startup Management**: Manage owned startup projects
- **Create Startup**: Submit new startup applications
- **Investor Contact**: Receive messages from potential investors

### 💰 **Investor Privileges** (Includes all authenticated features)
- **Startup Details**: Access detailed startup information
- **Founder Contact**: Send messages to startup founders
- **Investment Tracking**: Monitor potential investment opportunities

### 🔧 **Admin Privileges** (Includes all features)
- **Admin Dashboard**: Platform statistics and overview
- **User Management**: Create, edit, and manage user accounts
- **Content Moderation**: Approve/reject startups, news, events
- **System Configuration**: Platform settings and maintenance

---

### Navigation Instructions
1. **Start Application**: `cd frontend && npm run dev`
2. **Access URL**: `http://localhost:5173`
3. **Test Accounts**: Contact admin for test credentials for each role

## Key Features by Role

### Admin
- ✅ Complete CRUD on all entities
- ✅ User management
- ✅ Statistics dashboard
- ✅ Content moderation

### Founder
- ✅ Startup creation and management
- ✅ Catalog browsing
- ✅ Messaging with investors
- ✅ Event participation

### Investor
- ✅ Startup consultation
- ✅ Messaging with founders
- ✅ News following
- ✅ Event participation

---

*Documentation automatically generated for JEB Incubator Platform*

**Generation date**: September 10, 2025
**Version**: 1.0
**Development server**: http://localhost:5173