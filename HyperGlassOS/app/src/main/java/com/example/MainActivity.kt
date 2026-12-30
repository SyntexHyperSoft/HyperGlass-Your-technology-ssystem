package com.example

import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.hardware.display.DisplayManager
import android.media.AudioManager
import android.media.audiofx.LoudnessEnhancer
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.net.wifi.WifiManager
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.telephony.TelephonyManager
import android.util.Log
import android.view.Display
import android.view.KeyEvent
import android.view.View
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToInt

class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private var insetTop = 0
    private var insetBottom = 0
    private var pageReady = false
    private var barsHidden = true
    private var autoRotate = true
    private var torchOn = false
    private var torchCameraId: String? = null
    private var volumeBoostPercent = 100
    private var loudnessEnhancer: LoudnessEnhancer? = null
    private var receiverRegistered = false
    private var networkCallbackRegistered = false

    private val audioManager by lazy { getSystemService(AudioManager::class.java) }
    private val connectivityManager by lazy { getSystemService(ConnectivityManager::class.java) }
    private val wifiManager by lazy { applicationContext.getSystemService(WifiManager::class.java) }
    private val cameraManager by lazy { getSystemService(CameraManager::class.java) }

    private val batteryReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent != null) pushBattery(intent)
        }
    }

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) = pushNetwork()
        override fun onLost(network: Network) = pushNetwork()
        override fun onCapabilitiesChanged(network: Network, nc: NetworkCapabilities) = pushNetwork()
        override fun onLinkPropertiesChanged(network: Network, lp: android.net.LinkProperties) = pushNetwork()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        try {
            Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_DISPLAY)
        } catch (_: Exception) {
        }

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        initTorchId()
        initLoudnessEnhancer()

        webView = WebView(this)
        configureWebView(webView)
        setContentView(webView)

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    evaluate("window.HyperGlassSystem && window.HyperGlassSystem.onBack()")
                }
            }
        )

        applyMaxRefreshRate()
        listenInsets(webView)
        applySystemBars()

        webView.loadUrl("file:///android_asset/index.html")
    }

    private fun initTorchId() {
        try {
            val cm = cameraManager ?: return
            for (id in cm.cameraIdList) {
                val chars = cm.getCameraCharacteristics(id)
                val hasFlash = chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                val facing = chars.get(CameraCharacteristics.LENS_FACING)
                if (hasFlash && facing == CameraCharacteristics.LENS_FACING_BACK) {
                    torchCameraId = id
                    return
                }
            }
            for (id in cm.cameraIdList) {
                if (cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true) {
                    torchCameraId = id
                    return
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun initLoudnessEnhancer() {
        try {
            loudnessEnhancer = LoudnessEnhancer(0).apply {
                enabled = false
            }
        } catch (_: Exception) {
            loudnessEnhancer = null
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView(wv: WebView) {
        val s: WebSettings = wv.settings
        s.javaScriptEnabled = true
        s.domStorageEnabled = true
        s.cacheMode = WebSettings.LOAD_DEFAULT
        s.mediaPlaybackRequiresUserGesture = false
        s.textZoom = 100
        s.useWideViewPort = true
        s.loadWithOverviewMode = true
        s.setSupportZoom(false)
        s.builtInZoomControls = false
        s.displayZoomControls = false
        s.allowFileAccess = true

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true)
        }

        wv.setBackgroundColor(Color.parseColor("#02050B"))
        wv.isVerticalScrollBarEnabled = false
        wv.isHorizontalScrollBarEnabled = false
        wv.overScrollMode = View.OVER_SCROLL_NEVER
        wv.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                pageReady = true
                pushInsets()
                pushNetwork()
                val bi = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                if (bi != null) pushBattery(bi)
            }
        }
        wv.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(m: ConsoleMessage): Boolean {
                Log.d("HyperGlass", "${m.message()} [${m.lineNumber()}]")
                return true
            }
        }
        wv.addJavascriptInterface(Bridge(), "HyperGlass")
    }

    private fun currentDisplay(): Display? =
        getSystemService(DisplayManager::class.java)?.getDisplay(Display.DEFAULT_DISPLAY)

    private fun applyMaxRefreshRate() {
        try {
            val d = currentDisplay() ?: return
            val modes = d.supportedModes
            if (modes.isEmpty()) return
            var best = modes[0]
            for (m in modes) {
                if (m.refreshRate > best.refreshRate) best = m
            }
            val lp = window.attributes
            lp.preferredDisplayModeId = best.modeId
            window.attributes = lp
        } catch (_: Exception) {
        }
    }

    private fun listenInsets(v: View) {
        ViewCompat.setOnApplyWindowInsetsListener(v) { _, insets ->
            val density = resources.displayMetrics.density.coerceAtLeast(1f)
            val topPx = insets.getInsets(
                WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.displayCutout()
            ).top
            val bottomPx = insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom
            insetTop = (topPx / density).roundToInt()
            insetBottom = (bottomPx / density).roundToInt()
            pushInsets()
            insets
        }
    }

    private fun pushInsets() {
        evaluate("window.HyperGlassSystem && window.HyperGlassSystem.setInsets($insetTop,$insetBottom)")
    }

    private fun applySystemBars() {
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        if (barsHidden) {
            controller.hide(WindowInsetsCompat.Type.systemBars())
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars())
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.systemBarsBehavior =
                WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }

    private fun evaluate(js: String) {
        runOnUiThread {
            try {
                if (pageReady) webView.evaluateJavascript(js, null)
            } catch (_: Exception) {
            }
        }
    }

    private fun batteryJson(bi: Intent): JSONObject {
        val o = JSONObject()
        try {
            val level = bi.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
            val scale = bi.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
            val pct = if (level >= 0 && scale > 0) level * 100 / scale else -1
            val status = bi.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
            val plugged = bi.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0)
            val temp = bi.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0
            val voltage = bi.getIntExtra(BatteryManager.EXTRA_VOLTAGE, 0)
            val tech = bi.getStringExtra(BatteryManager.EXTRA_TECHNOLOGY) ?: "Li-ion"
            val health = when (bi.getIntExtra(BatteryManager.EXTRA_HEALTH, -1)) {
                BatteryManager.BATTERY_HEALTH_GOOD -> "good"
                BatteryManager.BATTERY_HEALTH_OVERHEAT -> "overheat"
                BatteryManager.BATTERY_HEALTH_COLD -> "cold"
                BatteryManager.BATTERY_HEALTH_DEAD -> "dead"
                BatteryManager.BATTERY_HEALTH_OVER_VOLTAGE -> "overvoltage"
                else -> "unknown"
            }
            val plugName = when (plugged) {
                BatteryManager.BATTERY_PLUGGED_AC -> "AC"
                BatteryManager.BATTERY_PLUGGED_USB -> "USB"
                BatteryManager.BATTERY_PLUGGED_WIRELESS -> "Wireless"
                else -> ""
            }
            o.put("batteryLevel", pct)
            o.put(
                "charging",
                status == BatteryManager.BATTERY_STATUS_CHARGING ||
                    status == BatteryManager.BATTERY_STATUS_FULL
            )
            o.put("full", status == BatteryManager.BATTERY_STATUS_FULL)
            o.put("plugged", plugName)
            o.put("tempC", temp)
            o.put("voltageMv", voltage)
            o.put("tech", tech)
            o.put("health", health)
        } catch (_: Exception) {
        }
        return o
    }

    @Suppress("DEPRECATION")
    private fun networkJson(): JSONObject {
        val o = JSONObject()
        try {
            val cm = connectivityManager
            val wm = wifiManager
            val wifiEnabled = try { wm?.isWifiEnabled ?: false } catch (_: Exception) { false }
            o.put("wifiEnabled", wifiEnabled)

            val active = cm?.activeNetwork
            val caps = active?.let { cm.getNetworkCapabilities(it) }
            val lp = active?.let { cm.getLinkProperties(it) }

            val hasWifi = caps?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
            val hasCell = caps?.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) == true
            val hasInternet = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
            val hasValidated = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true

            o.put("connected", hasInternet)
            o.put("validated", hasValidated)
            o.put("wifiConnected", hasWifi)
            o.put("mobileConnected", hasCell)
            o.put("downKbps", caps?.linkDownstreamBandwidthKbps ?: 0)
            o.put("upKbps", caps?.linkUpstreamBandwidthKbps ?: 0)

            val dnsArr = JSONArray()
            lp?.dnsServers?.forEach { addr ->
                addr.hostAddress?.let { dnsArr.put(it) }
            }
            o.put("dns", dnsArr)

            val privateDnsMode = try {
                Settings.Global.getString(contentResolver, "private_dns_mode") ?: "opportunistic"
            } catch (_: Exception) {
                "unknown"
            }
            val privateDnsHost = try {
                Settings.Global.getString(contentResolver, "private_dns_specifier") ?: ""
            } catch (_: Exception) {
                ""
            }
            o.put("privateDnsMode", privateDnsMode)
            o.put("privateDnsHost", privateDnsHost)

            if (wm != null && hasWifi) {
                try {
                    val info = wm.connectionInfo
                    val rawSsid = info?.ssid?.replace("\"", "") ?: ""
                    val ssid = if (rawSsid.isBlank() || rawSsid == "<unknown ssid>") "Wi-Fi" else rawSsid
                    val rssi = info?.rssi ?: -127
                    val signal = WifiManager.calculateSignalLevel(rssi, 5)
                    val ipInt = info?.ipAddress ?: 0
                    val ip = if (ipInt != 0) {
                        String.format(
                            Locale.US,
                            "%d.%d.%d.%d",
                            ipInt and 0xff,
                            (ipInt shr 8) and 0xff,
                            (ipInt shr 16) and 0xff,
                            (ipInt shr 24) and 0xff
                        )
                    } else ""
                    o.put("wifiSsid", ssid)
                    o.put("wifiRssi", rssi)
                    o.put("wifiLevel", signal)
                    o.put("wifiSpeedMbps", info?.linkSpeed ?: 0)
                    o.put("wifiFreqMhz", info?.frequency ?: 0)
                    o.put("wifiIp", ip)
                } catch (_: Exception) {
                }
            } else {
                o.put("wifiSsid", "")
                o.put("wifiRssi", 0)
                o.put("wifiLevel", 0)
                o.put("wifiSpeedMbps", 0)
                o.put("wifiFreqMhz", 0)
                o.put("wifiIp", "")
            }

            try {
                val tm = getSystemService(TelephonyManager::class.java)
                val operator = tm?.networkOperatorName?.takeIf { it.isNotBlank() }
                    ?: tm?.simOperatorName?.takeIf { it.isNotBlank() } ?: ""
                o.put("carrier", operator)
                o.put("roaming", tm?.isNetworkRoaming == true)
                val netType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    try { tm?.dataNetworkType ?: TelephonyManager.NETWORK_TYPE_UNKNOWN }
                    catch (_: SecurityException) { TelephonyManager.NETWORK_TYPE_UNKNOWN }
                } else TelephonyManager.NETWORK_TYPE_UNKNOWN
                val gen = when (netType) {
                    TelephonyManager.NETWORK_TYPE_NR -> "5G"
                    TelephonyManager.NETWORK_TYPE_LTE -> "LTE"
                    TelephonyManager.NETWORK_TYPE_HSPAP,
                    TelephonyManager.NETWORK_TYPE_HSPA,
                    TelephonyManager.NETWORK_TYPE_HSDPA,
                    TelephonyManager.NETWORK_TYPE_HSUPA,
                    TelephonyManager.NETWORK_TYPE_UMTS -> "3G"
                    TelephonyManager.NETWORK_TYPE_EDGE,
                    TelephonyManager.NETWORK_TYPE_GPRS -> "2G"
                    else -> if (hasCell) "LTE" else ""
                }
                o.put("mobileType", gen)
            } catch (_: Exception) {
            }

            val btOn = try {
                getSystemService(BluetoothManager::class.java)?.adapter?.isEnabled == true
            } catch (_: Exception) {
                false
            }
            o.put("btEnabled", btOn)

            val airplane = try {
                Settings.Global.getInt(contentResolver, Settings.Global.AIRPLANE_MODE_ON, 0) != 0
            } catch (_: Exception) {
                false
            }
            o.put("airplane", airplane)
        } catch (_: Exception) {
        }
        return o
    }

    private fun streamPercent(stream: Int): Int {
        return try {
            val am = audioManager ?: return 70
            val cur = am.getStreamVolume(stream)
            val max = am.getStreamMaxVolume(stream).coerceAtLeast(1)
            (cur * 100f / max).roundToInt()
        } catch (_: Exception) {
            70
        }
    }

    private fun setStreamPercent(stream: Int, percent: Int) {
        try {
            val am = audioManager ?: return
            val max = am.getStreamMaxVolume(stream)
            val target = (percent.coerceIn(0, 100) / 100f * max).roundToInt().coerceIn(0, max)
            am.setStreamVolume(stream, target, 0)
        } catch (_: Exception) {
        }
    }

    private fun volumeJson(): JSONObject {
        val o = JSONObject()
        try {
            o.put("music", streamPercent(AudioManager.STREAM_MUSIC))
            o.put("ring", streamPercent(AudioManager.STREAM_RING))
            o.put("alarm", streamPercent(AudioManager.STREAM_ALARM))
            o.put("notif", streamPercent(AudioManager.STREAM_NOTIFICATION))
            o.put("boost", volumeBoostPercent)
            o.put("enhancerReady", loudnessEnhancer != null)
        } catch (_: Exception) {
        }
        return o
    }

    private fun pushBattery(bi: Intent) {
        val json = batteryJson(bi).toString()
        evaluate("window.HyperGlassSystem && window.HyperGlassSystem.onBattery($json)")
    }

    private fun pushNetwork() {
        val json = networkJson().toString()
        evaluate("window.HyperGlassSystem && window.HyperGlassSystem.onNetwork($json)")
    }

    private fun pushVolume() {
        val json = volumeJson().toString()
        evaluate("window.HyperGlassSystem && window.HyperGlassSystem.onVolume($json)")
    }

    inner class Bridge {

        @JavascriptInterface
        fun getDeviceInfo(): String {
            val o = JSONObject()
            try {
                val dm = resources.displayMetrics
                val d = currentDisplay()
                o.put("model", Build.MODEL ?: "")
                o.put("manufacturer", Build.MANUFACTURER ?: "")
                o.put("brand", Build.BRAND ?: "")
                o.put("device", Build.DEVICE ?: "")
                o.put("androidVersion", Build.VERSION.RELEASE ?: "")
                o.put("sdkInt", Build.VERSION.SDK_INT)
                o.put("screenW", dm.widthPixels)
                o.put("screenH", dm.heightPixels)
                o.put("density", dm.density.toDouble())
                o.put("refreshRate", d?.refreshRate?.roundToInt() ?: 60)
                val rates = d?.supportedModes
                    ?.map { it.refreshRate.roundToInt() }
                    ?.distinct()?.sortedDescending() ?: listOf(60)
                o.put("rates", JSONArray(rates))
                o.put("heapMaxMb", Runtime.getRuntime().maxMemory() / (1024L * 1024L))
                o.put("poweredBy", "SyntaxHyperSoft")
                o.put("hasFlash", torchCameraId != null)
                o.put("canWriteSettings", Settings.System.canWrite(this@MainActivity))

                val bi = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                if (bi != null) {
                    val b = batteryJson(bi)
                    val keys = b.keys()
                    while (keys.hasNext()) {
                        val k = keys.next()
                        o.put(k, b.get(k))
                    }
                }
            } catch (_: Exception) {
            }
            return o.toString()
        }

        @JavascriptInterface
        fun getSystemStatus(): String {
            val o = JSONObject()
            try {
                o.put("network", networkJson())
                o.put("volume", volumeJson())
                val bi = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                if (bi != null) o.put("battery", batteryJson(bi))
                o.put("brightness", getBrightness())
                o.put("canWriteSettings", Settings.System.canWrite(this@MainActivity))
                o.put("torchOn", torchOn)
                o.put("hasFlash", torchCameraId != null)
                o.put("autoRotate", autoRotate)
                o.put("barsHidden", barsHidden)
                o.put("refreshRate", getRefreshRate().toDouble())
            } catch (_: Exception) {
            }
            return o.toString()
        }

        @JavascriptInterface
        fun getNetworkInfo(): String = networkJson().toString()

        @JavascriptInterface
        fun getBatteryInfo(): String {
            val bi = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            return if (bi != null) batteryJson(bi).toString() else "{}"
        }

        @JavascriptInterface
        fun getVolumeInfo(): String = volumeJson().toString()

        @JavascriptInterface
        fun setVolume(streamName: String, percent: Int) {
            val stream = when (streamName) {
                "ring" -> AudioManager.STREAM_RING
                "alarm" -> AudioManager.STREAM_ALARM
                "notif" -> AudioManager.STREAM_NOTIFICATION
                else -> AudioManager.STREAM_MUSIC
            }
            setStreamPercent(stream, percent)
            pushVolume()
        }

        @JavascriptInterface
        fun setVolumeBoost(percent: Int) {
            volumeBoostPercent = percent.coerceIn(100, 500)
            try {
                val enhancer = loudnessEnhancer
                if (enhancer != null) {
                    if (volumeBoostPercent <= 100) {
                        enhancer.setTargetGain(0)
                        enhancer.enabled = false
                    } else {
                        val gainMb = ((volumeBoostPercent - 100) * 3.5f).roundToInt().coerceIn(0, 1400)
                        enhancer.setTargetGain(gainMb)
                        enhancer.enabled = true
                    }
                }
                if (volumeBoostPercent > 100) {
                    val cur = streamPercent(AudioManager.STREAM_MUSIC)
                    if (cur < 100) setStreamPercent(AudioManager.STREAM_MUSIC, 100)
                }
            } catch (_: Exception) {
            }
            pushVolume()
        }

        @JavascriptInterface
        fun getVolumeBoost(): Int = volumeBoostPercent

        @JavascriptInterface
        fun setTorch(on: Boolean): Boolean {
            val id = torchCameraId ?: return false
            return try {
                cameraManager?.setTorchMode(id, on)
                torchOn = on
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun setAutoRotate(on: Boolean) {
            autoRotate = on
            runOnUiThread {
                requestedOrientation = if (on) {
                    ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR
                } else {
                    ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
                }
            }
        }

        @JavascriptInterface
        fun setSystemBarsHidden(hidden: Boolean) {
            barsHidden = hidden
            runOnUiThread { applySystemBars() }
        }

        @JavascriptInterface
        fun setWifiEnabled(on: Boolean): Boolean {
            return if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                try {
                    @Suppress("DEPRECATION")
                    wifiManager?.isWifiEnabled = on
                    pushNetwork()
                    true
                } catch (_: Exception) {
                    false
                }
            } else {
                openSystemSetting("internet_panel")
                false
            }
        }

        @JavascriptInterface
        fun openSystemSetting(type: String): Boolean {
            return try {
                val intent = when (type) {
                    "internet_panel" -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY)
                    } else Intent(Settings.ACTION_WIFI_SETTINGS)
                    "wifi" -> Intent(Settings.ACTION_WIFI_SETTINGS)
                    "mobile" -> Intent(Settings.ACTION_DATA_ROAMING_SETTINGS)
                    "dns" -> Intent(Settings.ACTION_WIRELESS_SETTINGS)
                    "bluetooth" -> Intent(Settings.ACTION_BLUETOOTH_SETTINGS)
                    "sound" -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        Intent(Settings.Panel.ACTION_VOLUME)
                    } else Intent(Settings.ACTION_SOUND_SETTINGS)
                    "display" -> Intent(Settings.ACTION_DISPLAY_SETTINGS)
                    "battery" -> Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS)
                    "accessibility" -> Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
                    "airplane" -> Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS)
                    "hotspot" -> Intent(Settings.ACTION_WIRELESS_SETTINGS)
                    "write_settings" -> Intent(
                        Settings.ACTION_MANAGE_WRITE_SETTINGS,
                        Uri.parse("package:$packageName")
                    )
                    "app_info" -> Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:$packageName")
                    )
                    else -> Intent(Settings.ACTION_SETTINGS)
                }
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
                true
            } catch (_: Exception) {
                try {
                    startActivity(
                        Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    )
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }

        @JavascriptInterface
        fun vibrate(ms: Int) {
            try {
                val d = ms.coerceIn(5, 400).toLong()
                val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    getSystemService(VibratorManager::class.java)?.defaultVibrator
                } else {
                    @Suppress("DEPRECATION")
                    getSystemService(VIBRATOR_SERVICE) as? Vibrator
                } ?: return

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(
                        VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE)
                    )
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(d)
                }
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun setBrightness(percent: Int) {
            val p = percent.coerceIn(2, 100)
            runOnUiThread {
                try {
                    val lp = window.attributes
                    lp.screenBrightness = p / 100f
                    window.attributes = lp
                } catch (_: Exception) {
                }
            }
            try {
                if (Settings.System.canWrite(this@MainActivity)) {
                    val sysVal = (p / 100f * 255f).roundToInt().coerceIn(5, 255)
                    Settings.System.putInt(
                        contentResolver,
                        Settings.System.SCREEN_BRIGHTNESS_MODE,
                        Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL
                    )
                    Settings.System.putInt(
                        contentResolver,
                        Settings.System.SCREEN_BRIGHTNESS,
                        sysVal
                    )
                }
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun getBrightness(): Int {
            return try {
                val b = window.attributes.screenBrightness
                if (b >= 0f) {
                    (b * 100).roundToInt().coerceIn(2, 100)
                } else {
                    val sys = Settings.System.getInt(contentResolver, Settings.System.SCREEN_BRIGHTNESS, 180)
                    (sys / 255f * 100f).roundToInt().coerceIn(2, 100)
                }
            } catch (_: Exception) {
                70
            }
        }

        @JavascriptInterface
        fun canWriteSettings(): Boolean = try {
            Settings.System.canWrite(this@MainActivity)
        } catch (_: Exception) {
            false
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

        @JavascriptInterface
        fun setPreferredRefreshRate(hz: Float) {
            runOnUiThread {
                try {
                    val d = currentDisplay() ?: return@runOnUiThread
                    val modes = d.supportedModes
                    if (modes.isEmpty()) return@runOnUiThread
                    var best = modes[0]
                    for (m in modes) {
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

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_VOLUME_UP || keyCode == KeyEvent.KEYCODE_VOLUME_DOWN) {
            webView.postDelayed({ pushVolume() }, 120)
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) applySystemBars()
    }

    override fun onPause() {
        super.onPause()
        if (receiverRegistered) {
            try { unregisterReceiver(batteryReceiver) } catch (_: Exception) {}
            receiverRegistered = false
        }
        if (networkCallbackRegistered) {
            try { connectivityManager?.unregisterNetworkCallback(networkCallback) } catch (_: Exception) {}
            networkCallbackRegistered = false
        }
        try { webView.onPause() } catch (_: Exception) {}
    }

    override fun onResume() {
        super.onResume()
        try { webView.onResume() } catch (_: Exception) {}
        if (!receiverRegistered) {
            try {
                registerReceiver(batteryReceiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
                receiverRegistered = true
            } catch (_: Exception) {}
        }
        if (!networkCallbackRegistered) {
            try {
                connectivityManager?.registerDefaultNetworkCallback(networkCallback)
                networkCallbackRegistered = true
            } catch (_: Exception) {}
        }
        applySystemBars()
        if (pageReady) {
            pushNetwork()
            pushVolume()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        if (torchOn) {
            try { torchCameraId?.let { cameraManager?.setTorchMode(it, false) } } catch (_: Exception) {}
        }
        try { loudnessEnhancer?.release() } catch (_: Exception) {}
        try { webView.destroy() } catch (_: Exception) {}
    }
}
