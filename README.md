# Fitness Mobile

An iOS app for my fitness community, where friends log workouts, earn points and compete on a weekly leaderboard.
It's a React Native version of my existing web app. The Django backend stays as it is, and the React frontend is rebuilt screen by screen.

## How it fits together

| Part | Role | Repo |
| --- | --- | --- |
| Mobile app | iOS client | This repo |
| Backend | Django API, scoring, wearable syncing | [fitness_website_backend](https://github.com/rhettselby/fitness_website_backend) |
| Web app | React frontend being ported | [Fitness-Website](https://github.com/rhettselby/Fitness-Website) |

Both clients use the same API and accounts. Scoring happens in the backend, so the app only sends workouts and displays results.

## Planned stack

- Expo, React Native and TypeScript
- Expo Router for navigation
- TanStack Query for loading and caching API data
- Expo SecureStore for login tokens (JWT)

## Roadmap

**1. Core app**
- [x] Scaffolding ([details](#first-step-scaffolding))
- [ ] Login and sign-up
- [ ] Leaderboard
- [ ] Add a workout (gym, cardio, sport)

**2. Match the web app**
- [ ] Workout feed with likes and comments
- [ ] Groups
- [ ] Profile, workout calendar and weekly insights
- [ ] Connect Whoop, Oura and Strava

**3. Mobile only**
- [ ] Push notifications
- [ ] Apple Health
- [ ] TestFlight beta, then the App Store

**Later:** clan competitions, where teams of friends face off each week.

## First step: scaffolding

Create the project and every file needed to match the web app, without filling in the code. Each file only has a comment saying what belongs there and which web file it comes from.

| Folder | Contents |
| --- | --- |
| `src/app` | Screens: login, sign-up, connections, one group, and five tabs (Leaderboard, Feed, Add Workout, Groups, Profile) |
| `src/components` | Pieces of screens, grouped by feature |
| `src/api` | Calls to the Django backend |
| `src/context`, `src/hooks` | Shared login state and data loading |
| `src/lib`, `src/types` | Config, token storage, theme and shared types |

The app won't run until the screens in `src/app` are filled in.

## Development rules

- Use a local backend with a test database. Never develop against production, because test workouts would reach the real leaderboard.
- Set the API address with `EXPO_PUBLIC_API_URL` instead of hardcoding it.
- Don't put secrets in `EXPO_PUBLIC_` variables, because they ship inside the app.
