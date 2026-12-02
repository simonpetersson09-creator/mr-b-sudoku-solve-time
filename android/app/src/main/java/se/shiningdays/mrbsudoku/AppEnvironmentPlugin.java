package se.shiningdays.mrbsudoku;

import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Marks installs that did not come from Google Play as test installs so admin metrics skip them. */
@CapacitorPlugin(name = "AppEnvironment")
public class AppEnvironmentPlugin extends Plugin {
    private static final String PLAY_STORE = "com.android.vending";

    @PluginMethod
    public void isTestFlight(PluginCall call) {
        JSObject result = new JSObject();
        result.put("testFlight", !PLAY_STORE.equals(installer()));
        call.resolve(result);
    }

    private String installer() {
        try {
            PackageManager pm = getContext().getPackageManager();
            String name = getContext().getPackageName();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) return pm.getInstallSourceInfo(name).getInstallingPackageName();
            return pm.getInstallerPackageName(name);
        } catch (Exception e) {
            return PLAY_STORE; // Unknown source is treated as a real player install.
        }
    }
}
