// After `tauri android init` (in CI): Merkora's window shows the app from http://localhost:47318, like on the PC,
// so the Dropbox sign-in returns to the same address. Android only allows plain http where it is listed –
// here: localhost only. Run from app/: node scripts/android-patch.cjs [optional-app-dir]
const fs = require('fs');
const path = require('path');
const appDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', 'src-tauri', 'gen', 'android', 'app');
const main = path.join(appDir, 'src', 'main');
const manifestFile = path.join(main, 'AndroidManifest.xml');
if (!fs.existsSync(manifestFile)) throw new Error('AndroidManifest.xml not found – run `tauri android init` first');

const xmlDir = path.join(main, 'res', 'xml');
fs.mkdirSync(xmlDir, { recursive: true });
fs.writeFileSync(
  path.join(xmlDir, 'network_security_config.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="true">localhost</domain>
    <domain includeSubdomains="false">127.0.0.1</domain>
  </domain-config>
</network-security-config>
`,
);

let m = fs.readFileSync(manifestFile, 'utf8');
if (!m.includes('android:networkSecurityConfig')) {
  m = m.replace(/<application\b/, '<application android:networkSecurityConfig="@xml/network_security_config"');
}
if (!m.includes('android.permission.INTERNET')) {
  m = m.replace(/<application\b/, '<uses-permission android:name="android.permission.INTERNET" />\n    <application');
}
if (!m.includes('android.permission.POST_NOTIFICATIONS')) {
  m = m.replace(/<application\b/, '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application');
}
// In-app updates: Merkora hands a downloaded APK to Android's PackageInstaller (the person confirms the prompt).
if (!m.includes('android.permission.REQUEST_INSTALL_PACKAGES')) {
  m = m.replace(/<application\b/, '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application');
}
// Use a dedicated subclass (.MerkoraUpdateProvider) instead of bare androidx.core.content.FileProvider
// so there is never a manifest/component collision with Tauri's own FileProvider declaration.
if (!m.includes('merkora.updates')) {
  m = m.replace(
    /<\/application>/,
    `    <provider
            android:name=".MerkoraUpdateProvider"
            android:authorities="\${applicationId}.merkora.updates"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/update_paths" />
        </provider>
    </application>`,
  );
} else {
  m = m.replace(
    /(<provider[^>]*android:name=")androidx\.core\.content\.FileProvider("[^>]*merkora\.updates[\s\S]*?<\/provider>)/,
    '$1.MerkoraUpdateProvider$2',
  );
}
if (!m.includes('UpdateResultReceiver')) {
  m = m.replace(
    /<\/application>/,
    `    <receiver
            android:name=".UpdateResultReceiver"
            android:exported="false" />
    </application>`,
  );
}
fs.writeFileSync(
  path.join(xmlDir, 'update_paths.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<paths>
  <cache-path name="updates" path="updates/" />
</paths>
`,
);
fs.writeFileSync(manifestFile, m);
console.log('Android project patched: localhost http, permissions, MerkoraUpdateProvider & UpdateResultReceiver');

// Keep bridge & update components intact under R8 / ProGuard shrinking
const proguardFile = path.join(appDir, 'proguard-rules.pro');
const keepMarker = '# Merkora in-app updater keep rules';
const keepRules = `
${keepMarker}
-keepattributes *Annotation*
-keep class **MainActivity$UpdateBridge { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class **.MerkoraUpdateProvider { *; }
-keep class **.UpdateResultReceiver { *; }
`;
if (fs.existsSync(proguardFile)) {
  const cur = fs.readFileSync(proguardFile, 'utf8');
  if (!cur.includes(keepMarker)) {
    fs.writeFileSync(proguardFile, cur.trimEnd() + '\n' + keepRules);
  }
} else {
  fs.writeFileSync(proguardFile, keepRules.trimStart());
}

// Android 15 draws apps behind the status and navigation bar ("edge to edge"): keep Merkora's content
// clear of them (clock, Wi-Fi, notifications on top; gesture bar at the bottom; also the keyboard).
function findFile(dir, name) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const f = findFile(p, name);
      if (f) return f;
    } else if (e.name === name) return p;
  }
  return null;
}
const activity = findFile(path.join(main, 'java'), 'MainActivity.kt');
if (!activity) throw new Error('MainActivity.kt not found');
const pkg = (fs.readFileSync(activity, 'utf8').match(/^package\s+([\w.]+)/m) || [])[1];
if (!pkg) throw new Error('Package declaration not found in MainActivity.kt');
const javaPkgDir = path.dirname(activity);

fs.writeFileSync(
  path.join(javaPkgDir, 'MerkoraUpdateProvider.kt'),
  `package ${pkg}

import androidx.core.content.FileProvider

/** Dedicated FileProvider subclass so the update provider never collides with Tauri's built-in FileProvider. */
class MerkoraUpdateProvider : FileProvider()
`,
);

fs.writeFileSync(
  path.join(javaPkgDir, 'UpdateResultReceiver.kt'),
  `package ${pkg}

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build

/** Receives explicit PackageInstaller session results and drives confirmation prompts from the foreground Activity. */
class UpdateResultReceiver : BroadcastReceiver() {
  companion object {
    const val ACTION_INSTALL_RESULT = "${pkg}.INSTALL_RESULT"
  }

  override fun onReceive(context: Context, intent: Intent) {
    val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
    val message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: ""
    when (status) {
      PackageInstaller.STATUS_PENDING_USER_ACTION -> {
        val confirmIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
        } else {
          @Suppress("DEPRECATION")
          intent.getParcelableExtra(Intent.EXTRA_INTENT)
        }
        if (confirmIntent != null) {
          val launched = MainActivity.launchConfirmIntent(confirmIntent)
          if (!launched) {
            try {
              context.startActivity(Intent(confirmIntent).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            } catch (e: Exception) {
              MainActivity.dispatchInstallResult("error: " + (e.message ?: e.toString()))
              return
            }
          }
          MainActivity.dispatchInstallResult("prompt")
        } else {
          MainActivity.dispatchInstallResult("error: Bestätigungsdialog konnte nicht geöffnet werden.")
        }
      }
      PackageInstaller.STATUS_SUCCESS -> {
        MainActivity.dispatchInstallResult("ok")
      }
      PackageInstaller.STATUS_FAILURE_ABORTED -> {
        MainActivity.dispatchInstallResult("cancelled")
      }
      PackageInstaller.STATUS_FAILURE_CONFLICT -> {
        val detail = if (message.isNotBlank()) " ($message)" else ""
        MainActivity.dispatchInstallResult("error: Signaturkonflikt – bitte bisherige App sichern und einmal neu installieren.$detail")
      }
      PackageInstaller.STATUS_FAILURE_STORAGE -> {
        val detail = if (message.isNotBlank()) " ($message)" else ""
        MainActivity.dispatchInstallResult("error: Zu wenig Speicherplatz auf dem Gerät.$detail")
      }
      PackageInstaller.STATUS_FAILURE_INVALID -> {
        val detail = if (message.isNotBlank()) " ($message)" else ""
        MainActivity.dispatchInstallResult("error: Update-Paket ist beschädigt oder ungültig.$detail")
      }
      PackageInstaller.STATUS_FAILURE_INCOMPATIBLE -> {
        val detail = if (message.isNotBlank()) " ($message)" else ""
        MainActivity.dispatchInstallResult("error: Dieses Update ist nicht mit diesem Gerät kompatibel.$detail")
      }
      PackageInstaller.STATUS_FAILURE_BLOCKED -> {
        val detail = if (message.isNotBlank()) " ($message)" else ""
        MainActivity.dispatchInstallResult("error: Installation wurde vom System blockiert.$detail")
      }
      else -> {
        val detail = if (message.isNotBlank()) message else "Status $status"
        MainActivity.dispatchInstallResult("error: $detail")
      }
    }
  }
}
`,
);

fs.writeFileSync(
  activity,
  `package ${pkg}

import android.app.PendingIntent
import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import java.io.File
import java.lang.ref.WeakReference
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : TauriActivity() {
  companion object {
    @Volatile
    private var current: WeakReference<MainActivity>? = null

    fun dispatchInstallResult(result: String) {
      current?.get()?.handleInstallResult(result)
    }

    fun launchConfirmIntent(intent: Intent): Boolean {
      val act = current?.get() ?: return false
      if (act.isFinishing || act.isDestroyed) return false
      return try {
        act.startActivity(intent)
        true
      } catch (_: Exception) {
        false
      }
    }
  }

  private var web: WebView? = null
  // an update waiting for "Aus dieser Quelle zulassen": started again as soon as Merkora is back in front
  private var waitingForPermission = false
  private val installing = AtomicBoolean(false)

  private fun updateFile() = File(File(cacheDir, "updates").apply { mkdirs() }, "merkora-update.apk")
  private fun mayInstall() = Build.VERSION.SDK_INT < Build.VERSION_CODES.O || packageManager.canRequestPackageInstalls()

  private fun handleInstallResult(result: String) {
    if (result != "preparing") installing.set(false)
    report(result)
  }

  // tells the page how starting the installer went (window.__merkoraInstallResult("preparing" | "prompt" | "ok" | "cancelled" | "error: …"))
  private fun report(result: String) {
    val w = web ?: return
    w.post { w.evaluateJavascript("window.__merkoraInstallResult && window.__merkoraInstallResult(" + JSONObject.quote(result) + ")", null) }
  }

  private fun launchLegacyInstaller() {
    runOnUiThread {
      try {
        val file = updateFile()
        val uri = FileProvider.getUriForFile(this, packageName + ".merkora.updates", file)
        val intent = Intent(Intent.ACTION_VIEW)
          .setDataAndType(uri, "application/vnd.android.package-archive")
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
          .apply { clipData = ClipData.newRawUri("update", uri) }
        startActivity(intent)
        handleInstallResult("prompt")
      } catch (e: Exception) {
        handleInstallResult("error: " + (e.message ?: e.toString()))
      }
    }
  }

  // Stages the APK into Android's PackageInstaller.Session on a worker thread and falls back to ACTION_VIEW if needed.
  private fun launchInstaller() {
    if (!installing.compareAndSet(false, true)) return
    report("preparing")
    Thread {
      var session: PackageInstaller.Session? = null
      try {
        val apk = updateFile()
        if (!apk.isFile) {
          handleInstallResult("error: Update-Datei fehlt – bitte neu herunterladen.")
          return@Thread
        }
        val pkgInstaller = packageManager.packageInstaller
        for (info in pkgInstaller.mySessions) {
          try { pkgInstaller.abandonSession(info.sessionId) } catch (_: Exception) {}
        }
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
          setAppPackageName(packageName)
          setSize(apk.length())
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
          }
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            setRequestUpdateOwnership(true)
          }
        }
        val sessionId = pkgInstaller.createSession(params)
        session = pkgInstaller.openSession(sessionId)
        session.openWrite("base.apk", 0, apk.length()).use { out ->
          apk.inputStream().use { input ->
            val buf = ByteArray(262144)
            while (true) {
              val read = input.read(buf)
              if (read <= 0) break
              out.write(buf, 0, read)
            }
          }
          out.flush()
          session.fsync(out)
        }
        val resultIntent = Intent(this, UpdateResultReceiver::class.java)
          .setAction(UpdateResultReceiver.ACTION_INSTALL_RESULT)
          .setPackage(packageName)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
        val pi = PendingIntent.getBroadcast(this, sessionId, resultIntent, flags)
        session.commit(pi.intentSender)
        session.close()
        session = null
      } catch (_: Exception) {
        try { session?.abandon() } catch (_: Exception) {}
        launchLegacyInstaller()
      }
    }.start()
  }

  private fun installOrAsk(): String {
    if (!updateFile().isFile) return "error: Update-Datei fehlt – bitte neu herunterladen."
    if (!mayInstall()) {
      waitingForPermission = true
      runOnUiThread {
        try {
          startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (e: Exception) {
          report("error: " + (e.message ?: e.toString()))
        }
      }
      return "permission"
    }
    launchInstaller()
    return "started"
  }

  // In-app update: the page downloads the new APK (Rust core) and calls MerkoraAndroid.installApk(path).
  // Only files in Merkora's own folders are accepted; Android's installer asks the person to confirm.
  inner class UpdateBridge {
    @JavascriptInterface
    fun installApk(path: String): String {
      return try {
        val src = File(path).canonicalFile
        val own = listOf(cacheDir, filesDir, dataDir).map { it.canonicalPath }
        if (!src.isFile || own.none { src.path.startsWith(it) } || !src.name.endsWith(".apk")) return "error: not allowed"
        val dest = updateFile()
        if (src.path != dest.canonicalPath) src.copyTo(dest, overwrite = true)
        installOrAsk()
      } catch (e: Exception) {
        "error: " + (e.message ?: e.toString())
      }
    }

    /** Installs the APK downloaded before (no second download, e.g. after allowing the source). */
    @JavascriptInterface
    fun installDownloaded(): String = try { installOrAsk() } catch (e: Exception) { "error: " + (e.message ?: e.toString()) }

    @JavascriptInterface
    fun hasDownloaded(): Boolean = updateFile().isFile

    @JavascriptInterface
    fun canInstall(): Boolean = mayInstall()

    @JavascriptInterface
    fun clearDownloaded() {
      try {
        val f = updateFile()
        if (f.exists()) f.delete()
      } catch (_: Exception) {}
    }
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    web = webView
    webView.addJavascriptInterface(UpdateBridge(), "MerkoraAndroid")
  }

  override fun onResume() {
    super.onResume()
    current = WeakReference(this)
    if (waitingForPermission && mayInstall()) {
      waitingForPermission = false
      launchInstaller()
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    current = WeakReference(this)
    val root = findViewById<View>(android.R.id.content)
    // the app's background behind the status bar (Merkora's dark teal)
    window.decorView.setBackgroundColor(0xFF0B1514.toInt())
    ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
      v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      WindowInsetsCompat.CONSUMED
    }
  }

  override fun onDestroy() {
    if (current?.get() === this) current = null
    super.onDestroy()
  }
}
`,
);
console.log('MainActivity: content kept clear of the system bars');
