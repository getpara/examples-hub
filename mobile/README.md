# Mobile Examples

Native and cross-platform mobile application examples.

## Folder Structure

```
mobile/
├── with-expo/                   # Expo with auth, wallets, signing, smart accounts and ramps
├── with-react-native/           # React Native (bare workflow)
├── with-flutter/                # Flutter (Dart)
└── with-swift/                  # Native Swift (iOS)
```

## Examples

| Example | Framework | Platform | Description |
|---------|-----------|----------|-------------|
| `with-expo` | Expo | iOS, Android | Auth, wallets on five chains, signing, smart accounts and ramps |
| `with-react-native` | React Native | iOS, Android | Bare React Native workflow |
| `with-flutter` | Flutter | iOS, Android | Cross-platform Flutter app |
| `with-swift` | Swift | iOS | Native iOS implementation |

## Quick Start

### Expo
```bash
cd with-expo
yarn install
npx expo start
```

### React Native
```bash
cd with-react-native
yarn install
npx pod-install  # iOS only
yarn ios  # or yarn android
```

### Flutter
```bash
cd with-flutter
flutter pub get
flutter run
```

### Swift
Open `with-swift/example.xcodeproj` in Xcode and run.

Each example has its own README with detailed setup instructions.
