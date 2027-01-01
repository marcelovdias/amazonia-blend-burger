package com.amazoniablendburger.app;

import org.junit.Test;
import static org.junit.Assert.assertArrayEquals;

public class FoldableBoundsTest {
    @Test public void centeredBookHingeKeepsLeftPaneClear() {
        assertArrayEquals(new int[]{0, 0, 520, 0}, FoldableBounds.padding(1000, 800, 490, 0, 510, 800, true, 10));
    }
    @Test public void offCenterHingeUsesLargerRightPane() {
        assertArrayEquals(new int[]{320, 0, 0, 0}, FoldableBounds.padding(1000, 800, 300, 0, 310, 800, true, 10));
    }
    @Test public void tabletopKeepsTopPaneClear() {
        assertArrayEquals(new int[]{0, 0, 0, 410}, FoldableBounds.padding(1000, 800, 0, 400, 1000, 400, false, 10));
    }
    @Test public void horizontalHingeCanUseLargerBottomPane() {
        assertArrayEquals(new int[]{0, 220, 0, 0}, FoldableBounds.padding(1000, 800, 0, 200, 1000, 210, false, 10));
    }
    @Test public void hingeOutsideWindowDoesNotRestrictSplitScreen() {
        assertArrayEquals(new int[]{0, 0, 0, 0}, FoldableBounds.padding(400, 800, 600, 0, 620, 800, true, 10));
    }
    @Test public void rotatedStaleHingeOutsideHeightDoesNotRestrictWindow() {
        assertArrayEquals(new int[]{0, 0, 0, 0}, FoldableBounds.padding(800, 400, 0, 600, 800, 620, false, 10));
    }
    @Test public void zeroWidthFoldStillSeparatesPanes() {
        assertArrayEquals(new int[]{0, 0, 510, 0}, FoldableBounds.padding(1000, 800, 500, 0, 500, 800, true, 10));
    }
}
