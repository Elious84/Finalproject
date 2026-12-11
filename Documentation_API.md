# Documentation API JEB Incubator - Frontend & Backend

## 📋 Table des Matières

1. [Architecture Générale](#architecture-générale)
2. [Backend (Laravel/PHP)](#backend-laravelphp)
3. [Frontend (React/Vite)](#frontend-reactvite)
4. [API Endpoints](#api-endpoints)
5. [Schémas d'Architecture](#schémas-darchitecture)
6. [Authentification](#authentification)
7. [Services Frontend](#services-frontend)
8. [Gestion des Images](#gestion-des-images)
9. [Cache et Performance](#cache-et-performance)
10. [Déploiement et Configuration](#déploiement-et-configuration)

---

## 🏗️ Architecture Générale

### Stack Technologique

**Backend:**
- Laravel 9+
- PHP 8.1+
- MySQL/PostgreSQL
- Sanctum (Authentification)
- Supabase (Stockage images)

**Frontend:**
- React 19.1.1
- Vite 7.1.2
- React Router DOM 7.1.0
- Tailwind CSS 4.1.12
- Axios 1.7.9

### Structure des Dossiers

```
G-SVR-500-LYN-5-1-survivor-8/
├── backend/                    # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── JebDataController.php
│   │   │   │   └── JebImageController.php
│   │   │   ├── Auth/
│   │   │   └── JebMessageController.php
│   │   ├── Models/
│   │   └── Services/
│   ├── routes/
│   │   ├── api.php
│   │   └── web.php
│   └── database/
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── routes.jsx
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## 🔧 Backend (Laravel/PHP)

### Contrôleurs Principaux

#### 1. JebDataController (`/app/Http/Controllers/Api/JebDataController.php`)
- **Responsabilité**: Gestion des données JEB (CRUD)
- **Tables**: `jeb_startups`, `jeb_investors`, `jeb_partners`, `jeb_news`, `jeb_events`, `jeb_users`

#### 2. JebImageController (`/app/Http/Controllers/Api/JebImageController.php`)
- **Responsabilité**: Gestion des images (récupération, téléchargement)
- **Stockage**: Supabase Storage

#### 3. AuthController (`/app/Http/Controllers/Auth/AuthController.php`)
- **Responsabilité**: Authentification, profil utilisateur
- **Table**: `jeb_users` (non `users`)

#### 4. JebMessageController (`/app/Http/Controllers/JebMessageController.php`)
- **Responsabilité**: Messagerie instantanée
- **Tables**: `jeb_direct_messages`, `jeb_messages`

### Base de Données

#### Tables Principales
```sql
-- Startups
jeb_startups (
    id, jeb_id, name, legal_status, address, email, phone,
    sector, maturity, website, description, social_media_url,
    project_status, needs, founders_data (JSON), has_image,
    image_path, image_url, created_at, updated_at
)

-- Investisseurs
jeb_investors (
    id, jeb_id, name, investor_type, investment_focus,
    legal_status, address, email, phone, website,
    description, social_media_url, has_image, image_path,
    image_url, created_at, updated_at
)

-- Actualités
jeb_news (
    id, jeb_id, title, category, content, location,
    news_date, startup_id, has_image, image_path,
    image_url, created_at, updated_at
)

-- Événements
jeb_events (
    id, jeb_id, name, event_type, event_date, location,
    description, target_audience, has_image, image_path,
    image_url, created_at, updated_at
)

-- Utilisateurs JEB
jeb_users (
    id, jeb_id, name, email, password, role,
    founder_id, investor_id, has_image, image_path,
    image_url, email_verified_at, created_at, updated_at
)
```

---

## ⚛️ Frontend (React/Vite)

### Structure des Composants

#### Pages (`/src/pages/`)
```javascript
// Pages principales
Home.jsx                    // Page d'accueil
Login.jsx                   // Connexion
Register.jsx               // Inscription
Profile.jsx                // Profil utilisateur

// Catalogues
ProjectsCatalog.jsx        // Liste des startups
NewsCatalog.jsx           // Liste des actualités
EventsCalendar.jsx        // Calendrier des événements

// Détails
StartupDetails.jsx        // Détails d'une startup
NewsArticle.jsx          // Article de news
Project.jsx              // Détails projet

// Administration
AdminDashboard.jsx       // Tableau de bord admin
AdminStartups.jsx        // Gestion startups
AdminNews.jsx           // Gestion news
AdminEvents.jsx         // Gestion événements
AdminUsers.jsx          // Gestion utilisateurs

// Messagerie
Messages.jsx            // Interface de messagerie
```

#### Composants (`/src/components/`)
```javascript
// Interface
Layout.jsx              // Layout principal
AdminRoute.jsx          // Route protégée admin
LoadingSpinner.jsx      // Spinner de chargement

// Formulaires
StartupForm.jsx         // Formulaire startup
UserSelector.jsx        // Sélecteur d'utilisateur
MultiCheckboxFilter.jsx // Filtres multiples

// Messagerie
ConversationList.jsx    // Liste des conversations
ChatWindow.jsx          // Fenêtre de chat
StartConversationModal.jsx // Modal nouvelle conversation

// Utilitaires
CacheDebugPanel.jsx     // Panel debug cache
PrismOptimized.jsx      // Coloration syntaxique
```

### Services (`/src/services/`)

#### httpService.js - Client HTTP Principal
```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

#### startupService.js - Gestion Startups
```javascript
import httpService from './httpService';

export const startupService = {
  // Récupérer toutes les startups
  getAll: (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    return httpService.get(`/jeb/startups?${queryParams}`);
  },

  // Récupérer une startup par ID
  getById: (id) => httpService.get(`/jeb/startups/${id}`),

  // Créer une startup
  create: (data) => httpService.post('/jeb/startups', data),

  // Mettre à jour une startup
  update: (id, data) => httpService.put(`/jeb/startups/${id}`, data),

  // Supprimer une startup
  delete: (id) => httpService.delete(`/jeb/startups/${id}`),
};
```

---

## 🔌 API Endpoints

### Base URL
```
http://localhost:8000/api
```

### Authentification

#### POST `/login`
```javascript
// Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Response - Succès
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "role": "user"
    },
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
  }
}

// Response - Mot de passe NULL (cas spécial)
{
  "success": false,
  "action_required": "reset_password",
  "message": "Votre mot de passe n'est pas défini. Veuillez le définir."
}
```

#### POST `/register`
```javascript
// Request
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}

// Response
{
  "success": true,
  "message": "Inscription réussie",
  "data": {
    "user": { /* données utilisateur */ },
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
  }
}
```

### Données JEB (Public)

#### GET `/jeb/startups`
```javascript
// Paramètres optionnels
?skip=0&limit=100&sector=Tech&maturity=Mature&search=AI

// Response
[
  {
    "id": 1,
    "jeb_id": "JEB001",
    "name": "TechCorp",
    "legal_status": "SAS",
    "address": "123 Rue de la Tech, Paris",
    "email": "contact@techcorp.com",
    "phone": "+33 1 23 45 67 89",
    "sector": "Tech",
    "maturity": "Mature",
    "website": "https://techcorp.com",
    "description": "Startup spécialisée en IA",
    "social_media_url": "https://linkedin.com/company/techcorp",
    "project_status": "Actif",
    "needs": "Financement, Partenariats",
    "founders": [
      {
        "id": 1,
        "name": "Jane Smith",
        "email": "jane@techcorp.com",
        "role": "CEO",
        "has_image": true
      }
    ],
    "has_image": true,
    "image_path": "startups/techcorp.jpg",
    "image_url": "https://supabase.../techcorp.jpg"
  }
]
```

#### GET `/jeb/investors`
```javascript
// Paramètres optionnels
?skip=0&limit=100&investor_type=VC&investment_focus=Tech

// Response
[
  {
    "id": 1,
    "jeb_id": "INV001",
    "name": "TechVentures",
    "investor_type": "VC",
    "investment_focus": "Tech, AI",
    "legal_status": "SAS",
    "address": "456 Avenue des Investisseurs, Paris",
    "email": "contact@techventures.com",
    "phone": "+33 1 98 76 54 32",
    "website": "https://techventures.com",
    "description": "Fonds de capital-risque spécialisé tech",
    "social_media_url": "https://linkedin.com/company/techventures",
    "has_image": true,
    "image_path": "investors/techventures.jpg",
    "image_url": "https://supabase.../techventures.jpg"
  }
]
```

#### GET `/jeb/news`
```javascript
// Paramètres optionnels
?skip=0&limit=100&category=Tech&location=Paris

// Response
[
  {
    "id": 1,
    "jeb_id": "NEWS001",
    "title": "Nouvelle levée de fonds pour TechCorp",
    "category": "Financement",
    "content": "TechCorp annonce une levée de fonds de 5M€...",
    "location": "Paris",
    "news_date": "2025-09-10",
    "startup_id": 1,
    "has_image": true,
    "image_path": "news/techcorp-funding.jpg",
    "image_url": "https://supabase.../techcorp-funding.jpg"
  }
]
```

#### GET `/jeb/events`
```javascript
// Paramètres optionnels
?skip=0&limit=100&event_type=Conference

// Response
[
  {
    "id": 1,
    "jeb_id": "EVT001",
    "name": "JEB Tech Summit 2025",
    "event_type": "Conference",
    "event_date": "2025-12-15T10:00:00",
    "location": "Palais des Congrès, Paris",
    "description": "Le plus grand événement tech de JEB",
    "target_audience": "Startups, Investisseurs",
    "has_image": true,
    "image_path": "events/tech-summit-2025.jpg",
    "image_url": "https://supabase.../tech-summit-2025.jpg"
  }
]
```

### Gestion des Images

#### GET `/jeb/images/{type}/{id}`
```javascript
// Types disponibles: founders, investors, news, events, users

// Exemple: Récupérer image d'un fondateur
GET /jeb/images/founders/1/1  // startupId/founderId

// Exemple: Récupérer image d'un investisseur
GET /jeb/images/investors/1

// Response: Image binaire (stream direct)
Content-Type: image/jpeg|image/png|image/webp
```

#### POST `/jeb/images/download/{type}/{id}`
```javascript
// Télécharger et sauvegarder une image localement

// Response
{
  "success": true,
  "message": "Image téléchargée avec succès",
  "local_path": "/storage/images/investors/1.jpg",
  "url": "https://app.domain.com/storage/images/investors/1.jpg"
}
```

### Utilisateur Connecté (Authentifié)

#### GET `/user`
```javascript
// Headers
Authorization: Bearer {token}

// Response
{
  "id": 1,
  "jeb_id": "USER001",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "admin",
  "founder_id": null,
  "investor_id": 2,
  "has_image": true,
  "image_path": "users/john-doe.jpg",
  "email_verified_at": "2025-09-01T10:00:00"
}
```

### Messagerie (Authentifiée)

#### GET `/jeb/direct-messages`
```javascript
// Headers
Authorization: Bearer {token}

// Response
[
  {
    "id": 1,
    "participants": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      {
        "id": 2,
        "name": "Jane Smith",
        "email": "jane@example.com"
      }
    ],
    "last_message": {
      "content": "Bonjour, pouvons-nous discuter ?",
      "created_at": "2025-09-10T14:30:00",
      "sender_name": "John Doe"
    },
    "unread_count": 2,
    "created_at": "2025-09-10T10:00:00"
  }
]
```

---

## 📊 Schémas d'Architecture

### Architecture Générale
```mermaid
graph TB
    subgraph "Frontend (React)"
        A[App.jsx] --> B[Routes.jsx]
        B --> C[Pages]
        C --> D[Components]
        D --> E[Services]
        E --> F[HTTP Client]
    end
    
    subgraph "Backend (Laravel)"
        G[Routes/api.php] --> H[Controllers]
        H --> I[Services]
        I --> J[Models]
        J --> K[Database]
    end
    
    subgraph "External"
        L[Supabase Storage]
        M[Email Service]
    end
    
    F --> G
    I --> L
    I --> M
```

### Flow des Données - Récupération Startups
```mermaid
sequenceDiagram
    participant U as User
    participant R as React Component
    participant S as Service
    participant A as API (Laravel)
    participant C as Cache
    participant D as Database
    
    U->>R: Visite page startups
    R->>S: startupService.getAll()
    S->>A: GET /api/jeb/startups
    A->>C: Check cache
    alt Cache hit
        C->>A: Return cached data
    else Cache miss
        A->>D: Query database
        D->>A: Return data
        A->>C: Store in cache
    end
    A->>S: JSON response
    S->>R: Processed data
    R->>U: Render startup list
```

### Architecture des Services Frontend
```mermaid
graph LR
    subgraph "Services Layer"
        A[httpService.js<br/>Base HTTP Client] --> B[startupService.js<br/>Startup Operations]
        A --> C[newsService.js<br/>News Operations]
        A --> D[userService.js<br/>User Operations]
        A --> E[messageService.js<br/>Messaging]
        A --> F[cacheService.js<br/>Client Cache]
    end
    
    subgraph "Components"
        G[StartupsList] --> B
        H[NewsCatalog] --> C
        I[Profile] --> D
        J[Messages] --> E
        K[All Components] --> F
    end
```

### Authentification Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    
    U->>F: Enter credentials
    F->>A: POST /api/login
    A->>D: Validate user
    alt Valid credentials
        D->>A: User data
        A->>A: Generate token
        A->>F: Success + token
        F->>F: Store token/user
        F->>U: Redirect to dashboard
    else Invalid or null password
        A->>F: Error + action_required
        F->>U: Show reset password option
    end
```

---

## 🔐 Authentification

### Système d'Authentification
- **Méthode**: Laravel Sanctum (Token-based)
- **Table**: `jeb_users` (non `users` standard)
- **Stockage Frontend**: localStorage

### Cas Spéciaux

#### 1. Mot de passe NULL
```javascript
// Quand un utilisateur a password = NULL en base
{
  "success": false,
  "action_required": "reset_password",
  "message": "Votre mot de passe n'est pas défini. Veuillez le définir."
}

// Frontend doit alors afficher bouton "Définir mot de passe"
```

#### 2. Utilisateur existant lors de l'inscription
```javascript
// Si l'email existe déjà avec password = NULL
{
  "success": true,
  "message": "Profil complété avec succès",
  "data": {
    "user": { /* données mises à jour */ },
    "token": "new_token"
  }
}
```

### Middleware et Protection
```javascript
// Frontend - Protection des routes
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!user.id || user.role !== 'admin') {
    return <Navigate to="/login" />;
  }
  
  return children;
};

// Backend - Middleware Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'getUser']);
    // ... autres routes protégées
});
```

---

## 🛠️ Services Frontend

### 1. httpService.js
```javascript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const httpService = {
  client: axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  }),

  // Méthodes CRUD
  get: (url, config = {}) => httpService.client.get(url, config),
  post: (url, data, config = {}) => httpService.client.post(url, data, config),
  put: (url, data, config = {}) => httpService.client.put(url, data, config),
  delete: (url, config = {}) => httpService.client.delete(url, config),
};

// Intercepteurs automatiques
httpService.client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 2. cacheService.js
```javascript
class CacheService {
  constructor() {
    this.cache = new Map();
    this.expiryTimes = new Map();
  }

  set(key, data, ttlMinutes = 5) {
    this.cache.set(key, data);
    this.expiryTimes.set(key, Date.now() + (ttlMinutes * 60 * 1000));
  }

  get(key) {
    if (this.isExpired(key)) {
      this.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  isExpired(key) {
    const expiry = this.expiryTimes.get(key);
    return expiry && Date.now() > expiry;
  }

  delete(key) {
    this.cache.delete(key);
    this.expiryTimes.delete(key);
  }
}

export default new CacheService();
```

### 3. Hook Personnalisé useApi
```javascript
import { useState, useEffect } from 'react';

export const useApi = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await apiCall();
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall();
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch };
};

// Usage
const StartupsComponent = () => {
  const { data: startups, loading, error, refetch } = useApi(
    () => startupService.getAll({ limit: 50 }),
    []
  );

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div>
      <button onClick={refetch}>Actualiser</button>
      {startups?.map(startup => (
        <div key={startup.id}>{startup.name}</div>
      ))}
    </div>
  );
};
```

---

## 🖼️ Gestion des Images

### Backend - Stockage Supabase
```php
class JebImageController extends Controller
{
    public function getFounderImage($startupId, $founderId)
    {
        // 1. Check local cache
        $localPath = storage_path("app/public/images/founders/{$startupId}_{$founderId}.jpg");
        
        if (file_exists($localPath)) {
            return response()->file($localPath);
        }
        
        // 2. Fetch from Supabase
        $imageRecord = DB::table('jeb_images')
            ->where('entity_type', 'founder')
            ->where('entity_id', $founderId)
            ->where('startup_id', $startupId)
            ->first();
            
        if (!$imageRecord) {
            return response()->json(['error' => 'Image not found'], 404);
        }
        
        // 3. Download and cache locally
        $supabaseUrl = $imageRecord->supabase_url;
        $imageContent = file_get_contents($supabaseUrl);
        
        if ($imageContent) {
            file_put_contents($localPath, $imageContent);
            return response($imageContent)
                ->header('Content-Type', $imageRecord->mime_type);
        }
        
        return response()->json(['error' => 'Unable to fetch image'], 404);
    }
}
```

### Frontend - Affichage Images
```javascript
const ImageComponent = ({ src, alt, fallback }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const handleError = () => {
    setError(true);
    setLoading(false);
    if (fallback) {
      setImgSrc(fallback);
    }
  };

  const handleLoad = () => {
    setLoading(false);
    setError(false);
  };

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
          <div className="animate-pulse">Chargement...</div>
        </div>
      )}
      <img
        src={imgSrc}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={`transition-opacity duration-200 ${loading ? 'opacity-0' : 'opacity-100'}`}
      />
      {error && !fallback && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-500">
          Image non disponible
        </div>
      )}
    </div>
  );
};

// Usage avec image de fondateur
const FounderImage = ({ startup, founder }) => (
  <ImageComponent
    src={`${API_BASE_URL}/jeb/images/founders/${startup.id}/${founder.id}`}
    alt={founder.name}
    fallback="/images/default-avatar.png"
  />
);
```

---

## ⚡ Cache et Performance

### Backend - JebCacheService
```php
class JebCacheService
{
    public static function remember($type, $params, $callback, $ttl = 300)
    {
        $cacheKey = self::generateCacheKey($type, $params);
        
        return Cache::remember($cacheKey, $ttl, $callback);
    }
    
    private static function generateCacheKey($type, $params)
    {
        ksort($params); // Assurer la cohérence
        return 'jeb_' . $type . '_' . md5(serialize($params));
    }
    
    public static function forget($type, $params = [])
    {
        $cacheKey = self::generateCacheKey($type, $params);
        Cache::forget($cacheKey);
    }
    
    public static function flushType($type)
    {
        $tags = ['jeb_' . $type];
        Cache::tags($tags)->flush();
    }
}
```

### Frontend - Cache Client
```javascript
// Service de cache côté client
class ClientCacheService {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
  }

  set(key, data, ttl = 300000) { // 5 minutes par défaut
    this.cache.set(key, data);
    this.timestamps.set(key, Date.now() + ttl);
  }

  get(key) {
    if (this.isExpired(key)) {
      this.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  isExpired(key) {
    const expiry = this.timestamps.get(key);
    return !expiry || Date.now() > expiry;
  }

  delete(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
  }

  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }
}

// Hook pour cache automatique
export const useCachedApi = (key, apiCall, ttl = 300000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      // Vérifier le cache d'abord
      const cached = clientCache.get(key);
      if (cached) {
        setData(cached);
        setLoading(false);
        return;
      }

      // Sinon, appel API
      try {
        const response = await apiCall();
        const result = response.data;
        
        clientCache.set(key, result, ttl);
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [key]);

  return { data, loading, error };
};
```

---

## 🚀 Déploiement et Configuration

### Variables d'Environnement

#### Backend (.env)
```env
# Database
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=jeb_incubator
DB_USERNAME=root
DB_PASSWORD=

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# CORS
FRONTEND_ORIGINS=http://localhost:5173,http://localhost:5174,https://yourapp.com

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

#### Frontend (.env)
```env
# API Configuration
VITE_API_URL=http://localhost:8000/api
VITE_APP_URL=http://localhost:5173

# Supabase (si accès direct)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Scripts de Déploiement

#### Backend
```bash
# Installation
composer install --optimize-autoloader --no-dev

# Configuration
php artisan key:generate
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Base de données
php artisan migrate --force
php artisan db:seed --force

# Stockage
php artisan storage:link

# Permissions
chmod -R 775 storage bootstrap/cache
```

#### Frontend
```bash
# Installation
npm install

# Build production
npm run build

# Serveur de prévisualisation
npm run preview
```

### Configuration Nginx

```nginx
server {
    listen 80;
    server_name yourapp.com;
    
    # Frontend (SPA)
    root /var/www/frontend/dist;
    index index.html;
    
    # Servir les fichiers statiques
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Proxy vers Laravel API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Gestion des images
    location ~* \.(jpg|jpeg|png|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 📝 Exemples d'Utilisation Complets

### 1. Composant Liste de Startups avec Filtres
```javascript
import React, { useState, useEffect } from 'react';
import { startupService } from '../services/startupService';
import { useCachedApi } from '../hooks/useCachedApi';

const StartupsList = () => {
  const [filters, setFilters] = useState({
    sector: '',
    maturity: '',
    search: ''
  });

  // Cache automatique basé sur les filtres
  const cacheKey = `startups_${JSON.stringify(filters)}`;
  const { data: startups, loading, error } = useCachedApi(
    cacheKey,
    () => startupService.getAll(filters),
    300000 // 5 minutes
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Erreur: {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Filtres */}
      <div className="mb-8 bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Filtres</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select 
            value={filters.sector}
            onChange={(e) => handleFilterChange('sector', e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Tous les secteurs</option>
            <option value="Tech">Tech</option>
            <option value="FinTech">FinTech</option>
            <option value="HealthTech">HealthTech</option>
          </select>

          <select 
            value={filters.maturity}
            onChange={(e) => handleFilterChange('maturity', e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Toutes les maturités</option>
            <option value="Idea">Idée</option>
            <option value="MVP">MVP</option>
            <option value="Growth">Croissance</option>
            <option value="Mature">Mature</option>
          </select>

          <input
            type="text"
            placeholder="Rechercher..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>
      </div>

      {/* Résultats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {startups?.map(startup => (
          <div key={startup.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            {startup.has_image && (
              <img
                src={`${import.meta.env.VITE_API_URL}/jeb/images/startups/${startup.id}`}
                alt={startup.name}
                className="w-full h-48 object-cover rounded-t-lg"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2">{startup.name}</h3>
              <div className="text-sm text-gray-600 mb-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded mr-2">
                  {startup.sector}
                </span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                  {startup.maturity}
                </span>
              </div>
              <p className="text-gray-700 mb-4 line-clamp-3">
                {startup.description}
              </p>
              
              {startup.founders && startup.founders.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-sm mb-2">Fondateurs:</h4>
                  <div className="flex flex-wrap gap-2">
                    {startup.founders.map((founder, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        {founder.has_image && (
                          <img
                            src={`${import.meta.env.VITE_API_URL}/jeb/images/founders/${startup.id}/${founder.id}`}
                            alt={founder.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        <span className="text-sm">{founder.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  {startup.address}
                </div>
                <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors">
                  Voir plus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!startups?.length && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Aucune startup trouvée</p>
        </div>
      )}
    </div>
  );
};

export default StartupsList;
```

### 2. Système d'Authentification Complet
```javascript
// AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { userService } from '../services/userService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      
      // Vérifier que le token est toujours valide
      userService.getCurrentUser()
        .then(response => {
          setUser(response.data);
        })
        .catch(() => {
          logout();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    try {
      const response = await userService.login(credentials);
      const { user: userData, token } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      const errorData = error.response?.data;
      
      if (errorData?.action_required === 'reset_password') {
        return {
          success: false,
          action_required: 'reset_password',
          message: errorData.message
        };
      }

      throw error;
    }
  };

  const register = async (userData) => {
    const response = await userService.register(userData);
    const { user: newUser, token } = response.data.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);

    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isAuthenticated = () => {
    return !!user && !!localStorage.getItem('token');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAdmin,
    isAuthenticated
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// LoginPage.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShowResetPassword(false);

    try {
      const result = await login(formData);
      
      if (result.success) {
        navigate('/');
      } else if (result.action_required === 'reset_password') {
        setError(result.message);
        setShowResetPassword(true);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      await userService.forgotPassword({ email: formData.email });
      alert('Email de réinitialisation envoyé !');
    } catch (error) {
      alert('Erreur lors de l\'envoi de l\'email');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Connexion à JEB Incubator
          </h2>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="mt-1 relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Votre email"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="mt-1 relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Votre mot de passe"
              />
            </div>
          </div>

          {showResetPassword && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
              <p className="text-yellow-800 mb-2">
                Votre mot de passe n'est pas défini.
              </p>
              <button
                type="button"
                onClick={handleResetPassword}
                className="text-blue-600 underline hover:text-blue-800"
              >
                Cliquez ici pour le définir
              </button>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>

          <div className="text-center">
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Créer un compte
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
```

---

## ✅ Bonnes Pratiques et Recommandations

### 1. Gestion d'Erreurs
```javascript
// Service avec gestion d'erreurs uniforme
const apiCall = async (fn) => {
  try {
    const response = await fn();
    return { data: response.data, error: null };
  } catch (error) {
    console.error('API Error:', error);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    return {
      data: null,
      error: error.response?.data?.message || 'Une erreur est survenue'
    };
  }
};
```

### 2. Validation côté Frontend
```javascript
// Validation de formulaire avec Yup
import * as Yup from 'yup';

const startupValidationSchema = Yup.object({
  name: Yup.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne peut dépasser 100 caractères')
    .required('Le nom est obligatoire'),
  
  email: Yup.string()
    .email('Email invalide')
    .required('L\'email est obligatoire'),
  
  sector: Yup.string()
    .required('Le secteur est obligatoire'),
});
```

### 3. Optimisation des Performances
```javascript
// Lazy loading des composants
const LazyComponent = lazy(() => 
  import('./HeavyComponent').then(module => ({
    default: module.HeavyComponent
  }))
);

// Memoization des composants coûteux
const ExpensiveComponent = memo(({ data }) => {
  const processedData = useMemo(() => {
    return data.map(item => heavyProcessing(item));
  }, [data]);

  return <div>{/* render */}</div>;
});
```

### 4. Tests
```javascript
// Tests unitaires avec Jest/React Testing Library
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { startupService } from '../services/startupService';
import StartupsList from '../components/StartupsList';

jest.mock('../services/startupService');

test('affiche la liste des startups', async () => {
  const mockStartups = [
    { id: 1, name: 'TechCorp', sector: 'Tech' }
  ];

  startupService.getAll.mockResolvedValue({
    data: mockStartups
  });

  render(<StartupsList />);

  await waitFor(() => {
    expect(screen.getByText('TechCorp')).toBeInTheDocument();
  });
});
```

---

Cette documentation complète couvre tous les aspects de l'API JEB Incubator, du backend Laravel au frontend React, avec des schémas d'architecture, des exemples concrets et les bonnes pratiques de développement.