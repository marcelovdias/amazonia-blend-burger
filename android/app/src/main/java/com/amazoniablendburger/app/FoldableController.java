package com.amazoniablendburger.app;

import android.app.Activity;
import android.graphics.Rect;
import android.view.View;
import androidx.core.content.ContextCompat;
import androidx.core.util.Consumer;
import androidx.window.java.layout.WindowInfoTrackerCallbackAdapter;
import androidx.window.layout.DisplayFeature;
import androidx.window.layout.FoldingFeature;
import androidx.window.layout.WindowInfoTracker;
import androidx.window.layout.WindowLayoutInfo;

/** Keep all web controls inside an unobstructed pane on separating hinges. */
final class FoldableController {
    private final Activity activity;
    private final View container;
    private final WindowInfoTrackerCallbackAdapter tracker;
    private final Consumer<WindowLayoutInfo> callback;
    private final View.OnLayoutChangeListener layoutListener;
    private WindowLayoutInfo latest;
    private boolean started;

    FoldableController(Activity activity, View webView) {
        this.activity = activity;
        this.container = (View) webView.getParent();
        this.tracker = new WindowInfoTrackerCallbackAdapter(WindowInfoTracker.getOrCreate(activity));
        this.callback = info -> { latest = info; update(); };
        this.layoutListener = (v, l, t, r, b, ol, ot, or, ob) -> update();
    }

    void start() {
        if (started) return;
        started = true;
        container.addOnLayoutChangeListener(layoutListener);
        tracker.addWindowLayoutInfoListener(activity, ContextCompat.getMainExecutor(activity), callback);
    }

    void stop() {
        if (!started) return;
        started = false;
        tracker.removeWindowLayoutInfoListener(callback);
        container.removeOnLayoutChangeListener(layoutListener);
    }

    private void update() {
        int[] padding = {0, 0, 0, 0};
        if (latest != null) {
            for (DisplayFeature feature : latest.getDisplayFeatures()) {
                if (!(feature instanceof FoldingFeature)) continue;
                FoldingFeature fold = (FoldingFeature) feature;
                if (!fold.isSeparating() && fold.getOcclusionType() != FoldingFeature.OcclusionType.FULL) continue;
                int[] origin = new int[2];
                container.getLocationInWindow(origin);
                Rect bounds = fold.getBounds();
                int gap = Math.round(8 * activity.getResources().getDisplayMetrics().density);
                padding = FoldableBounds.padding(container.getWidth(), container.getHeight(),
                    bounds.left - origin[0], bounds.top - origin[1], bounds.right - origin[0], bounds.bottom - origin[1],
                    fold.getOrientation() == FoldingFeature.Orientation.VERTICAL, gap);
                break;
            }
        }
        if (container.getPaddingLeft() != padding[0] || container.getPaddingTop() != padding[1]
                || container.getPaddingRight() != padding[2] || container.getPaddingBottom() != padding[3]) {
            container.setPadding(padding[0], padding[1], padding[2], padding[3]);
        }
    }
}
