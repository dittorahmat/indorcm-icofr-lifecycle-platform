import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { BpmCanvasMode, BpmOverlayImageMeta } from '@shared/bpm-overlay';
import type { Node } from 'reactflow';

interface UseBpmOverlayStateArgs {
  diagramMetadata?: Record<string, unknown> | null;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setDirty: (dirty: boolean) => void;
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
  const [pendingReplaceFile, setPendingReplaceFile] = useState<File | null>(null);

  const uploadImageFile = useCallback(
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

  const handleUploadAsIsImage = useCallback(
    async (file: File, existingPinCount = 0) => {
      if (overlayImage && existingPinCount > 0) {
        setPendingReplaceFile(file);
        return;
      }
      await uploadImageFile(file);
    },
    [overlayImage, uploadImageFile],
  );

  const handleResetPins = useCallback(() => {
    setNodes((prev) => prev.filter((n) => n.type !== 'controlPin'));
    setDirty(true);
  }, [setNodes, setDirty]);

  const confirmReplaceImage = useCallback(
    async (keepPins: boolean) => {
      const file = pendingReplaceFile;
      setPendingReplaceFile(null);
      if (!file) return;
      if (!keepPins) {
        handleResetPins();
      }
      await uploadImageFile(file);
    },
    [pendingReplaceFile, handleResetPins, uploadImageFile],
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

  const handleDropUnmappedControl = useCallback(
    (position: { x: number; y: number }, payload: string) => {
      let label = payload;
      let stepRef = '';
      let controlId: string | undefined;
      try {
        const parsed = JSON.parse(payload) as {
          id?: string;
          controlId?: string;
          label?: string;
          controlName?: string;
          controlDescription?: string;
          stepRef?: string;
        };
        controlId = parsed.controlId || parsed.id;
        label = parsed.label || parsed.controlName || parsed.controlDescription || payload;
        stepRef = parsed.stepRef || '';
      } catch {
        // Plain text drop payload
      }
      const id = `pin-${Date.now()}`;
      setNodes((prev) => [
        ...prev,
        {
          id,
          type: 'controlPin',
          position,
          data: {
            label,
            stepRef,
            regulatoryPairs: [
              {
                controlId,
                controlDescription: label,
              },
            ],
          },
        },
      ]);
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
    pendingReplaceFile,
    setPendingReplaceFile,
    confirmReplaceImage,
    handleResetPins,
    handleUploadAsIsImage,
    handlePlacePin,
    handleDropUnmappedControl,
  };
}
