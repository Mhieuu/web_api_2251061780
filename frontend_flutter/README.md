# Flutter frontend for Library API

## Run
1. Install Flutter SDK (3.13+ recommended).
2. From `frontend_flutter/` run:
   - `flutter pub get`
   - `flutter run` (for web: `flutter run -d chrome`)

## Config
- API base URL is set in `lib/core/config/app_config.dart`.
- For Android emulator use `http://10.0.2.2:3000/api`.
- For iOS simulator/desktop/web use `http://localhost:3000/api` (or your LAN IP if on device).

## Accounts to test
- admin1@example.com / Password123!
- teacher1@example.com / Password123!
- student1@example.com / Password123!

## Features (initial)
- Login with JWT, persisted token.
- List and search books (public endpoint used).
- Logout.

Next steps: add book detail, borrow/return actions, and admin CRUD screens.
