# HyperGlass OS (HyperDroid)

**Power by SyntaxHyperSoft** — *In search of technology and speed.*

Open-source Android launcher/OS shell concept inspired by HarmonyOS and HyperOS, built with **Kotlin (Android WebView bridge) + HTML / CSS / JavaScript**.

- **App name:** `HyperDroid`
- **Package ID:** `hyperglass.syntaxhypersoft.os`
- **Min SDK:** Android 7.0 (API 24)
- **Target / Compile SDK:** API 36
- **License:** [MIT](LICENSE)

---

## Features

### 3D Boot Sequence & Particles
- 3D sapphire prism emblem inside rotating titanium halo rings with dynamic light sweep and dust particles.
- Particle canvas that morphs into extruded 3D **HyperGlass OS** typography with touch swirl and shockwave transitions.
- Soft animated royal-blue orbs welcome screen adapting seamlessly to both light and dark themes.

### Themes & Visual Design
- **Pearl White Light Theme** & **Deep Obsidian Dark Theme** with deep royal-blue animated neon styling and bundled glass-wave wallpapers.
- Multi-layered glossy app icons with dynamic calendar date badge and ticking analog clock hands.
- Spring-physics open/close animations for apps, settings sub-pages, and desktop zoom-out blur.

### HarmonyOS-Style Setup Wizard
- 6-step initial setup with adaptive animated orbs and spring button feedback:
  1. Language (RU/EN) & Theme selection
  2. Live Network & Private DNS configuration
  3. Desktop grid, icon size, system navigation bar / notifications hiding & lock screen on launch
  4. Accent colors, wallpapers & font scale
  5. Brightness, 100–500% audio boost, `WRITE_SETTINGS` & Android Accessibility Settings shortcuts
  6. Animated completion ring

### Real Android Hardware Integrations (`window.HyperGlass`)
- **Connectivity:** Live Wi-Fi, mobile network status, network callbacks, and quick intents for Internet Panel, Wi-Fi, Mobile Data, Private DNS, Bluetooth, Airplane Mode, and Hotspot.
- **Display & Sensors:** Window & system brightness (when Modify System Settings is granted), preferred refresh rate selector (60 / 90 / 120 / 144+ Hz), auto-rotate toggle, edge-to-edge inset sync, and immersive system bar hiding.
- **Audio & Feedback:** Hardware volume sync (`onKeyDown`), stream volume control, **100–500% audio boost** (`LoudnessEnhancer` + Web Audio `GainNode` compressor), and haptic vibration.
- **Power & Camera:** Live battery telemetry receiver and real flashlight toggle via `CameraManager.setTorchMode` (no `CAMERA` permission required).
- **Accessibility:** In-app contrast/scale/navigation/lock controls plus a direct link to Android Accessibility Settings (without requiring `BIND_ACCESSIBILITY_SERVICE`).

### Built-in Apps
| App | Description |
| --- | --- |
| Settings | Device info, live Network/DNS, Display/Refresh Rate, Sound & Boost, System, Language, Reset |
| Monitor | Live dashboard for battery, network, refresh rate, and system status |
| Calculator | Expression calculator with operator precedence and percentages |
| Clock | Analog & digital clock, world time, stopwatch, and countdown timer |
| Calendar | Month grid, navigation, and event markers |
| Notes | Create, edit, and delete notes with local persistence |
| Weather | Multi-city forecast view |
| Gallery | Built-in wallpaper/media viewer |
| Music | Built-in Web Audio player with live 100–500% boost |
| Files | Folder tree explorer with breadcrumbs |

---

## Project Structure

```text
HyperGlassOS/
├── app/
│   ├── build.gradle.kts
│   ├── proguard-rules.pro
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/com/example/MainActivity.kt   # Kotlin engine, refresh rate & JS bridge
│       ├── res/                               # Adaptive icon, mipmaps, strings, theme
│       └── assets/
│           ├── index.html
│           ├── css/
│           │   ├── boot.css                   # 3D boot stage, prism, orbs
│           │   └── system.css                 # Themes, desktop, shade, apps, setup
│           ├── img/
│           │   ├── logo_3d.jpg                # 3D glass emblem
│           │   ├── wall_dark.jpg              # Dark sapphire wallpaper
│           │   └── wall_light.jpg             # Pearl white crystal wallpaper
│           └── js/
│               ├── core.js                    # JS↔Kotlin bridge, state, AudioEngine, i18n
│               ├── boot.js                    # Particle morph engine & boot orchestration
│               ├── setup.js                   # HarmonyOS-style setup wizard
│               ├── icons.js                   # Multi-layered icons & wallpapers
│               ├── apps.js                    # Built-in applications & live settings
│               └── desktop.js                 # Desktop, gestures, shade, lock screen
├── gradle/                                    # Version catalog & Gradle wrapper
├── build.gradle.kts
├── settings.gradle.kts
├── gradlew
├── .env.example
├── CONTRIBUTING.md
└── LICENSE
```

---

## Building from Source

1. Clone or unzip the repository and open the `HyperGlassOS` folder in **Android Studio** (Ladybug or newer recommended).
2. Let Gradle sync using the included wrapper (`gradlew`).
3. Run the `app` configuration on an Android device or emulator (Android 7.0+ / API 24+).
   - Or build from terminal:
     ```bash
     ./gradlew assembleDebug
     ```
   - To run unit tests:
     ```bash
     ./gradlew :app:testDebugUnitTest
     ```

> **Note:** Keystores (`*.jks`, `*.keystore`) are intentionally excluded for security. Android Studio automatically signs debug builds with your local debug keystore. To sign release builds in CI, provide `KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` environment variables.

> High refresh rates (90 / 120 / 144 Hz) are best tested on physical hardware; standard emulators report 60 Hz.

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

Released under the [MIT License](LICENSE).
