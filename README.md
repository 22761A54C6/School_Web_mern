# School Management System

Full-stack School Management application powered by **Spring Boot (Gradle, Java 21)**, **MongoDB Atlas**, and **React Native (Expo)**.

## Tech Stack
- **Backend**: Java 21, Spring Boot, Gradle Wrapper (`gradlew`), Spring Data MongoDB, BCrypt (`spring-security-crypto`)
- **Frontend**: React Native (Expo SDK 58), React Native Web, AsyncStorage, Axios
- **Database**: MongoDB (`school_management` database with UUID string IDs across `schools`, `users`, `subjects`, `notices`, `complains`)

## Getting Started

### 1. Configure Backend (`backend/.env`)
Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Run the Spring Boot server:
```powershell
cd backend
.\gradlew.bat bootRun
```

### 2. Run React Native Frontend (`frontend/`)
Configure `frontend/.env` (`EXPO_PUBLIC_API_URL=http://localhost:5000`, or your LAN IP when testing on a physical phone), then run:
```powershell
cd frontend
npm install
npx expo start --web
```

### 3. Build Android `.apk` via Expo EAS
```powershell
cd frontend
npx eas-cli login
npx eas-cli build -p android --profile preview
```
