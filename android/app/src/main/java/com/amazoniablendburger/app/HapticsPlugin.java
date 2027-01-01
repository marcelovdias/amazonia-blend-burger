package com.amazoniablendburger.app;

import android.view.HapticFeedbackConstants;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AppHaptics")
public class HapticsPlugin extends Plugin {
    @PluginMethod
    public void impact(PluginCall call) {
        String style = call.getString("style", "light");
        getActivity().runOnUiThread(() -> {
            View view = getBridge() != null ? getBridge().getWebView() : null;
            if (view != null) {
                int flag = "medium".equals(style)
                    ? HapticFeedbackConstants.LONG_PRESS
                    : HapticFeedbackConstants.KEYBOARD_TAP;
                view.performHapticFeedback(flag);
            }
            call.resolve();
        });
    }
}
