# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm install` - Install dependencies
- `npx expo start` - Start the development server
- `npm run test` - Run tests with Jest in watch mode
- `npm run lint` - Run Expo linting
- `npm run web` - Launch web version (or type 'w' in Expo CLI)
- `npm run ios` - Launch iOS simulator
- `npm run android` - Launch Android emulator

## Architecture Overview

This is a React Native Expo app using TypeScript with file-based routing via Expo Router. The app is a digital democracy tool with various interactive components for image manipulation and user engagement.

### Core Structure

- **File-based routing**: Routes are defined by the folder structure in `/app/`
- **Authentication flow**: Split into `(auth)` and `(app)` route groups with automatic redirects
- **State management**: Redux with Redux Persist for authentication, colors, and sessions
- **Storage**: Expo SecureStore for sensitive data, AsyncStorage for general persistence

### Key Directories

- `/app/` - All screens and routes
  - `(auth)/` - Authentication screens (signin, signup, intro, etc.)
  - `(app)/` - Protected app screens (gallery, marbling, gumball, etc.)
- `/components/` - Reusable UI components, each with its own styles file
- `/features/authentication/` - Redux slices for auth, colors, and sessions
- `/services/` - Utility services (Color, ProgressService, Validate)
- `/utils/` - Helper utilities (axios config)

### Component Architecture

- Each component has its own directory with `Component.tsx` and `styles.tsx`
- Uses React Native StyleSheet for styling
- FontAwesome icons via `@fortawesome/react-native-fontawesome`
- Custom fonts: Roboto, RobotoBold, RobotoMono

### State Management

- Redux store configured with persistent auth, color, and session slices
- Authentication state includes token, user_id, and email
- Protected routes check for `user_id` and redirect to signin if missing
- Uses both Redux context and legacy session context (ctx.tsx)

### API Configuration

- Base API URL configured in `config.ts` (currently hardcoded)
- Axios configured with CSRF token handling for Django backend
- Cross-platform compatibility for web/mobile environments

### Special Features

- Interactive components: Marbling canvas, Gumball interactions, Color picker
- Image handling with Expo Image Picker
- QR code scanning capabilities
- Skia-powered graphics rendering
- Matter.js physics engine integration
