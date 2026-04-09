# Hinweisportal

Ein webbasiertes Hinweisgeberportal gemäß dem Hinweisgeberschutzgesetz (HinSchG).  
Entwickelt mit Laravel 13 (Backend) und React + Vite + TypeScript (Frontend).

---

## Voraussetzungen

- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL
- Laravel CLI

---

## Installation

### 1. Repository klonen

```bash
git clone https://github.com/dein-username/hinweisportal.git
cd hinweisportal
```

### 2. Backend einrichten

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Datenbank in `.env` konfigurieren:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hinweisportal
DB_USERNAME=root
DB_PASSWORD=
```

Migrationen und Seeder ausführen:

```bash
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

Backend läuft auf: `http://localhost:8000`

---

### 3. Frontend einrichten

```bash
cd ../frontend
npm install
npm run dev
```

Frontend läuft auf: `http://localhost:5173`

---

## Zugangsdaten (Demo)

| Rolle | E-Mail | Passwort |
|-------|--------|----------|
| Admin | admin@hinweisportal.de | password |
| Reporter | selbst registrieren | — |

---

## Projektstruktur
hinweisportal/
├── backend/          # Laravel 13 API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Auth/AuthController.php
│   │   │   ├── HintController.php
│   │   │   ├── NotificationController.php
│   │   │   └── Admin/
│   │   │       ├── AdminHintController.php
│   │   │       └── AdminUserController.php
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Hint.php
│   │       ├── HintAttachment.php
│   │       ├── HintComment.php
│   │       ├── HintStatusLog.php
│   │       └── Notification.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/
│       └── api.php
└── frontend/         # React 19 + Vite + TypeScript
└── src/
├── api/
├── components/
├── pages/
│   ├── auth/
│   ├── reporter/
│   └── admin/
├── store/
└── types/

---

## Features

- Registrierung und Anmeldung mit Laravel Sanctum
- Anonyme Hinweisabgabe mit automatisch generiertem Dummy-Zugang
- 5-stufiger Hinweis-Wizard mit Aufklärung und Einverständnis
- Dateianhänge (PDF, Bilder, Word-Dokumente)
- Admin-Bereich mit Statusverwaltung und Kommentarfunktion
- Anonymisierung personenbezogener Daten im Admin-Bereich
- Zweiseitige Kommunikation zwischen Hinweisgeber und Admin
- Benachrichtigungssystem bei Statusänderungen
- Vollständig deutsche Benutzeroberfläche