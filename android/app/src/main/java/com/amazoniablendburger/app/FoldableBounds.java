package com.amazoniablendburger.app;

/** Chooses an unobstructed pane; coordinates are relative to the content view. */
final class FoldableBounds {
    static int[] padding(int width, int height, int left, int top, int right, int bottom, boolean vertical, int gap) {
        int[] none = {0, 0, 0, 0};
        if (width <= 0 || height <= 0) return none;
        if (vertical) {
            if (right <= 0 || left >= width || bottom <= 0 || top >= height) return none;
            int before = Math.max(0, Math.min(width, left - gap));
            int after = Math.max(0, width - Math.max(0, right + gap));
            if (before == 0 && after == 0) return none;
            return before >= after ? new int[]{0, 0, width - before, 0} : new int[]{width - after, 0, 0, 0};
        }
        if (bottom <= 0 || top >= height || right <= 0 || left >= width) return none;
        int before = Math.max(0, Math.min(height, top - gap));
        int after = Math.max(0, height - Math.max(0, bottom + gap));
        if (before == 0 && after == 0) return none;
        return before >= after ? new int[]{0, 0, 0, height - before} : new int[]{0, height - after, 0, 0};
    }
}
