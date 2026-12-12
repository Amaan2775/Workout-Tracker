package io.github.amaan2775.workouttracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Home-screen widget: next workout and weekly progress. The web app pushes the numbers via NativePlugin. */
public class NextWorkoutWidget extends AppWidgetProvider {

    static final String PREFS = "widget";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) update(context, manager, id);
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, NextWorkoutWidget.class));
        for (int id : ids) update(context, manager, id);
    }

    private static void update(Context context, AppWidgetManager manager, int id) {
        SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int week = sp.getInt("week", 0);
        int target = Math.max(1, sp.getInt("target", 3));
        int streak = sp.getInt("streak", 0);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_next);
        views.setTextViewText(R.id.widget_label, sp.getBoolean("active", false) ? "In progress" : "Up next");
        views.setTextViewText(R.id.widget_title, sp.getString("title", "Start a workout"));
        views.setTextViewText(R.id.widget_subtitle, sp.getString("subtitle", "Tap to open"));
        views.setProgressBar(R.id.widget_progress, target, Math.min(week, target), false);
        String weekText = "This week " + week + " of " + target;
        if (streak > 0) weekText += "  |  " + streak + " day streak";
        views.setTextViewText(R.id.widget_week, weekText);

        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        views.setOnClickPendingIntent(R.id.widget_root, pi);

        manager.updateAppWidget(id, views);
    }
}
