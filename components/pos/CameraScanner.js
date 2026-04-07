"use client";

import { useEffect, useRef, useState } from "react";
import { X, Camera, AlertCircle } from "lucide-react";

export default function CameraScanner({ onDetected, onClose }) {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stopped = false;

    async function start() {
      try {
        // Dynamically import to avoid SSR issues
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        if (stopped) return;

        const reader = new BrowserMultiFormatReader();
        readerRef.current = reader;

        // Get available cameras
        const devices = await BrowserMultiFormatReader.listVideoInputDevices();
        if (!devices.length) { setError("No camera found on this device."); return; }

        // Prefer back camera on mobile
        const device = devices.find(d => /back|rear|environment/i.test(d.label)) ?? devices[0];

        setReady(true);

        await reader.decodeFromVideoDevice(device.deviceId, videoRef.current, (result, err) => {
          if (stopped) return;
          if (result) {
            onDetected(result.getText());
            stopped = true;
            reader.reset();
          }
        });
      } catch (err) {
        if (!stopped) {
          if (err.name === "NotAllowedError") {
            setError("Camera permission denied. Please allow camera access in your browser.");
          } else {
            setError(err.message || "Could not access camera.");
          }
        }
      }
    }

    start();

    return () => {
      stopped = true;
      readerRef.current?.reset();
    };
  }, [onDetected]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-gray-600" />
            <span className="font-semibold text-gray-900">Scan Barcode</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera view */}
        <div className="relative bg-black aspect-[4/3] flex items-center justify-center">
          {error ? (
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-white text-sm leading-relaxed">{error}</p>
            </div>
          ) : (
            <>
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              {/* Scanning overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-52 h-32 border-2 border-white rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]">
                  {/* Corner marks */}
                  {[["top-0 left-0","rounded-br-none rounded-bl-none rounded-tr-none"],
                    ["top-0 right-0","rounded-bl-none rounded-br-none rounded-tl-none"],
                    ["bottom-0 left-0","rounded-tr-none rounded-tl-none rounded-br-none"],
                    ["bottom-0 right-0","rounded-tl-none rounded-tr-none rounded-bl-none"]
                  ].map(([pos], i) => (
                    <div key={i} className={`absolute ${pos} w-5 h-5 border-white border-2`} />
                  ))}
                </div>
                {/* Scan line animation */}
                <div className="absolute w-52 h-0.5 bg-green-400 opacity-80 animate-bounce" style={{ top: "50%" }} />
              </div>
            </>
          )}
        </div>

        <div className="px-5 py-4 text-center">
          {!error ? (
            <p className="text-sm text-gray-500">
              Point the camera at a barcode. It will be detected automatically.
            </p>
          ) : (
            <button onClick={onClose}
              className="px-6 py-2 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-700 transition-colors">
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
