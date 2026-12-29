import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { BpmCanvasMode, BpmOverlayImageMeta } from '@shared/bpm-overlay';
import type { Node } from 'reactflow';

interface UseBpmOverlayStateArgs {
  diagramMetadata?: Record<string, unknown> | null;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setDirty: (dirty: boolean) => void;
  onSaveMetadata?: (nextMeta: Record<string, unknown>) => void;
}

function measureImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: img.naturalWidth || 800, height: img.naturalHeight || 600 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: 800, height: 600 });
    };
    img.src = objectUrl;
  });
}

export function useBpmOverlayState({
  diagramMetadata,
  setNodes,
  setDirty,
}: UseBpmOverlayStateArgs) {
  const initialMode: BpmCanvasMode =
    diagramMetadata?.canvasMode === 'overlay' ? 'overlay' : 'diagram';
  const initialImage = (diagramMetadata?.overlayImage as BpmOverlayImageMeta | null | undefined) ?? null;

  const [canvasMode, setCanvasMode] = useState<BpmCanvasMode>(initialMode);
  const [overlayImage, setOverlayImage] = useState<BpmOverlayImageMeta | null>(initialImage);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isUploadingOverlay, setIsUploadingOverlay] = useState(false);
  const [addPinMode, setAddPinMode] = useState(false);

  const handleUploadAsIsImage = useCallback(
    async (file: File) => {
      setIsUploadingOverlay(true);
      try {
        const dims = await measureImageDimensions(file);
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/bpm-diagrams/overlay-image', {
          method: 'POST',
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || !json?.data?.url) {
          throw new Error(json?.error?.message || 'Upload failed');
        }

        const meta: BpmOverlayImageMeta = {
          key: json.data.key,
          url: json.data.url,
          contentType: json.data.contentType,
          width: dims.width,
          height: dims.height,
        };
        setOverlayImage(meta);
        setCanvasMode('overlay');
        setIsImportDialogOpen(false);
        setDirty(true);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to upload image');
      } finally {
        setIsUploadingOverlay(false);
      }
    },
    [setDirty],
  );

  const handlePlacePin = useCallback(
    (position: { x: number; y: number }) => {
      const id = `pin-${Date.now()}`;
      setNodes((prev) => [
        ...prev,
        {
          id,
          type: 'controlPin',
          position,
          data: {
            label: 'Control Pin',
            stepRef: '',
            regulatoryPairs: [],
          },
        },
      ]);
      setAddPinMode(false);
      setDirty(true);
    },
    [setNodes, setDirty],
  );

  return {
    canvasMode,
    setCanvasMode,
    overlayImage,
    isImportDialogOpen,
    setIsImportDialogOpen,
    isUploadingOverlay,
    addPinMode,
    setAddPinMode,
    handleUploadAsIsImage,
    handlePlacePin,
  };
}
