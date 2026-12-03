"use client";

// ==========================================================================
// TryOn - live lipstick try-on with the device camera.
// --------------------------------------------------------------------------
// HOW IT WORKS (for teammates):
//   1. <video> shows the camera feed (after the visitor allows access).
//   2. MediaPipe's Face Landmarker (a Google model that runs IN the browser
//      - Apache 2.0 licensed, free) finds 478 points on the face each frame.
//   3. A <canvas> on top draws the lips: the outer-lip ring of points is
//      filled with the chosen shade at ~55% opacity in "multiply" mode,
//      so the natural lip texture still shows through - like real try-on
//      apps do it.
//   4. Nothing is uploaded anywhere; the frames never leave the device.
//
// The MediaPipe model (~3.7 MB) loads from Google's CDN the first time a
// visitor opens this page. If loading fails, the page degrades to a simple
// shade swatch list (still useful, still links to WhatsApp).
// ==========================================================================

import { useEffect, useRef, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import { tryonShades } from "@/data/tryonShades";
import { shopInfo, whatsappLink } from "@/data/shopInfo";

// MediaPipe loads as an ES module from its CDN. The version MUST match a
// version that actually exists on jsDelivr - check with:
//   https://www.jsdelivr.com/package/npm/@mediapipe/tasks-vision
// (0.10.20 is a published, stable version; the WASM engine and the JS
// bundle must come from the same version.)
const MEDIAPIPE_VERSION = "0.10.20";
const MEDIAPIPE_MODULE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`;
const MEDIAPIPE_WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task";

// The 478 face points include two "rings" around the mouth. These indices
// are the standard MediaPipe/FaceMesh lip outlines:
const OUTER_LIP = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291,
  409, 270, 269, 267, 0, 37, 39, 40, 185,
];
const INNER_LIP = [
  78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308,
  415, 310, 311, 312, 13, 82, 81, 80, 191,
];

export default function TryOn() {
  const { t, language } = useLanguage();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  // The shade currently applied - kept in a ref so the animation loop can
  // read it without being restarted, plus state so the UI highlights it.
  const shadeRef = useRef(null);
  const [shade, setShade] = useState(null);

  // Page states: idle → loading-model → waiting-camera → live → error-*
  const [phase, setPhase] = useState("idle");
  const [errorMsg, setErrorMsg] = useState(null);
  const [faceFound, setFaceFound] = useState(false);

  // Draw one frame: mirror-video + tinted lips.
  function drawFrame(landmarks) {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Keep the canvas matched to the video's actual resolution
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (w === 0 || h === 0) return; // video not ready yet
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    ctx.save();

    // Front cameras are mirrored - flip so it feels like a mirror
    const mirrored = video.dataset.facing === "user";
    if (mirrored) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    // --- draw the lips, if a shade is picked and a face was found ---
    const shadeColor = shadeRef.current?.hex;
    if (!shadeColor || !landmarks) {
      setFaceFound(Boolean(landmarks));
      return;
    }
    setFaceFound(true);

    // Landmark coordinates are 0-1; scale to the canvas. They map to the
    // ORIGINAL (un-mirrored) video, so mirror the x for mirrored cameras.
    const toXY = (pt) => ({
      x: (mirrored ? 1 - pt.x : pt.x) * w,
      y: pt.y * h,
    });

    const outer = new Path2D();
    OUTER_LIP.forEach((i, idx) => {
      const { x, y } = toXY(landmarks[i]);
      if (idx === 0) outer.moveTo(x, y);
      else outer.lineTo(x, y);
    });
    outer.closePath();

    const inner = new Path2D();
    INNER_LIP.forEach((i, idx) => {
      const { x, y } = toXY(landmarks[i]);
      if (idx === 0) inner.moveTo(x, y);
      else inner.lineTo(x, y);
    });
    inner.closePath();

    ctx.save();
    // Only paint the lips: clip to the outer ring, then punch out the
    // inner ring so the dark mouth opening keeps its colour.
    ctx.clip(outer);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.75; // blend with real lip texture
    ctx.fillStyle = shadeColor;
    ctx.fillRect(0, 0, w, h);

    // "erase" the inner mouth back to normal inside the clip
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fill(inner);
    ctx.restore();
  }

  // The animation loop: detect → draw → repeat.
  function loop() {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    rafRef.current = requestAnimationFrame(loop);

    if (!video || !landmarker || video.readyState < 2) return;

    const result = landmarker.detectForVideo(video, performance.now());
    const landmarks = result?.faceLandmarks?.[0];
    drawFrame(landmarks || null);
  }

  // --- start: load the model, then ask for the camera --------------------
  async function handleStart() {
    setErrorMsg(null);

    try {
      // 1. Load MediaPipe + the face model (once per visit; browser caches it)
      setPhase("loading-model");
      const vision = await import(/* webpackIgnore: true */ MEDIAPIPE_MODULE_URL);
      const { FaceLandmarker, FilesetResolver } = vision;

      const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      landmarkerRef.current = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1,
      });

      // 2. Ask for the camera (prefer the front camera on phones)
      setPhase("waiting-camera");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      video.dataset.facing = "user";
      await video.play();

      setPhase("live");
      loop();
    } catch (err) {
      // Distinguish "user said no" from "no camera exists"
      const name = err?.name || "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setErrorMsg("cameraDenied");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setErrorMsg("cameraUnavailable");
      } else {
        setErrorMsg("cameraUnavailable");
        console.error("[beauteeq] try-on failed:", err);
      }
      setPhase("idle");
    }
  }

  // --- stop the camera + loop ---------------------------------------------
  function handleStop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    const video = videoRef.current;
    if (video) video.srcObject = null;
    setFaceFound(false);
    setPhase("idle");
  }

  // Clean up when the visitor leaves the page
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function pickShade(s) {
    shadeRef.current = s;
    setShade(s);
  }

  const isLive = phase === "live";
  const waLink = shade
    ? whatsappLink(format(t.tryon.waMessage, { shade: shade.name }))
    : null;

  return (
    <div className="tryon">
      {/* intro + privacy note */}
      <p className="tryon__intro">{t.tryon.intro}</p>
      <p className="tryon__privacy">🔒 {t.tryon.privacyNote}</p>

      {/* the camera area */}
      <div className="tryon__stage">
        <video ref={videoRef} className="tryon__video" playsInline muted />
        <canvas ref={canvasRef} className="tryon__canvas" aria-hidden="true" />

        {/* overlays for each phase */}
        {phase === "idle" && (
          <div className="tryon__overlay">
            <p className="tryon__hint">{t.tryon.cameraHint}</p>
          </div>
        )}

        {phase === "loading-model" && (
          <div className="tryon__overlay">
            <p>{t.tryon.modelLoading}</p>
          </div>
        )}

        {phase === "waiting-camera" && (
          <div className="tryon__overlay">
            <p>{t.tryon.cameraHint}</p>
          </div>
        )}

        {isLive && !faceFound && (
          <div className="tryon__notice">{t.tryon.trackingLost}</div>
        )}
      </div>

      {errorMsg && (
        <p className="admin-login__alert tryon__error" role="alert">
          {t.tryon[errorMsg]}
        </p>
      )}

      {/* camera controls */}
      <div className="tryon__controls">
        {isLive ? (
          <button className="btn btn--outline" type="button" onClick={handleStop}>
            {t.tryon.stopCamera}
          </button>
        ) : (
          phase !== "loading-model" &&
          phase !== "waiting-camera" && (
            <button className="btn btn--primary" type="button" onClick={handleStart}>
              {t.tryon.startCamera}
            </button>
          )
        )}
      </div>

      {/* shade picker - always visible, works even without the camera */}
      <div className="tryon__shades">
        <p className="eyebrow">{t.tryon.pickShade}</p>
        <div className="tryon__swatches">
          {tryonShades.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`tryon__swatch ${shade?.id === s.id ? "tryon__swatch--active" : ""}`}
              style={{ backgroundColor: s.hex }}
              aria-label={s.name}
              aria-pressed={shade?.id === s.id}
              title={s.name}
              onClick={() => pickShade(s)}
            />
          ))}
        </div>
        <p className="tryon__shade-name">
          {shade ? shade.name : t.tryon.noShadeSelected}
        </p>

        {/* WhatsApp: ask about the shade the visitor liked */}
        {shade && (
          <a
            className="btn btn--whatsapp tryon__ask"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.tryon.askAboutShade}
          </a>
        )}
      </div>
    </div>
  );
}
