# Project Report: Projet Espaces Verts

## 1. Project Overview
**Projet Espaces Verts** (Green Spaces Project) is a modern, full-stack web application tailored for the management of gardens, green spaces, and botanical contents. It serves as a dedicated platform for professional gardeners ("Jardiniers") to securely log in, oversee their assigned gardens, and manage the plant life within those spaces. The application heavily emphasizes a premium, "nature-themed" aesthetic to provide a highly engaging user experience.

## 2. Technology Stack
The project leverages a robust and decoupled architecture, separating the client-side interface from the server-side API:

**Frontend (Client-Side):**
*   **Framework**: React (v19)
*   **Routing**: React Router DOM (v7) for seamless single-page application (SPA) navigation.
*   **Styling**: Bootstrap 5 and React-Bootstrap, enhanced with custom CSS. The design system features glassmorphism, nature-inspired color gradients, and dynamic micro-animations.
*   **HTTP Client**: Axios, used for communicating with the backend API.

**Backend (Server-Side):**
*   **Framework**: Laravel (v12)
*   **Language**: PHP 8.2
*   **Database**: SQLite (configured for lightweight and rapid local development and testing).
*   **Authentication**: Laravel Sanctum, providing secure, token-based API authentication.

## 3. Database Architecture & Core Models
The application's data layer is built around a relational structure with the following key models:

*   **`Jardinier` (Gardener)**: Acts as the authenticatable user entity. It stores personal information (`NomJardinier`, `prenom`, `date_embauche`) and authentication credentials (`login`, `mdp`).
*   **`Jardin` (Garden)**: Represents the physical locations being managed. It includes attributes such as `nomJardin`, `adresse`, `ville`, and `superficie` (surface area). A garden is directly tied to a specific `Jardinier`.
*   **`Plante` (Plant)**: Represents the catalog of various plant species available for the gardens.
*   **`Contenu` (Planting Content)**: An association model that tracks exactly which plants (`Plante`) are planted within which gardens (`Jardin`).

## 4. Key Features & Functionality
*   **Custom Authentication Flow**: A tailored login and registration system that bypasses standard user models in favor of the specialized `Jardinier` model, secured by Laravel Sanctum tokens.
*   **Premium Nature-Themed UI**: The user interface is highly polished. A standout feature is the custom navigation bar (`Navigation.js`) which incorporates SVG leaf icons, smooth gradient text, and a modern glassmorphic background.
*   **Interactive Dashboard**: A personalized landing area (`Dashboard.js`) welcoming the gardener and summarizing their workspace.
*   **Garden Management**: 
    *   **Mes Jardins**: A dedicated view (`JardinsList.js`) for the gardener to see their specific properties.
    *   **Gestion des Jardins**: A comprehensive management interface (`GestionJardins.js`) allowing for CRUD (Create, Read, Update, Delete) operations on the gardens.
*   **Plant Directory**: A dedicated section (`Plantes.js`) for interacting with the plant catalog.
*   **Global State Management**: Implementation of React Context API (`AuthContext`) to smoothly handle the current user's session state across all frontend components without prop-drilling.

## 5. Current State of the Project
The project is structurally sound and actively functional. Both the React frontend and the Laravel backend are fully scaffolded, configured, and integrated. Database migrations are set up for all core entities, and the application successfully handles full-stack workflows including secure user authentication and dynamic data rendering.
