# TutorHub - Campus Peer Tutoring App

## Project Description

TutorHub is a mobile application developed using React Native, Expo, and TypeScript. It allows students to browse tutoring sessions, book available sessions, manage their bookings, and access their profiles.

The application uses Supabase for authentication and database services.

## Technologies Used

- React Native
- Expo
- TypeScript
- Supabase
- PostgreSQL
- React Navigation
- TanStack Query
- Zustand
- AsyncStorage
- Expo Location
- Expo Image Picker
- Expo Notifications
- Jest
- React Native Testing Library
- EAS Build

## Main Features

- Student registration and login
- Browse tutoring sessions
- Search and filter tutoring sessions
- View session details
- Book and cancel tutoring sessions
- View personal bookings
- Location-based check-in
- Manage profile information and profile photo
- Local notifications
- Booking schedule conflict detection
- Loading, error, and empty states
- Pull-to-refresh functionality

## Installation and Setup

### Requirements

- Node.js and npm
- Visual Studio Code
- Android Studio Emulator or Android device
- Supabase account
- Expo account

### 1. Clone the Repository

```bash
git clone https://github.com/elbambojannahrodynn0-stack/TutorHub.git
cd TutorHub
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

Copy `.env.example` and replace the placeholders with your own Supabase project URL and publishable key.

Required variables:

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Never commit your `.env` file or expose private credentials.

### 4. Configure the Supabase Database

1. Open your Supabase project.
2. Navigate to the SQL Editor.
3. Open `supabase/schema.sql`.
4. Copy its SQL contents into the SQL Editor.
5. Execute the script.

### 5. Run the Application

```bash
npx expo start
```

### 6. Run TypeScript and Automated Tests

```bash
npx tsc --noEmit
npm test -- --runInBand
```

Latest verification results:

- Test Suites: 3 passed
- Tests: 20 passed
- Failed Tests: 0
- TypeScript Check: Passed

## Android Build

TutorHub uses Expo Application Services (EAS).

To create a preview APK:

```bash
npx eas-cli build --platform android --profile preview
```

The generated APK can be downloaded from the EAS build page and installed on a compatible Android device or emulator.

## Project Structure

```text
TutorHub/
├── assets/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── store/
│   ├── types/
│   └── utils/
├── supabase/
│   └── schema.sql
├── .env.example
├── app.json
├── eas.json
├── jest.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## Development Notes

- Supabase handles authentication and database operations.
- TanStack Query manages server-related session and booking data.
- Zustand manages client-side filter and profile state.
- React Navigation handles application navigation.
- Jest and React Native Testing Library are used for automated testing.

## Repository

GitHub: https://github.com/elbambojannahrodynn0-stack/TutorHub

## Project Status

TutorHub has been implemented and tested on an Android emulator. The project includes authentication, session browsing, booking management, profile features, and automated tests.