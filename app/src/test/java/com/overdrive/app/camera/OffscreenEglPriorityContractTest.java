package com.overdrive.app.camera;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.junit.Test;

/**
 * Offscreen GL contexts ask for EGL_IMG_context_priority LOW so their GPU work queues behind
 * the UI; the main camera context (blind-spot and live view) keeps the default priority.
 */
public class OffscreenEglPriorityContractTest {

    private static final String SRC = "app/src/main/java/com/overdrive/app/";

    @Test
    public void extensionMustBeListedAsAWholeToken() {
        assertTrue(EGLCore.listsExtension(
                "EGL_KHR_image EGL_IMG_context_priority EGL_ANDROID_recordable", "EGL_IMG_context_priority"));
        assertTrue(EGLCore.listsExtension(" EGL_IMG_context_priority\t", "EGL_IMG_context_priority"));
        assertFalse(EGLCore.listsExtension("EGL_IMG_context_priority_ext", "EGL_IMG_context_priority"));
        assertFalse(EGLCore.listsExtension("EGL_KHR_image", "EGL_IMG_context_priority"));
        assertFalse(EGLCore.listsExtension(null, "EGL_IMG_context_priority"));
    }

    @Test
    public void lowIsAskedOnlyWhenListedAndARefusalRetriesAtDefault() throws IOException {
        String egl = read(SRC + "camera/EGLCore.java");
        int start = egl.indexOf("public static EGLContext createContext(");
        String create = egl.substring(start, egl.indexOf("static boolean listsExtension(", start));
        assertTrue(create.contains("boolean low = lowPriority && listsExtension( "
                + "EGL14.eglQueryString(display, EGL14.EGL_EXTENSIONS), \"EGL_IMG_context_priority\");"));
        int lowAttempt = create.indexOf("EGL_CONTEXT_PRIORITY_LEVEL_IMG, EGL_CONTEXT_PRIORITY_LOW_IMG,");
        int plainAttempt = create.indexOf("if (context == EGL14.EGL_NO_CONTEXT) { "
                + "context = EGL14.eglCreateContext(display, config, share, new int[] { "
                + "EGL14.EGL_CONTEXT_CLIENT_VERSION, gles, EGL14.EGL_NONE }, 0); }");
        assertTrue(lowAttempt > 0);
        assertTrue("the plain attempt must follow a refused LOW attempt", plainAttempt > lowAttempt);
        assertTrue(create.contains("eglQueryContext(display, context, EGL_CONTEXT_PRIORITY_LEVEL_IMG, level, 0)"));
        assertTrue(egl.contains("EGL_CONTEXT_PRIORITY_LEVEL_IMG = 0x3100;"));
        assertTrue(egl.contains("EGL_CONTEXT_PRIORITY_LOW_IMG = 0x3103;"));
        // Both context creations in EGLCore go through it, so the GLES2 fallback keeps the priority.
        assertTrue(egl.contains("eglContext = createContext(eglDisplay, eglConfig, shareWith, actualGles, lowPriority);"));
        assertTrue(egl.contains("eglContext = createContext(eglDisplay, gles2Config, shareWith, 2, lowPriority);"));
        assertTrue(egl.contains("public EGLCore() { this(3, true, null, false); }"));
        assertTrue(egl.contains("return createShared(parent, recordable, false);"));
    }

    @Test
    public void offscreenContextsAskForLowAndTheMainContextDoesNot() throws IOException {
        // The decoupled encoder lane feeds the recording: default priority.
        assertTrue(read(SRC + "camera/EncoderLane.java")
                .contains("laneCore = EGLCore.createShared(parentCore, true);"));
        String oem = read(SRC + "camera/OemDashcamPipeline.java");
        assertTrue(oem.contains("eglCore = EGLCore.createShared(parent, true, true);"));
        assertFalse("both independent fallbacks are offscreen too", oem.contains("eglCore = new EGLCore();"));
        assertTrue(read(SRC + "surveillance/DashcamViewExporter.java")
                .contains("egl = EGLCore.createLowPriority();"));
        // Draws the blind-spot and live views: default priority.
        String pano = read(SRC + "camera/PanoramicCameraGpu.java");
        assertTrue(pano.contains("eglCore = new EGLCore();"));
        assertFalse(pano.contains("createLowPriority"));
    }

    @Test
    public void contextsWaitedOnUnderTheCameraTextureLockKeepDefaultPriority() throws IOException {
        // Their GPU fence is waited on while cameraTextureLock is held, and the render thread
        // takes that lock every frame: at LOW the render thread would wait behind the UI.
        String ai = read(SRC + "camera/AiLaneGl.java");
        assertTrue(ai.contains("aiCore = EGLCore.createShared(parentCore);"));
        assertFalse(ai.contains("createShared(parentCore, false, true)"));
        String downscaler = read(SRC + "surveillance/GpuDownscaler.java");
        assertTrue(downscaler.contains(
                "eglContext = EGL14.eglCreateContext(eglDisplay, configs[0], sharedContext, contextAttribs, 0);"));
        assertFalse(downscaler.contains("EGLCore.createContext("));
    }

    @Test
    public void encoderLogsItsEncodedFrameRate() throws IOException {
        String recorder = read(SRC + "surveillance/HardwareEventRecorderGpu.java");
        assertTrue(recorder.contains("codedFrameCount++; logEncodedFps(lastEncodedFrameElapsedMs);"));
        assertTrue(recorder.contains("\"Encoded %.1f fps over %d s (%dx%d, %s)\""));
    }

    /** Repository file with every whitespace run collapsed to one space. */
    private static String read(String relative) throws IOException {
        Path current = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        while (current != null) {
            for (Path candidate : new Path[] {
                    current.resolve(relative), current.resolve(relative.replaceFirst("^app/", ""))}) {
                if (Files.isRegularFile(candidate)) {
                    return new String(Files.readAllBytes(candidate), StandardCharsets.UTF_8)
                            .replaceAll("\\s+", " ");
                }
            }
            current = current.getParent();
        }
        throw new AssertionError("Could not locate repository file: " + relative);
    }
}
