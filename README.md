# TutorHub â€“ Campus Peer Tutoring App

## 1. Project Description

TutorHub is a mobile application developed using React Native, Expo, and TypeScript that allows students to browse available campus tutoring sessions, search and filter subjects, book tutoring sessions, manage their bookings, and verify attendance through location-based check-in.

The application uses Supabase for authentication and database services, providing a centralized platform for managing student tutoring activities.

## 2. Application Screenshots

The following screenshots showcase the TutorHub mobile application.

### Login Screen
![Login Screen](assets/screenshots/login.png)

### Sessions Screen
![Sessions Screen](assets/screenshots/sessions.png)

### Session Details Screen
![Session Details](assets/screenshots/session-details.png)

### Book Session Screen
![Book Session](assets/screenshots/book-session.png)

### My Bookings Screen
![My Bookings](assets/screenshots/my-bookings.png)

### Profile Screen
![Profile Screen](assets/screenshots/profile.png)

## 3. Main Application Features

- Student registration and login.
- Browse available tutoring sessions.
- Search sessions by subject or tutor.
- Filter sessions by category.
- View tutoring session details.
- Book available tutoring sessions.
- Validate booking information before submission.
- Detect overlapping schedules and display conflict warnings.
- View and cancel personal bookings.
- Check in using the device's GPS location.
- Restrict check-in to the configured 200-meter radius.
- Manage profile information and profile photo.
- Receive local session reminders.
- Display loading, error, and empty states.
- Refresh session and booking information.

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Develop the mobile application interface. |
| Expo | Simplify React Native development and Android builds. |
| TypeScript | Provide type safety and improve code reliability. |
| Supabase | Provide authentication and database services. |
| PostgreSQL | Store tutoring sessions and booking records. |
| React Navigation | Manage screen navigation and application routes. |
| TanStack Query | Manage server-related session and booking data. |
| Zustand | Manage shared client-side filter state. |
| AsyncStorage | Persist supported local application data. |
| Expo Location | Access device location for attendance verification. |
| Expo Image Picker | Select or capture profile photos. |
| Expo Notifications | Schedule local notifications. |
| Jest | Run automated tests. |
| React Native Testing Library | Test React Native components and interactions. |
| EAS Build | Generate Android application builds. |

## 5. Navigation Structure

TutorHub uses React Navigation with a root stack navigator and bottom tab navigation.

### Navigation Organization

- RootNavigator
  - Authentication Navigator
    - Login Screen
    - Register Screen
  - Main Application Tabs
    - Sessions Screen
    - My Bookings Screen
    - Profile Screen
  - Session Details Screen
  - Book Session Screen

The root navigator determines whether the user should access the authentication screens or the main application based on the current authentication session.

### Route Parameters

The Session Details and Book Session navigation flow uses the session identifier (`sessionId`) to identify the selected tutoring session.

Passing the session identifier allows the destination screen to retrieve the required session information.

## 6. State Management and Data Handling

TutorHub uses different state management solutions depending on the type of information being handled.

### AuthContext

AuthContext manages the current authentication session and user information. It also provides the sign-out function.

### TanStack Query

TanStack Query manages server-related data, particularly tutoring sessions and student bookings. It handles loading states, errors, data retrieval, and query invalidation after booking operations.

### Zustand

Zustand manages shared client-side filter information, including the search text and selected category.

### AsyncStorage

AsyncStorage is used to persist supported local application information, including the profile photo URI and other configured persisted state.

### Supabase Database

Supabase PostgreSQL stores tutoring session and booking records. Row Level Security policies restrict authenticated users' access to their own booking records.

## 7. Schedule Conflict Detection (F21)

TutorHub includes a schedule conflict detection feature that helps students avoid booking tutoring sessions that overlap with their existing bookings.

The application uses a utility function named `hasConflict(candidate, bookedSessions)` to determine whether a proposed session overlaps with an existing booking.

A conflict occurs when two sessions are scheduled on the same day and their time intervals overlap.

The application identifies the first conflicting session or returns `null` when no conflict is detected.

When a conflict is found:

- The booking form displays a warning identifying the conflicting session and its schedule.
- The booking button changes to **Book Anyway**.
- The student can choose to proceed or select another session.
- The Sessions screen displays a **Conflict** label for sessions that overlap with existing bookings.

The conflict indicator updates when booking information changes, including after a booking is canceled.

## 8. Original Enhancement (F22)

TutorHub includes an enhancement that organizes students' bookings into weekday sections using React Native's SectionList.

Bookings are grouped according to their scheduled day, arranged in weekday order from Monday to Saturday. Each section displays the weekday and the number of bookings scheduled for that day.

This enhancement makes it easier for students to review and manage their tutoring schedules. The grouped list also updates automatically when bookings are canceled, keeping the displayed booking counts and records accurate.

## 9. Backend and Database Configuration

TutorHub uses Supabase Authentication and PostgreSQL.

The database schema is maintained in:

`supabase/schema.sql`

The SQL file contains the database table definitions, Row Level Security policies, and starter tutoring session data.

Row Level Security is enabled for booking records to restrict access according to the authenticated user's identity.

### Environment Variables

The application requires the following environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use a Supabase publishable key for the client application. Never include a Supabase secret or service-role key in the mobile application or public repository.

## 10. Installation and Setup

### Requirements

- Node.js and npm
- Visual Studio Code
- Android Studio Emulator or an Android device
- Supabase account
- Expo account

### Step 1: Clone the Repository

```bash
git clone https://github.com/elbambojannahrodynn0-stack/IT313_Elbambo_Jannah_TutorHub.git
cd IT313_Elbambo_Jannah_TutorHub
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Copy the contents of `.env.example` into `.env` and replace the placeholder values with your Supabase project URL and publishable key.

Do not commit the `.env` file.

### Step 4: Configure the Supabase Database

1. Open your Supabase project.
2. Navigate to the SQL Editor.
3. Open `supabase/schema.sql`.
4. Copy its SQL contents into the SQL Editor.
5. Execute the script.
6. Confirm that the required tables and policies have been created.

### Step 5: Start the Application

```bash
npx expo start
```

Use Expo Go if the project's native dependencies support it, or use the appropriate development build when required.

## 11. Demo Account

Instructors can register their own accounts through the TutorHub registration screen to explore the application's authentication, tutoring session browsing, and booking features.

No pre-created demo account credentials are required. Account registration is available directly within the application.

For security, no personal account credentials, passwords, API keys, or access tokens are published in this repository.

## 12. Automated Testing and TypeScript Verification

TutorHub uses Jest and React Native Testing Library for automated testing.

Run the automated tests using:

```bash
npm test -- --runInBand
```

Run the TypeScript check using:

```bash
npx tsc --noEmit
```

### Latest Verified Test Results

- Test Suites: 3 passed
- Tests: 20 passed
- Failed Tests: 0
- TypeScript Check: Passed

The automated tests cover selected application components and utility functions, including session filtering and schedule conflict detection.

## 13. Debugging and Problem Resolution

During development, an issue occurred in the Sessions screen where the search input lost focus while the user was typing. This interrupted continuous searching and required the user to select the search field again.

The issue was investigated in the Sessions screen implementation. The search header rendering was adjusted to preserve the search input component during filtering updates.

The updated implementation was checked using TypeScript and the automated test suite. It was also tested on an Android emulator and a physical Android device to confirm that the search input remained usable while typing.

## 14. Android Build

TutorHub uses Expo Application Services (EAS) to generate Android application builds.

Latest Android Preview APK

https://expo.dev/accounts/rodynn/projects/tutorhub/builds/a32cbac6-5ecf-4609-a951-697a3bffcfd5

Build Information

Item

Details

Platform

Android

Build Profile

Preview

Build Status

Successfully completed

Build ID

a32cbac6-5ecf-4609-a951-697a3bffcfd5

Installation

Successfully installed and tested on Pixel_6a emulator

Generate a New Preview APK

To generate another Android preview build, run:

npx eas-cli@latest build --platform android --profile preview

## 15. Project Structure

The following shows the main folder organization of the TutorHub project.

```text
IT313_Elbambo_Jannah_TutorHub/
├── assets/
│   └── screenshots/
│       ├── login.png
│       ├── sessions.png
│       ├── session-details.png
│       ├── book-session.png
│       ├── my-bookings.png
│       └── profile.png
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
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
├── package-lock.json
├── tsconfig.json
└── README.md
```

## 16. GitHub Repository

GitHub Repository:

https://github.com/elbambojannahrodynn0-stack/IT313_Elbambo_Jannah_TutorHub

## 17. Project Status

TutorHub has been developed using React Native, Expo, and TypeScript, with Supabase integration for authentication and database operations.

The application has been tested on an Android emulator and a physical Android device. Its implemented features include authentication, session browsing, booking management, schedule conflict detection, GPS-based check-in, profile management, and local notifications.

The latest verified automated test results show three passing test suites and twenty passing tests, with no TypeScript errors.
