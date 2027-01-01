import React, { useEffect, useRef } from "react";
import { useStudio } from "../../state/StudioContext.jsx";
import {
  getArtboardDimensions,
  renderDesignToCanvas
} from "../../engine/renderers/index.js";

export default function PreviewStage() {
  const {
    state,
    updateState,
    zoom,
    setZoom,
    fitToViewport,
    hasTopCardBg,
    loadedImagesRef,
    canvasRef,
    viewportRef,
    renderTick
  } = useStudio();

  const { W, H } = getArtboardDimensions(state);
  const dragRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    startImgX: 0,
    startImgY: 0
  });

  // ملاءمة اللوحة عند فتح المحرر أو تغيير حجم النافذة أو أبعاد اللوحة
  useEffect(() => {
    fitToViewport();
    const onResize = () => fitToViewport();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H]);

  // إعادة الرسم الحية عبر requestAnimationFrame
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (canvasRef.current) {
        renderDesignToCanvas(canvasRef.current, state, loadedImagesRef.current, 1);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [state, renderTick, canvasRef, loadedImagesRef]);

  const getImageArea = () => {
    const mode = state.surfaceLayoutMode || "single";
    if (mode === "single") {
      return { x: 0, y: 0, w: W, h: H };
    }
    const topCardY = H >= 1750 ? 240 : Math.round(H * 0.135);
    const minBottomSpace = Math.round(H * 0.28);
    const topCardH = Math.min(Number(state.topCardHeight) || 585, H - topCardY - minBottomSpace);
    if (mode === "full-bleed") {
      const bottomCardY = topCardY + topCardH + 10;
      return { x: 0, y: 0, w: W, h: bottomCardY + Number(state.cardRadius) + 40 };
    }
    return { x: 60, y: topCardY, w: 960, h: topCardH };
  };

  const toDesignCoords = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  };

  const handlePointerDown = (e) => {
    if (!loadedImagesRef.current.topCardBg || !canvasRef.current) return;
    const p = toDesignCoords(e.clientX, e.clientY);
    const a = getImageArea();
    if (p.x < a.x || p.x > a.x + a.w || p.y < a.y || p.y > a.h) return;

    dragRef.current = {
      dragging: true,
      startX: p.x,
      startY: p.y,
      startImgX: Number(state.topCardImgX) || 0,
      startImgY: Number(state.topCardImgY) || 0
    };
    canvasRef.current.setPointerCapture(e.pointerId);
    canvasRef.current.style.cursor = "grabbing";
    e.preventDefault();
  };

  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    const img = loadedImagesRef.current.topCardBg;
    if (!canvas || !img) return;

    const p = toDesignCoords(e.clientX, e.clientY);
    const a = getImageArea();

    if (!dragRef.current.dragging) {
      const inside = p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h;
      canvas.style.cursor = inside ? "grab" : "default";
      return;
    }

    const imgZoom = Math.max(1, Number(state.topCardImgZoom) / 100);
    const coverScale = Math.max(a.w / img.naturalWidth, a.h / img.naturalHeight) * imgZoom;
    const overflowX = img.naturalWidth * coverScale - a.w;
    const overflowY = img.naturalHeight * coverScale - a.h;

    const dx = p.x - dragRef.current.startX;
    const dy = p.y - dragRef.current.startY;
    const newX = overflowX > 1 ? dragRef.current.startImgX + (dx / (overflowX / 2)) * 100 : 0;
    const newY = overflowY > 1 ? dragRef.current.startImgY + (dy / (overflowY / 2)) * 100 : 0;

    updateState({
      topCardImgX: Math.round(Math.max(-100, Math.min(100, newX))),
      topCardImgY: Math.round(Math.max(-100, Math.min(100, newY)))
    });
  };

  const endDrag = (e) => {
    if (!dragRef.current.dragging) return;
    dragRef.current.dragging = false;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "grab";
      try {
        canvasRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e) => {
      if (!loadedImagesRef.current.topCardBg) return;
      const p = toDesignCoords(e.clientX, e.clientY);
      const a = getImageArea();
      if (p.x < a.x || p.x > a.x + a.w || p.y < a.y || p.y > a.y + a.h) return;
      e.preventDefault();
      updateState((prev) => {
        const cur = Number(prev.topCardImgZoom) || 100;
        const next = Math.max(100, Math.min(300, Math.round(cur - e.deltaY * 0.15)));
        return { ...prev, topCardImgZoom: next };
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  });

  return (
    <section className="preview-stage">
      <div className="stage-toolbar">
        <div className="stage-status">
          <span className="status-dot" />
          <span>
            معاينة حية مطابقة للتصدير ({W} × {H} px)
          </span>
        </div>

        <div className="zoom-controls">
          <button
            type="button"
            className="icon-btn"
            title="تصغير المعاينة"
            onClick={() => setZoom(zoom - 0.06)}
          >
            −
          </button>
          <span className="zoom-percent-label">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="icon-btn"
            title="تكبير المعاينة"
            onClick={() => setZoom(zoom + 0.06)}
          >
            +
          </button>
          <button type="button" className="mini-btn" onClick={() => fitToViewport()}>
            ملاءمة الشاشة
          </button>
        </div>
      </div>

      <div className="canvas-viewport" ref={viewportRef}>
        <div
          className="artboard-wrapper"
          style={{
            width: `${Math.round(W * zoom)}px`,
            height: `${Math.round(H * zoom)}px`
          }}
        >
          <canvas
            id="quoteCanvas"
            ref={canvasRef}
            width={W}
            height={H}
            style={{ touchAction: hasTopCardBg ? "none" : "auto" }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          />
        </div>
      </div>
    </section>
  );
}
