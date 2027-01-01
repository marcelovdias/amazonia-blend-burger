package com.amazoniablendburger.app;

import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    private FoldableController foldableController;
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ReportPrinterPlugin.class);
        registerPlugin(HapticsPlugin.class);
        super.onCreate(savedInstanceState);
        if (getBridge() != null) {
            foldableController = new FoldableController(this, getBridge().getWebView());
        }
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript(
                        "window.__handleAndroidBack ? window.__handleAndroidBack() : false",
                        value -> {
                            if (!"true".equals(value)) {
                                moveTaskToBack(true);
                            }
                        }
                    );
                } else {
                    finish();
                }
            }
        });
    }

    @Override
    public void onStart() {
        super.onStart();
        if (foldableController != null) foldableController.start();
    }

    @Override
    public void onStop() {
        if (foldableController != null) foldableController.stop();
        super.onStop();
    }
}

