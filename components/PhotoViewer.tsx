"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const MAX_ZOOM = 4;
const DOUBLE_TAP_ZOOM = 2.5;
const SWIPE_DISTANCE = 50;
/** Finger movement below this still counts as a tap. */
const TAP_SLOP = 8;

interface PhotoViewerProps {
  images: string[];
  name: string;
  startIndex: number;
  /** Receives the photo that was showing. */
  onClose: (index: number) => void;
}

interface Point {
  x: number;
  y: number;
}

interface View extends Point {
  zoom: number;
}

const FIT: View = { zoom: 1, x: 0, y: 0 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Call when opening PhotoViewer: adds a history entry, so the phone's back button closes the photo and not the page. */
export function pushPhotoViewerEntry() {
  // Next.js keeps its router data in history.state, so it has to be carried over.
  window.history.pushState({ ...window.history.state, photoViewer: true }, "");
}

export default function PhotoViewer({ images, name, startIndex, onClose }: PhotoViewerProps) {
  const [index, setIndex] = useState(startIndex);
  const [view, setView] = useState<View>(FIT);
  const [dragX, setDragX] = useState(0);
  const [isTouching, setIsTouching] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isClosing = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef({ view: FIT, center: { x: 0, y: 0 }, distance: 0 });
  const hasMoved = useRef(false);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });

  // Every way of closing goes through "back", which removes the entry added on open.
  const close = useCallback(() => {
    if (isClosing.current) return;
    isClosing.current = true;
    window.history.back();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      setView(FIT);
      setIndex(clamp(next, 0, images.length - 1));
    },
    [images.length]
  );

  const latest = useRef({ index, onClose });
  useEffect(() => {
    latest.current = { index, onClose };
  }, [index, onClose]);

  // Added once and never swapped: Next.js re-renders the page during popstate, and a listener
  // replaced at that moment would miss the event.
  useEffect(() => {
    const handlePopState = () => latest.current.onClose(latest.current.index);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "Tab") {
        const buttons = [...(dialogRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
        const step = e.shiftKey ? -1 : 1;
        const current = buttons.indexOf(document.activeElement as HTMLElement);
        buttons[(current + step + buttons.length) % buttons.length]?.focus();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [close, goTo, index]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  /** Size of the photo on screen before zooming, without the empty space around it. */
  const photoSize = () => {
    const stage = stageRef.current;
    const img = stage?.querySelector<HTMLImageElement>(`[data-photo="${index}"] img`);
    if (!stage || !img?.naturalWidth) return { width: 0, height: 0 };
    const fit = Math.min(stage.clientWidth / img.naturalWidth, stage.clientHeight / img.naturalHeight);
    return { width: img.naturalWidth * fit, height: img.naturalHeight * fit };
  };

  /** Keeps a zoomed photo from being dragged off the screen. */
  const limit = ({ zoom, x, y }: View): View => {
    if (zoom <= 1) return FIT;
    const stage = stageRef.current;
    const { width, height } = photoSize();
    const maxX = Math.max(0, (width * zoom - (stage?.clientWidth ?? 0)) / 2);
    const maxY = Math.max(0, (height * zoom - (stage?.clientHeight ?? 0)) / 2);
    return { zoom, x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
  };

  /** Position measured from the middle of the stage. */
  const fromMiddle = (point: Point): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return point;
    return { x: point.x - rect.left - rect.width / 2, y: point.y - rect.top - rect.height / 2 };
  };

  const readPointers = () => {
    const [a, b] = [...pointers.current.values()];
    if (!b) return { center: fromMiddle(a), distance: 0 };
    return {
      center: fromMiddle({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }),
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };

  const startGesture = () => {
    gesture.current = { view, ...readPointers() };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (pointers.current.size === 2) return;
    stageRef.current?.setPointerCapture(e.pointerId);
    if (pointers.current.size === 0) hasMoved.current = false;
    else {
      hasMoved.current = true;
      setDragX(0);
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsTouching(true);
    startGesture();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const start = gesture.current;
    const { center, distance } = readPointers();
    const dx = center.x - start.center.x;
    const dy = center.y - start.center.y;

    if (pointers.current.size === 2) {
      const zoom = clamp((start.view.zoom * distance) / (start.distance || 1), 1, MAX_ZOOM);
      const ratio = zoom / start.view.zoom;
      // The spot between the fingers stays between the fingers.
      setView(
        limit({
          zoom,
          x: center.x - (start.center.x - start.view.x) * ratio,
          y: center.y - (start.center.y - start.view.y) * ratio,
        })
      );
      return;
    }
    if (Math.hypot(dx, dy) > TAP_SLOP) hasMoved.current = true;
    if (!hasMoved.current) return;
    if (start.view.zoom > 1) setView(limit({ ...start.view, x: start.view.x + dx, y: start.view.y + dy }));
    else setDragX(dx);
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size > 0) {
      startGesture();
      return;
    }
    setIsTouching(false);
    setDragX(0);
    if (e.type === "pointerup" && view.zoom === 1 && Math.abs(dragX) > SWIPE_DISTANCE) {
      goTo(index + (dragX < 0 ? 1 : -1));
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (hasMoved.current) return;
    const point = fromMiddle({ x: e.clientX, y: e.clientY });
    const { width, height } = photoSize();
    const isOnPhoto =
      Math.abs(point.x - view.x) <= (width * view.zoom) / 2 &&
      Math.abs(point.y - view.y) <= (height * view.zoom) / 2;
    if (!isOnPhoto) {
      close();
      return;
    }
    const previous = lastTap.current;
    const isDoubleTap =
      e.timeStamp - previous.time < 300 && Math.hypot(point.x - previous.x, point.y - previous.y) < 30;
    lastTap.current = isDoubleTap ? { time: 0, x: 0, y: 0 } : { time: e.timeStamp, ...point };
    if (!isDoubleTap) return;
    setView(
      view.zoom > 1
        ? FIT
        : limit({
            zoom: DOUBLE_TAP_ZOOM,
            x: point.x * (1 - DOUBLE_TAP_ZOOM),
            y: point.y * (1 - DOUBLE_TAP_ZOOM),
          })
    );
  };

  const transition = isTouching ? "" : "transition-transform duration-300 motion-reduce:transition-none";
  const arrow =
    "hidden md:flex absolute top-1/2 -translate-y-1/2 w-12 h-12 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg hover:bg-gray-100 disabled:opacity-30";

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos`}
      className="fixed inset-0 z-[60] bg-black/95 overflow-hidden select-none"
    >
      <div
        ref={stageRef}
        className="absolute inset-0 touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleClick}
      >
        <div
          className={`flex h-full ${transition}`}
          style={{ transform: `translateX(calc(${-index * 100}% + ${dragX}px))` }}
        >
          {images.map((img, i) => (
            <div key={img} data-photo={i} className="relative w-full h-full flex-shrink-0 overflow-hidden">
              {Math.abs(i - index) <= 1 && (
                <div
                  className={`absolute inset-0 ${transition}`}
                  style={
                    i === index
                      ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }
                      : undefined
                  }
                >
                  {/* Loaded larger than the screen, so it stays sharp when zoomed */}
                  <Image
                    src={img}
                    alt={`${name} photo ${i + 1}`}
                    fill
                    loading="eager"
                    draggable={false}
                    sizes="(max-width: 768px) 200vw, 100vw"
                    className="object-contain"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        ref={closeButtonRef}
        type="button"
        onClick={close}
        aria-label="Close photo"
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] w-11 h-11 flex items-center justify-center rounded-full bg-white text-gray-900 shadow-lg hover:bg-gray-100"
      >
        <X className="w-6 h-6" />
      </button>

      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" disabled={index === 0} onClick={() => goTo(index - 1)} className={`${arrow} left-4`}>
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button type="button" aria-label="Next photo" disabled={index === images.length - 1} onClick={() => goTo(index + 1)} className={`${arrow} right-4`}>
            <ChevronRight className="w-6 h-6" />
          </button>
          <p
            aria-live="polite"
            className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-sm font-medium text-white pointer-events-none"
          >
            {index + 1} / {images.length}
          </p>
        </>
      )}
    </div>,
    document.body
  );
}
