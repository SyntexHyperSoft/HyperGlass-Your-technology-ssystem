# Contributing to HyperGlass OS

Thank you for your interest in contributing to **HyperGlass OS** (`HyperDroid`)!

## Workflow
1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes focused and clean:
   - Native Android bridge & hardware APIs live in `app/src/main/java/com/example/MainActivity.kt`.
   - Web shell styles and assets live in `app/src/main/assets/`.
3. Test the build locally:
   ```bash
   ./gradlew assembleDebug
   ./gradlew testDebugUnitTest
   ```
4. Never commit keystores (`*.jks`, `*.keystore`), `.env`, or `local.properties`.
5. Open a pull request with a short description of what changed and how it was tested.
