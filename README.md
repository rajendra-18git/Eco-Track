# 🌿 EcoTrack Carbon Footprint Tracker

**EcoTrack** is a premium, modern web platform designed to empower individuals to track their daily activities, analyze their carbon footprint in real-time, set sustainability goals, and receive personalized advice from an AI Sustainability Advisor. 

---

## 🚀 Key Features

*   **📊 Interactive Eco Dashboard**: Displays real-time KPI metrics (Sustainability Score, Weekly Emissions, Monthly Footprint, and Annual Projections) accompanied by clean category comparison and carbon breakdown visualization charts.
*   **📝 Activity Tracker**: Allows users to log their carbon-emitting or carbon-offsetting habits across five major categories: *Transportation, Home Energy, Food Choices, Water Consumption, and Waste Management*.
*   **📈 Reports & Analytics**: Provides advanced log registries with custom date and category filters. Users can export their carbon footprint summaries as formatted CSV spreadsheets or PDF report documents.
*   **🎯 Goals & Achievements**: Enables users to set monthly carbon targets for specific categories, track progress bars, and earn digital badges or maintain streaks for completing sustainable milestones.
*   **🤖 AI Sustainability Advisor**: A conversational chatbot that offers personalized recommendations. If the Gemini API key is depleted or offline, the chatbot switches to a fallback rules-based engine supporting dialogue prompts.

---

## 🛠️ Technology Stack

### Frontend (Client)
*   **Core**: React (v19) & Vite
*   **Routing**: React Router DOM (v6)
*   **Styling**: Tailwind CSS & Lucide Icons
*   **Visualizations**: React Google Charts

### Backend (Server)
*   **Runtime**: Node.js & Express
*   **PDF Generation**: PDFKit
*   **AI Engine**: Google Gen AI Node SDK (Gemini 2.5 Flash)

### Cloud Infrastructure
*   **Authentication**: Firebase Authentication
*   **Database**: Cloud Firestore

---

## 📁 Repository Structure

```
├── client/                     # Frontend Vite + React project
│   ├── src/
│   │   ├── components/         # Reusable UI elements & charts
│   │   ├── contexts/           # Authentication state context (Firebase & local mock)
│   │   ├── pages/              # View pages (Dashboard, Reports, AIAdvisor, etc.)
│   │   ├── services/           # Backend API integration and client-side config
│   │   └── utils/              # Client-side carbon calculations
├── server/                     # Backend Express server
│   ├── config/                 # Firebase Admin config
│   ├── controllers/            # Request handlers (AI advisor, Maps routing, PDF reports)
│   ├── middleware/             # Route validators & Firebase JWT verification
│   ├── routes/                 # Express endpoint routes
│   ├── tests/                  # Jest unit tests for the carbon calculation engine
│   └── utils/                  # Core carbon engine calculations
├── firestore.rules             # Secure Cloud Firestore rules
└── package.json                # Root package configuration (concurrent launcher scripts)
```

---

## 💻 Setup & Installation

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Install Dependencies
Run the installation script in the root directory to install packages for the root project, client, and server:
```bash
npm run install:all
```

### 3. Environment Configuration
Create a `.env` file in the `server/` directory and configure the environment variables:
```env
PORT=5000

# Firebase Client Credentials
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Google Integrations
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Running the Application Locally
To boot up both the Express backend and the Vite development server concurrently, run:
```bash
npm run dev
```
- **Frontend App**: `http://localhost:5173/`
- **Backend API**: `http://localhost:5000/`

### 5. Running Tests
To run unit tests verifying the calculation formulas of the carbon engine:
```bash
npm run test
```
