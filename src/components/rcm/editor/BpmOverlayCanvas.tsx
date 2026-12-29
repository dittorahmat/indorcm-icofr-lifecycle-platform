import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageOff } from 'lucide-react';
import type { BpmOverlayImageMeta } from '@shared/bpm-overlay';
import { ControlPinNode, type ControlPinNodeData } from './nodes/ControlPinNode';

export interface OverlayPinItem {
  id: string;
  position: { x: number; y: number };
  data: ControlPinNodeData;
}

export interface BpmOverlayCanvasProps {
  overlayImage?: BpmOverlayImageMeta | null;
  pins: OverlayPinItem[];
  selectedPinId?: string | null;
  addPinMode?: boolean;
  readOnly?: boolean;
  onPinClick?: (pinId: string) => void;
  onPlacePin?: (position: { x: number; y: number }) => void;
  onDropUnmappedControl?: (position: { x: number; y: number }, payload: string) => void;
}

export const BpmOverlayCanvas: React.FC<BpmOverlayCanvasProps> = ({
  overlayImage,
  pins,
  selectedPinId,
  addPinMode = false,
  readOnly = false,
  onPinClick,
  onPlacePin,
  onDropUnmappedControl,
}) => {
  const { t } = useTranslation('bpm');
  const containerRef = useRef<HTMLDivElement>(null);

  const toRelativePosition = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.round(clientX - rect.left)),
      y: Math.max(0, Math.round(clientY - rect.top)),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly || !addPinMode || !onPlacePin) return;
    onPlacePin(toRelativePosition(e.clientX, e.clientY));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (readOnly || !onDropUnmappedControl) return;
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (readOnly || !onDropUnmappedControl) return;
    e.preventDefault();
    const payload = e.dataTransfer.getData('application/reactflow') || e.dataTransfer.getData('text/plain');
    if (payload) {
      onDropUnmappedControl(toRelativePosition(e.clientX, e.clientY), payload);
    }
  };

  if (!overlayImage?.url) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
        <ImageOff className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">{t('overlay.emptyState')}</p>
      </div>
    );
  }

  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={t('overlay.modeOverlay')}
      className="@container h-full w-full overflow-auto rounded-lg border border-border bg-muted/20 p-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      <div
        ref={containerRef}
        onClick={handleCanvasClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        style={{
          width: overlayImage.width || undefined,
          height: overlayImage.height || undefined,
        }}
        className={`relative mx-auto inline-block select-none bg-card shadow-sm ${
          !readOnly && addPinMode ? 'cursor-crosshair' : 'cursor-default'
        }`}
      >
        <img
          src={overlayImage.url}
          alt={t('overlay.modeOverlay')}
          width={overlayImage.width || undefined}
          height={overlayImage.height || undefined}
          draggable={false}
          className="block max-w-none"
        />

        {pins.map((pin) => (
          <div
            key={pin.id}
            style={{ left: pin.position.x, top: pin.position.y }}
            onClick={(e) => {
              e.stopPropagation();
              onPinClick?.(pin.id);
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <ControlPinNode
              id={pin.id}
              data={pin.data}
              selected={pin.id === selectedPinId}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
