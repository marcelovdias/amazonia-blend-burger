package com.amazoniablendburger.app;

import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.FileInputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

/** Runs only against the isolated test emulator; never clears user data. */
@RunWith(AndroidJUnit4.class)
public class AdaptiveWorkspaceTest {
    private String js(ActivityScenario<MainActivity> scenario, String script) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        scenario.onActivity(activity -> activity.getBridge().getWebView().evaluateJavascript(script, value -> {
            result.set(value);
            done.countDown();
        }));
        assertTrue("JavaScript evaluation timed out", done.await(15, TimeUnit.SECONDS));
        return result.get();
    }

    private void ready(ActivityScenario<MainActivity> scenario, String selector) throws Exception {
        for (int attempt = 0; attempt < 150; attempt++) {
            if ("true".equals(js(scenario, "!!document.querySelector('" + selector + "')"))) return;
            SystemClock.sleep(100);
        }
        fail("Workspace did not render: " + selector);
    }

    private void shell(String command) throws Exception {
        try (ParcelFileDescriptor descriptor = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command);
             FileInputStream stream = new FileInputStream(descriptor.getFileDescriptor())) {
            while (stream.read() != -1) { /* Wait for command completion. */ }
        }
    }

    private void checkLayout(ActivityScenario<MainActivity> scenario) throws Exception {
        assertEquals("No horizontal overflow", "true", js(scenario,
            "document.documentElement.scrollWidth <= window.innerWidth + 1"));
        assertEquals("Navigation remains visible", "true", js(scenario,
            "(() => {const r = document.querySelector('.wb-nav').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;})()"));
    }

    @Test public void draftSurvivesWindowChangesAndActivityRecreation() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario, ".wb-nav");
            js(scenario, "location.hash = 'producao'");
            ready(scenario, "#butcher-notes");
            js(scenario, "(() => {const e = document.getElementById('butcher-notes'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, 'Teste adaptativo: moer separado'); e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); return true;})()");
            SystemClock.sleep(250);
            checkLayout(scenario);
            shell("wm size 1080x2200");
            SystemClock.sleep(800);
            checkLayout(scenario);
            shell("wm size 2200x1080");
            SystemClock.sleep(800);
            checkLayout(scenario);
            assertTrue(js(scenario, "document.getElementById('butcher-notes').value").contains("Teste adaptativo"));
            scenario.recreate();
            ready(scenario, "#butcher-notes");
            assertTrue("Production instructions restored after recreation", js(scenario, "document.getElementById('butcher-notes').value").contains("Teste adaptativo"));
            checkLayout(scenario);
        } finally { shell("wm size reset"); }
    }

    @Test public void privacyIsBundledAndReachableOffline() throws Exception {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            ready(scenario, ".wb-nav");
            js(scenario, "location.hash = 'mais'");
            ready(scenario, "a[href=\"./privacy.html\"]");
            js(scenario, "document.querySelector('a[href=\"./privacy.html\"]').click()");
            ready(scenario, "main address");
            assertTrue(js(scenario, "document.body.textContent").contains("marcelovdias@gmail.com"));
            assertTrue(js(scenario, "document.body.textContent").contains("Marcelo de Vasconcellos Dias"));
            assertEquals("true", js(scenario, "document.documentElement.scrollWidth <= innerWidth + 1"));
        }
    }
}
