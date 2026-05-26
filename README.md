# Espaces Verts — Application de gestion de jardins

Application web full-stack pour la gestion d'espaces verts.

## Stack technique

- **Frontend** : React.js + Bootstrap
- **Backend** : Laravel (PHP)
- **Base de données** : SQLite (dev) / MySQL (prod)

## Installation

### Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### Frontend (React)
```bash
cd frontend
npm install
npm start
```

## Comptes par défaut

| Rôle | Nom | Mot de passe |
|------|-----|-------------|
| Admin | admin | 123456789 |
