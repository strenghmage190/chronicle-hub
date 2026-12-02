import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

interface ImageCropModalProps {
  imageFile: File;
  onConfirm: (croppedBlob: Blob) => void;
  onCancel: () => void;
  aspectRatio?: number;
}

interface MediaSize {
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  imageFile,
  onConfirm,
  onCancel,
  aspectRatio = 1
}) => {
  const [imageUrl, setImageUrl] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [isPanningImage, setIsPanningImage] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'crop' | 'image'>('crop');
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [mediaSize, setMediaSize] = useState<MediaSize | null>(null);

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panStartRef = useRef<Point>({ x: 0, y: 0 });
  const pointerStartRef = useRef<Point>({ x: 0, y: 0 });
  const cropAreaRef = useRef<HTMLDivElement>(null);
  const cropRef = useRef<Crop | undefined>(undefined);
  const zoomRef = useRef(zoom);

  const minZoom = 0.2;
  const maxZoom = 4;
  const baseCropWidthPercent = aspectRatio === 16 / 9 ? 88 : 78;
  const baseCropHeightPercent = aspectRatio ? baseCropWidthPercent : 78;
  const baseImageWidth = aspectRatio === 16 / 9 ? 'min(92vw, 560px)' : 'min(82vw, 420px)';
  const previewWidth = aspectRatio === 16 / 9 ? 'min(92vw, 560px)' : 'min(82vw, 420px)';
  const isImageMoveMode = interactionMode === 'image' || isSpacePressed;

  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  const instructions = useMemo(() => {
    if (isTouchDevice) {
      return 'Arraste a moldura para escolher a área. Alterne para "Modo Imagem" para mover a foto.';
    }
    if (aspectRatio === 1) {
      return 'Arraste o círculo para escolher a área. Segure Espaço ou use Modo Imagem para mover.';
    }
    if (aspectRatio === 16 / 9) {
      return 'Arraste a moldura para enquadrar. Segure Espaço para mover a imagem.';
    }
    return 'Arraste a área de corte e use Espaço para mover a imagem.';
  }, [aspectRatio, isTouchDevice]);

  const clampPan = (nextPan: Point, currentZoom: number, currentCrop: Crop | undefined) => {
    // Below zoom=1 the image may be smaller than the crop — allow free pan
    if (!imageRef.current || !currentCrop || currentZoom < 1) return nextPan;

    const imgW = imageRef.current.clientWidth;
    const imgH = imageRef.current.clientHeight;
    const cropPxX = ((currentCrop.x ?? 0) / 100) * imgW;
    const cropPxY = ((currentCrop.y ?? 0) / 100) * imgH;
    const cropPxW = ((currentCrop.width ?? 100) / 100) * imgW;
    const cropPxH = ((currentCrop.height ?? 100) / 100) * imgH;

    const cx = imgW / 2;
    const cy = imgH / 2;
    const transformedW = imgW * currentZoom;
    const transformedH = imgH * currentZoom;

    const baseLeft = cx * (1 - currentZoom);
    const baseTop = cy * (1 - currentZoom);

    const minPanX = cropPxX + cropPxW - (baseLeft + transformedW);
    const maxPanX = cropPxX - baseLeft;
    const minPanY = cropPxY + cropPxH - (baseTop + transformedH);
    const maxPanY = cropPxY - baseTop;

    return {
      x: clamp(nextPan.x, minPanX, maxPanX),
      y: clamp(nextPan.y, minPanY, maxPanY)
    };
  };

  const createCenteredCrop = (widthPercent: number, heightPercent: number, media: MediaSize): Crop => {
    if (aspectRatio) {
      return centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: widthPercent
          },
          aspectRatio,
          media.width,
          media.height
        ),
        media.width,
        media.height
      );
    }

    return {
      unit: '%',
      width: widthPercent,
      height: heightPercent,
      x: (100 - widthPercent) / 2,
      y: (100 - heightPercent) / 2
    };
  };

  useEffect(() => {
    const url = URL.createObjectURL(imageFile);
    setImageUrl(url);
    setZoom(0.7);
    setPan({ x: 0, y: 0 });
    setInteractionMode('crop');
    setIsSpacePressed(false);
    setCrop(undefined);
    setMediaSize(null);
    setIsLoadingImage(true);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [imageFile]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const element = event.currentTarget;
    const loadedMedia = {
      width: element.width,
      height: element.height
    };

    setMediaSize(loadedMedia);
    setCrop(createCenteredCrop(baseCropWidthPercent, baseCropHeightPercent, loadedMedia));
    setIsLoadingImage(false);
  };

  const handleZoomChange = (value: number) => {
    const nextZoom = clamp(value, minZoom, maxZoom);
    setZoom(nextZoom);
    setPan((currentPan) => clampPan(currentPan, nextZoom, crop));
  };

  const handleReset = () => {
    if (!mediaSize) return;
    setZoom(0.7);
    setPan({ x: 0, y: 0 });
    setCrop(createCenteredCrop(baseCropWidthPercent, baseCropHeightPercent, mediaSize));
  };

  const handleImagePointerDown = (event: React.PointerEvent<HTMLImageElement>) => {
    if (!isImageMoveMode) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsPanningImage(true);
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
    panStartRef.current = pan;
  };

  const handleImagePointerMove = (event: React.PointerEvent<HTMLImageElement>) => {
    if (!isPanningImage) return;

    const deltaX = event.clientX - pointerStartRef.current.x;
    const deltaY = event.clientY - pointerStartRef.current.y;

    const nextPan = {
      x: panStartRef.current.x + deltaX,
      y: panStartRef.current.y + deltaY
    };

    setPan(clampPan(nextPan, zoom, crop));
  };

  const handleImagePointerUp = (event: React.PointerEvent<HTMLImageElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsPanningImage(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        setIsSpacePressed(true);
        event.preventDefault();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        setIsSpacePressed(false);
        event.preventDefault();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    setPan((currentPan) => clampPan(currentPan, zoom, crop));
  }, [crop, zoom]);

  useEffect(() => {
    cropRef.current = crop;
  }, [crop]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    const target = cropAreaRef.current;
    if (!target) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.08 : -0.08;
      const nextZoom = clamp(zoomRef.current + delta, minZoom, maxZoom);
      zoomRef.current = nextZoom;
      setZoom(nextZoom);
      setPan((currentPan) => clampPan(currentPan, nextZoom, cropRef.current));
    };

    target.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      target.removeEventListener('wheel', onWheel);
    };
  }, [minZoom, maxZoom]);

  const handleConfirm = () => {
    if (!imageRef.current || !canvasRef.current || !crop) return;

    const img = imageRef.current;
    const cropX = (crop.x ?? 0) / 100;
    const cropY = (crop.y ?? 0) / 100;
    const cropW = (crop.width ?? 100) / 100;
    const cropH = (crop.height ?? 100) / 100;

    const displayedW = img.clientWidth;
    const displayedH = img.clientHeight;
    const cropPxX = cropX * displayedW;
    const cropPxY = cropY * displayedH;
    const cropPxW = cropW * displayedW;
    const cropPxH = cropH * displayedH;

    const cx = displayedW / 2;
    const cy = displayedH / 2;
    const scaleX = img.naturalWidth / displayedW;
    const scaleY = img.naturalHeight / displayedH;

    const sourceX = (cx + (cropPxX - pan.x - cx) / zoom) * scaleX;
    const sourceY = (cy + (cropPxY - pan.y - cy) / zoom) * scaleY;
    const sourceWidth = (cropPxW / zoom) * scaleX;
    const sourceHeight = (cropPxH / zoom) * scaleY;

    const safeSourceX = clamp(sourceX, 0, img.naturalWidth - sourceWidth);
    const safeSourceY = clamp(sourceY, 0, img.naturalHeight - sourceHeight);

    const maxOutputWidth = aspectRatio === 16 / 9 ? 1920 : 1024;
    const maxOutputHeight = aspectRatio === 16 / 9 ? 1080 : 1024;

    // Never upscale to avoid stretched/pixelated exports.
    const scale = Math.min(1, maxOutputWidth / sourceWidth, maxOutputHeight / sourceHeight);
    const outputWidth = Math.max(1, Math.round(sourceWidth * scale));
    const outputHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = canvasRef.current;
    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.clearRect(0, 0, outputWidth, outputHeight);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';

    context.drawImage(
      img,
      safeSourceX,
      safeSourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputWidth,
      outputHeight
    );

    canvas.toBlob((blob) => {
      if (blob) onConfirm(blob);
    }, 'image/webp', 0.85);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editar imagem"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30000,
        padding: '12px'
      }}
    >
      <div
        style={{
          backgroundColor: '#1c1c1f',
          borderRadius: '14px',
          padding: '18px',
          maxWidth: '660px',
          width: '100%',
          maxHeight: '96vh',
          overflowY: 'auto',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
            paddingBottom: '14px',
            borderBottom: '1px solid rgba(255,255,255,0.06)'
          }}
        >
          <div>
            <h2 style={{ color: '#f4f4f5', margin: 0, fontSize: '17px', fontWeight: 700, letterSpacing: '-0.2px' }}>Editar imagem</h2>
            <p style={{ margin: '3px 0 0', color: '#52525b', fontSize: '12px' }}>{instructions}</p>
          </div>
          <button
            onClick={onCancel}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#71717a',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '0',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              lineHeight: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
          {(['crop', 'image'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setInteractionMode(mode)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                border: interactionMode === mode ? 'none' : '1px solid rgba(255,255,255,0.08)',
                backgroundColor: interactionMode === mode ? '#7c3aed' : 'rgba(255,255,255,0.04)',
                color: interactionMode === mode ? '#fff' : '#71717a',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: interactionMode === mode ? '0 2px 8px rgba(124,58,237,0.4)' : 'none',
              }}
            >
              {mode === 'crop' ? '📌 Modo Moldura' : '✋ Modo Imagem'}
            </button>
          ))}
        </div>

        <div
          ref={cropAreaRef}
          style={{
            marginBottom: '14px',
            backgroundColor: '#0d0d0f',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '8px',
            touchAction: 'none',
            overflow: 'hidden'
          }}
        >
          {isLoadingImage && (
            <div style={{ color: '#b5bac1', fontSize: '13px', textAlign: 'center', padding: '12px 0' }}>
              Carregando imagem...
            </div>
          )}
          {imageUrl && (
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => {
                if (isImageMoveMode) return;

                if (aspectRatio === 1) {
                  const size = Math.min(percentCrop.width ?? 0, percentCrop.height ?? 0);
                  setCrop({
                    ...percentCrop,
                    width: size,
                    height: size
                  });
                  return;
                }

                setCrop(percentCrop);
              }}
              aspect={aspectRatio}
              keepSelection
              circularCrop={false}
              locked={isImageMoveMode}
              ruleOfThirds
              style={{
                width: previewWidth,
                maxWidth: '100%',
                margin: '0 auto',
                aspectRatio: aspectRatio ? String(aspectRatio) : undefined,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden'
              }}
            >
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Pré-visualização"
                onLoad={handleImageLoad}
                onError={() => setIsLoadingImage(false)}
                onPointerDown={handleImagePointerDown}
                onPointerMove={handleImagePointerMove}
                onPointerUp={handleImagePointerUp}
                onPointerCancel={handleImagePointerUp}
                decoding="async"
                draggable={false}
                style={{
                  width: baseImageWidth,
                  maxWidth: '100%',
                  maxHeight: 'none',
                  height: 'auto',
                  display: 'block',
                  margin: '0 auto',
                  userSelect: 'none',
                  borderRadius: '6px',
                  transformOrigin: 'center center',
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  cursor: isImageMoveMode ? (isPanningImage ? 'grabbing' : 'grab') : 'default',
                  touchAction: isImageMoveMode ? 'none' : 'auto'
                }}
              />
            </ReactCrop>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '32px 1fr 32px',
            gap: '8px',
            alignItems: 'center',
            marginBottom: '6px'
          }}
        >
          <button
            onClick={() => handleZoomChange(zoom - 0.1)}
            style={{
              height: '32px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.06)',
              color: '#a1a1aa',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 700,
              transition: 'all 0.15s',
            }}
          >
            −
          </button>

          <input
            type="range"
            min={String(minZoom)}
            max={String(maxZoom)}
            step="0.02"
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: '#7c3aed' }}
          />

          <button
            onClick={() => handleZoomChange(zoom + 0.1)}
            style={{
              height: '32px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.06)',
              color: '#a1a1aa',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 700,
              transition: 'all 0.15s',
            }}
          >
            +
          </button>
        </div>

        <div style={{ color: '#52525b', fontSize: '11px', marginBottom: '14px', textAlign: 'center' }}>
          Zoom: {Math.round(zoom * 100)}%
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            flexWrap: 'wrap'
          }}
        >
          <button
            onClick={handleReset}
            style={{
              padding: '9px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.08)',
              backgroundColor: 'rgba(255,255,255,0.04)',
              color: '#71717a',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            ↺ Resetar
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={onCancel}
              style={{
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.08)',
                backgroundColor: 'transparent',
                color: '#71717a',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              style={{
                padding: '10px 22px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(124,58,237,0.4)',
                transition: 'all 0.15s',
              }}
            >
              ✓ Aplicar
            </button>
          </div>
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};
