package com.syntaxhypersoft.hyperglass

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.os.VibrationEffect
import android.os.Vibrator
import android.util.Log
import android.view.Display
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.roundToInt

/**
 * HyperGlass OS — системная оболочка.
 *
 * WebView-движок с максимальным приоритетом отрисовки:
 *  - THREAD_PRIORITY_URGENT_DISPLAY у UI-потока;
 *  - RENDERER_PRIORITY_IMPORTANT у рендерера WebView (не убивается системой);
 *  - принудительный выбор режима дисплея с максимальной герцовкой
 *    (60 / 90 / 120 / 144 / 165 / 185 Гц — что поддерживает экран);
 *  - аппаратное ускорение, immersive-режим, мост HyperGlass -> JS.
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var insetTop = 0
    private var insetBottom = 0

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Максимальный приоритет потока, который занимается отрисовкой UI
        try {
            Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_DISPLAY)
        } catch (_: Exception) {
        }

        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                    or WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS
        )
        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.TRANSPARENT

        webView = WebView(this)
        configureWebView(webView)
        setContentView(webView)

        applyMaxRefreshRate()
        listenInsets(webView)

        webView.loadUrl("file:///android_asset/index.html")
    }

    // ---------------------------------------------------------------- WebView

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView(wv: WebView) {
        val s: WebSettings = wv.settings
        s.javaScriptEnabled = true
        s.domStorageEnabled = true
        s.cacheMode = WebSettings.LOAD_DEFAULT
        s.mediaPlaybackRequiresUserGesture = false
        s.textZoom = 100                       // не масштабировать текст — ровная геометрия UI
        s.useWideViewPort = true
        s.loadWithOverviewMode = true
        s.setSupportZoom(false)
        s.builtInZoomControls = false
        s.displayZoomControls = false
        s.allowFileAccess = true

        // Рендерер WebView получает высший приоритет и не выгружается системой
        if (Build.VERSION.SDK_INT >= 26) {
            wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true)
        }

        wv.setBackgroundColor(Color.BLACK)
        wv.isVerticalScrollBarEnabled = false
        wv.isHorizontalScrollBarEnabled = false
        wv.overScrollMode = View.OVER_SCROLL_NEVER
        wv.webViewClient = WebViewClient()
        wv.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(m: ConsoleMessage): Boolean {
                Log.d("HyperGlass", "${m.message()} [${m.lineNumber()}]")
                return true
            }
        }
        wv.addJavascriptInterface(Bridge(), "HyperGlass")
    }

    // ------------------------------------------------------- Частота обновления

    private fun currentDisplay(): Display? =
        if (Build.VERSION.SDK_INT >= 30) display
        else @Suppress("DEPRECATION") windowManager.defaultDisplay

    /** Выбирает режим дисплея с максимальной герцовкой (при текущем разрешении). */
    private fun applyMaxRefreshRate() {
        try {
            val d = currentDisplay() ?: return
            var best = d.supportedModes[0]
            for (m in d.supportedModes) {
                if (m.refreshRate > best.refreshRate) best = m
            }
            val lp = window.attributes
            lp.preferredDisplayModeId = best.modeId
            window.attributes = lp
        } catch (_: Exception) {
        }
    }

    // ------------------------------------------------------------------ Insets

    private fun listenInsets(v: View) {
        v.setOnApplyWindowInsetsListener { _, insets ->
            if (Build.VERSION.SDK_INT >= 30) {
                insetTop = insets.getInsets(WindowInsets.Type.statusBars()).top
                insetBottom = insets.getInsets(WindowInsets.Type.navigationBars()).bottom
            } else {
                @Suppress("DEPRECATION")
                insetTop = insets.systemWindowInsetTop
                @Suppress("DEPRECATION")
                insetBottom = insets.systemWindowInsetBottom
            }
            evaluate("window.HyperGlassSystem && window.HyperGlassSystem.setInsets($insetTop,$insetBottom)")
            insets
        }
    }

    // ---------------------------------------------------------------- Immersive

    private fun enterImmersive() {
        val decor = window.decorView
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false)
            val c = window.insetsController
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                c.systemBarsBehavior =
                    WindowInsetsControllerCompatBehavior()
            }
        } else {
            @Suppress("DEPRECATION")
            decor.systemUiVisibility = (
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    )
        }
    }

    /** Константа поведения системных панелей (вынесено, чтобы не путать версиями). */
    private fun WindowInsetsControllerCompatBehavior(): Int =
        if (Build.VERSION.SDK_INT >= 30)
            android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        else 0

    // ------------------------------------------------------------------- Bridge

    private fun evaluate(js: String) {
        runOnUiThread {
            try {
                if (webView.progress == 100) webView.evaluateJavascript(js, null)
            } catch (_: Exception) {
            }
        }
    }

    /**
     * Мост JS -> Kotlin. Доступен в интерфейсе как window.HyperGlass.
     * Все методы выполняются безопасно, без падения приложения.
     */
    inner class Bridge {

        @JavascriptInterface
        fun getDeviceInfo(): String {
            val o = JSONObject()
            try {
                val dm = resources.displayMetrics
                o.put("model", Build.MODEL ?: "")
                o.put("manufacturer", Build.MANUFACTURER ?: "")
                o.put("brand", Build.BRAND ?: "")
                o.put("device", Build.DEVICE ?: "")
                o.put("androidVersion", Build.VERSION.RELEASE ?: "")
                o.put("sdkInt", Build.VERSION.SDK_INT)
                o.put("screenW", dm.widthPixels)
                o.put("screenH", dm.heightPixels)
                o.put("density", dm.density.toDouble())
                o.put("refreshRate", currentDisplay()?.refreshRate?.roundToInt() ?: 60)
                val rates = currentDisplay()?.supportedModes
                    ?.map { it.refreshRate.roundToInt() }
                    ?.distinct()?.sortedDescending() ?: listOf(60)
                o.put("rates", JSONArray(rates))
                o.put("heapMaxMb", Runtime.getRuntime().maxMemory() / (1024L * 1024L))
                o.put("poweredBy", "SyntaxHyperSoft")

                val bi = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                if (bi != null) {
                    val level = bi.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
                    val scale = bi.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
                    o.put(
                        "batteryLevel",
                        if (level >= 0 && scale > 0) level * 100 / scale else -1
                    )
                    o.put(
                        "charging",
                        bi.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ==
                                BatteryManager.BATTERY_STATUS_CHARGING
                    )
                }
            } catch (_: Exception) {
            }
            return o.toString()
        }

        @JavascriptInterface
        fun vibrate(ms: Int) {
            try {
                val v = getSystemService(Vibrator::class.java) ?: return
                val d = ms.coerceIn(5, 400).toLong()
                if (Build.VERSION.SDK_INT >= 26) {
                    v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE))
                }
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun setBrightness(percent: Int) {
            runOnUiThread {
                try {
                    val lp = window.attributes
                    lp.screenBrightness = (percent / 100f).coerceIn(0.02f, 1f)
                    window.attributes = lp
                } catch (_: Exception) {
                }
            }
        }

        @JavascriptInterface
        fun getBrightness(): Int = try {
            val b = window.attributes.screenBrightness
            if (b < 0) 70 else (b * 100).roundToInt()
        } catch (_: Exception) {
            70
        }

        @JavascriptInterface
        fun getInsets(): String {
            val o = JSONObject()
            try {
                o.put("top", insetTop)
                o.put("bottom", insetBottom)
            } catch (_: Exception) {
            }
            return o.toString()
        }

        @JavascriptInterface
        fun getSupportedRefreshRates(): String = try {
            val d = currentDisplay()
            val rates = d?.supportedModes
                ?.map { it.refreshRate.roundToInt() }
                ?.distinct()?.sortedDescending() ?: listOf(60)
            JSONArray(rates).toString()
        } catch (_: Exception) {
            "[60]"
        }

        /** Переключение герцовки: выбираем ближайший поддерживаемый режим. */
        @JavascriptInterface
        fun setPreferredRefreshRate(hz: Float) {
            runOnUiThread {
                try {
                    val d = currentDisplay() ?: return@runOnUiThread
                    var best = d.supportedModes[0]
                    for (m in d.supportedModes) {
                        if (abs(m.refreshRate - hz) < abs(best.refreshRate - hz)) best = m
                    }
                    val lp = window.attributes
                    lp.preferredDisplayModeId = best.modeId
                    window.attributes = lp
                } catch (_: Exception) {
                }
            }
        }

        @JavascriptInterface
        fun getRefreshRate(): Float = try {
            currentDisplay()?.refreshRate ?: 60f
        } catch (_: Exception) {
            60f
        }

        @JavascriptInterface
        fun keepScreenOn(on: Boolean) {
            runOnUiThread {
                if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }

        @JavascriptInterface
        fun exitApp() {
            runOnUiThread { finishAffinity() }
        }
    }

    // ----------------------------------------------------------- Жизненный цикл

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enterImmersive()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // Кнопка "Назад" управляет интерфейсом HyperGlass, а не закрывает систему
        evaluate("window.HyperGlassSystem && window.HyperGlassSystem.onBack()")
    }

    override fun onPause() {
        super.onPause()
        try { webView.onPause() } catch (_: Exception) {}
    }

    override fun onResume() {
        super.onResume()
        try { webView.onResume() } catch (_: Exception) {}
        enterImmersive()
    }

    override fun onDestroy() {
        super.onDestroy()
        try { webView.destroy() } catch (_: Exception) {}
    }
}
