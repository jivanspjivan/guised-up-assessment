# Guised Up Mobile

Expo SDK 57 / React Native feed client for the Real Connections assessment.

## Configure

```bash
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL` based on where the app runs:

- iOS simulator: `http://127.0.0.1:8000/api`
- Android emulator: `http://10.0.2.2:8000/api`
- Physical device: `http://<your-computer-LAN-IP>:8000/api`

The device and backend computer must be able to reach each other. The development client automatically obtains a Sanctum token using the seeded credentials in `.env`.

## Run

```bash
npm install
npm start
```

## Verify

```bash
npm run typecheck
npx expo-doctor
EXPO_NO_TELEMETRY=1 npx expo export --platform android --output-dir /tmp/guised-mobile-dist --clear
```

## File Flow

- `src/api/client.ts` performs development login and attaches bearer tokens.
- `src/hooks/useFeed.ts` owns feed, search, pagination, refresh, and reaction state.
- `src/screens/FeedScreen.tsx` renders the screen and all states.
- `src/components/PostCard.tsx` renders each post and optimistic reaction control.
- `src/components/PostMedia.tsx` renders remote post images with loading and failure states.
- `src/components/FeedSkeleton.tsx` provides structured initial-loading feedback.
- `src/components/SearchBar.tsx` captures natural-language search text.

The visual system uses a calm editorial palette, responsive centered content, a branded hero, semantic-match badges, deterministic avatar colors, and custom states rather than default React Native styling.

Tokens are intentionally kept in memory for this one-screen assessment. A production app should replace automatic demo login with a real login screen and store tokens using an appropriate secure-storage library.
