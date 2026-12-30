plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.syntaxhypersoft.hyperglass"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.syntaxhypersoft.hyperglass"
        minSdk = 26          // Android 8.0 — доступен setRendererPriorityPolicy
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

dependencies {
    // Внешних зависимостей нет — только Android SDK и Kotlin,
    // чтобы сборка была максимально быстрой и стабильной.
}
