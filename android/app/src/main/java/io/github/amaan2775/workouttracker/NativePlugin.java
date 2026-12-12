package io.github.amaan2775.workouttracker;

import android.content.Context;
import android.content.SharedPreferences;
import android.view.WindowManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Small bridge for things the web layer cannot do: keep the screen on and feed the home-screen widget. */
@CapacitorPlugin(name = "Native")
public class NativePlugin extends Plugin {

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    @PluginMethod
    public void setWidgetData(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences.Editor ed = ctx.getSharedPreferences(NextWorkoutWidget.PREFS, Context.MODE_PRIVATE).edit();
        ed.putString("title", call.getString("title", "Start a workout"));
        ed.putString("subtitle", call.getString("subtitle", "Tap to open"));
        ed.putInt("week", call.getInt("week", 0));
        ed.putInt("target", call.getInt("target", 3));
        ed.putInt("streak", call.getInt("streak", 0));
        ed.putBoolean("active", Boolean.TRUE.equals(call.getBoolean("active", false)));
        ed.apply();
        NextWorkoutWidget.refresh(ctx);
        call.resolve(new JSObject());
    }
}
