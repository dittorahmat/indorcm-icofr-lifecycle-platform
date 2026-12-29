import { useTranslation } from 'react-i18next';
import { RefreshCw, MapPin, Image as ImageIcon, Workflow } from 'lucide-react';
import 'reactflow/dist/style.css';
import { cn } from '@/lib/utils';
import { isOverlayNode } from '@shared/bpm-overlay';
import { RegulatoryPropertySheet } from './properties/RegulatoryPropertySheet';
import { BPMCanvasToolbar } from './editor/BPMCanvasToolbar';
import { BPMDocumentView } from './editor/BPMDocumentView';
import { BPMNodeInspectSheet } from './editor/BPMNodeInspectSheet';
import { BPMOcrModal } from './editor/BPMOcrModal';
import { BpmImportMethodDialog } from './editor/BpmImportMethodDialog';
import { BpmOverlayCanvas } from './editor/BpmOverlayCanvas';
import { RCMImportWizardModal } from './import/RCMImportWizardModal';
import { BPMCanvasExportOverlay } from './editor/BPMCanvasExportOverlay';
import { BPMCanvas } from './editor/BPMCanvas';
import { bpmEdgeTypes, bpmNodeTypes } from './editor/bpm-canvas-types';
import { BPMCanvasSheetTabBar } from './editor/BPMCanvasSheetTabBar';
import { useBPMEditor } from './editor/hooks/useBPMEditor';
import { useBpmOverlayState } from './editor/hooks/useBpmOverlayState';

interface BPMEditorProps {
  diagramId: string;
  subProcess: string;
  workingYear: string;
  currentGL?: string;
  bpmProcessId?: string;
}

export function BPMEditor({ diagramId, subProcess, workingYear, currentGL, bpmProcessId: propBpmProcessId }: BPMEditorProps) {
  const { t } = useTranslation(['risklibrary', 'common', 'bpm']);
  const editor = useBPMEditor({ diagramId, subProcess, workingYear, currentGL, bpmProcessId: propBpmProcessId, t });
  const { graph, state, view, history, selection, ops, guides, sheets, handlers, persistence } = editor;
  const overlay = useBpmOverlayState({
    diagramMetadata: state.diagram?.metadata as Record<string, unknown> | null | undefined,
    setNodes: graph.setNodes,
    setDirty: editor.setDirty,
  });
  const overlayPins = graph.nodes.filter(isOverlayNode).map((n) => ({
    id: n.id,
    position: n.position,
    data: n.data ?? {},
  }));

  if (state.isDiagramLoading)
    return (
      <div className="flex h-full items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );

  return (
    <div ref={view.containerRef} className={cn('flex h-full w-full bg-slate-50 overflow-hidden print:p-0', view.isFullscreen && 'fixed inset-0 z-50 bg-white')}>
      <div className="flex-1 relative flex flex-col h-full overflow-hidden">
        {view.documentView ? (
          overlay.canvasMode === 'overlay' ? (
            <div className="flex h-full flex-col gap-2 bg-background p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{subProcess}</span>
                <button
                  type="button"
                  onClick={() => view.setDocumentView(false)}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted sm:min-h-0 sm:h-8"
                >
                  {t('common:close', 'Close')}
                </button>
              </div>
              <BpmOverlayCanvas
                overlayImage={overlay.overlayImage}
                pins={overlayPins}
                selectedPinId={selection.selectedNode?.id ?? null}
                readOnly
                onPinClick={selection.openPropertiesForNode}
              />
            </div>
          ) : (
            <BPMDocumentView
            subProcess={subProcess}
            workingYear={workingYear}
            isDirty={state.isDirty}
            fsliName={state.diagram?.fsliName || 'N/A'}
            nodes={graph.nodes}
            edges={graph.edges}
            globalScale={state.globalScale}
            signatures={state.signatures}
            onChangeSignature={(key, val) => state.setSignatures((prev) => ({ ...prev, [key]: val }))}
            isLocked={state.isLocked}
            nodeTypes={bpmNodeTypes}
            edgeTypes={bpmEdgeTypes}
            onInit={(instance) => view.setRfInstance(instance)}
            onClose={() => view.setDocumentView(false)}
            onExportToImage={persistence.exportToImage}
          />
          )
        ) : (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Dedicated Top Canvas Toolbar (desktop only; hidden on mobile) */}
            <div className="hidden md:block">
              {/* Dual-Mode Canvas Switcher: Interactive Diagram vs As-Is Overlay Canvas */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5">
              <div className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5">
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('diagram')}
                  aria-pressed={overlay.canvasMode === 'diagram'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'diagram'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeDiagram')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('overlay')}
                  aria-pressed={overlay.canvasMode === 'overlay'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'overlay'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeOverlay')}</span>
                </button>
              </div>

              {overlay.canvasMode === 'overlay' && !state.isLocked && (
                <button
                  type="button"
                  onClick={() => overlay.setAddPinMode((v) => !v)}
                  aria-pressed={overlay.addPinMode}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.addPinMode
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted',
                  )}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{overlay.addPinMode ? t('bpm:overlay.addPinActive') : t('bpm:overlay.addPin')}</span>
                </button>
              )}
            </div>

            {overlay.canvasMode === 'overlay' ? (
              <BpmOverlayCanvas
                overlayImage={overlay.overlayImage}
                pins={overlayPins}
                selectedPinId={selection.selectedNode?.id ?? null}
                addPinMode={overlay.addPinMode}
                readOnly={state.isLocked}
                onPinClick={selection.openPropertiesForNode}
                onPlacePin={overlay.handlePlacePin}
              />
            ) : (
            <BPMCanvasToolbar
                subProcess={subProcess}
                canUndo={graph.canUndo}
                canRedo={graph.canRedo}
                isLocked={state.isLocked}
                isSaving={persistence.saveMutation.isPending}
                hasNodes={graph.nodes.length > 0}
                globalScale={state.globalScale}
                currentGL={currentGL}
                selectedGLs={state.selectedGLs}
                glOptions={state.glOptions}
                isFullscreen={view.isFullscreen}
                onUndo={history.handleUndo}
                onRedo={history.handleRedo}
                onFitView={view.handleFitView}
                onToggleFullscreen={view.toggleFullscreen}
                onOpenDocumentView={() => view.setDocumentView(true)}
                onOpenOcrDialog={() => overlay.setIsImportDialogOpen(true)}
                onOpenRcmImportDialog={() => view.setIsRcmImportDialogOpen(true)}
                onScaleChange={(scale) => state.setGlobalScale(scale)}
                onSelectedGLsChange={state.setSelectedGLs}
                onSwitchGLContext={state.handleSwitchGLContext}
                onSave={persistence.handleSave}
              />
            </div>

            {/* Sheet Tabs Bar (Multi-Sheet Navigation) */}
            {/* Dual-Mode Canvas Switcher: Interactive Diagram vs As-Is Overlay Canvas */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5">
              <div className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5">
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('diagram')}
                  aria-pressed={overlay.canvasMode === 'diagram'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'diagram'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeDiagram')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('overlay')}
                  aria-pressed={overlay.canvasMode === 'overlay'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'overlay'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeOverlay')}</span>
                </button>
              </div>

              {overlay.canvasMode === 'overlay' && !state.isLocked && (
                <button
                  type="button"
                  onClick={() => overlay.setAddPinMode((v) => !v)}
                  aria-pressed={overlay.addPinMode}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.addPinMode
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted',
                  )}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{overlay.addPinMode ? t('bpm:overlay.addPinActive') : t('bpm:overlay.addPin')}</span>
                </button>
              )}
            </div>

            {overlay.canvasMode === 'overlay' ? (
              <BpmOverlayCanvas
                overlayImage={overlay.overlayImage}
                pins={overlayPins}
                selectedPinId={selection.selectedNode?.id ?? null}
                addPinMode={overlay.addPinMode}
                readOnly={state.isLocked}
                onPinClick={selection.openPropertiesForNode}
                onPlacePin={overlay.handlePlacePin}
              />
            ) : (
            <BPMCanvasSheetTabBar
              sheets={sheets.sheets}
              activeSheetId={sheets.activeSheetId}
              isLocked={state.isLocked}
              onSelectSheet={sheets.switchSheet}
              onAddSheet={sheets.addSheet}
              onRenameSheet={sheets.renameSheet}
              onRemoveSheet={sheets.removeSheet}
            />

            {/* Dual-Mode Canvas Switcher: Interactive Diagram vs As-Is Overlay Canvas */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5">
              <div className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5">
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('diagram')}
                  aria-pressed={overlay.canvasMode === 'diagram'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'diagram'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeDiagram')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => overlay.setCanvasMode('overlay')}
                  aria-pressed={overlay.canvasMode === 'overlay'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.canvasMode === 'overlay'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('bpm:overlay.modeOverlay')}</span>
                </button>
              </div>

              {overlay.canvasMode === 'overlay' && !state.isLocked && (
                <button
                  type="button"
                  onClick={() => overlay.setAddPinMode((v) => !v)}
                  aria-pressed={overlay.addPinMode}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-7',
                    overlay.addPinMode
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted',
                  )}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{overlay.addPinMode ? t('bpm:overlay.addPinActive') : t('bpm:overlay.addPin')}</span>
                </button>
              )}
            </div>

            {overlay.canvasMode === 'overlay' ? (
              <BpmOverlayCanvas
                overlayImage={overlay.overlayImage}
                pins={overlayPins}
                selectedPinId={selection.selectedNode?.id ?? null}
                addPinMode={overlay.addPinMode}
                readOnly={state.isLocked}
                onPinClick={selection.openPropertiesForNode}
                onPlacePin={overlay.handlePlacePin}
              />
            ) : (
            <BPMCanvas
              nodes={graph.nodes}
              edges={graph.edges}
              globalScale={state.globalScale}
              isLocked={state.isLocked}
              isTouchReadOnly={selection.isTouchReadOnly}
              isMobileView={selection.isMobileView}
              alignmentLines={guides.alignmentLines}
              nodeTypes={bpmNodeTypes}
              edgeTypes={bpmEdgeTypes}
              selectedNode={selection.selectedNode}
              selectedEdge={selection.selectedEdge}
              unmappedControls={state.unmappedControls}
              subProcess={subProcess}
              setNodes={graph.setNodes}
              setEdges={graph.setEdges}
              setDirty={editor.setDirty}
              pushState={graph.pushState}
              onInit={(instance) => view.setRfInstance(instance)}
              onNodesChange={graph.onNodesChange}
              onEdgesChange={graph.onEdgesChange}
              onNodesDelete={editor.handleNodesDelete}
              onEdgesDelete={handlers.onEdgesDelete}
              onNodeDrag={guides.handleNodeDrag}
              onNodeDragStop={guides.handleNodeDragStop}
              onDragOver={handlers.onDragOver}
              onDrop={handlers.onDrop}
              onSelectNode={selection.selectNode}
              onSelectEdge={selection.selectEdge}
              onClearSelection={selection.clearSelection}
              onOpenProperties={selection.openPropertiesForNode}
              onInspectMobile={(id) => selection.setMobileInspectId(id)}
              onToggleLock={ops.toggleNodeLock}
              onUpdateEdgeLabel={selection.handleUpdateEdgeLabel}
              onUpdateEdgeRouting={selection.handleUpdateEdgeRouting}
              onDeleteSelected={selection.handleDeleteSelected}
              onCreateStartNode={ops.createStartNode}
              onCreateEndNode={ops.createEndNode}
              onCreateActivityNode={ops.createActivityNode}
              onCreateSwimlane={ops.createSwimlane}
            />
            )}
          </div>
        )}

        <RegulatoryPropertySheet
          selectedNode={selection.editingNode ?? selection.selectedNode ?? null}
          isOpen={!!selection.editingNode}
          onClose={() => selection.setEditingNodeId(null)}
          onUpdateNodeData={ops.updateNodeData}
          onDeleteNode={selection.handleDeleteNode}
          onSave={persistence.handleSave}
          isSaving={persistence.saveMutation.isPending}
          isDirty={state.isDirty}
          isLocked={state.isLocked}
          bpmProcessId={state.bpmProcess?.id}
          nodes={graph.nodes}
          suggestionBase={{
            glCode: currentGL ?? '',
            glDesc: editor.suggestionGlDesc,
            bpmName: state.bpmProcess?.name ?? subProcess,
          }}
        />

        {/* Mobile read-only node inspector (bottom sheet; opens on mobile tap only) */}
        <BPMNodeInspectSheet node={selection.mobileInspectNode} onClose={() => selection.setMobileInspectId(null)} />
      </div>

      <BPMCanvasExportOverlay isExporting={view.isExporting} />

      {/* --- Import Method Choice Dialog (OCR vs As-Is Image) --- */}
      <BpmImportMethodDialog
        open={overlay.isImportDialogOpen}
        onOpenChange={overlay.setIsImportDialogOpen}
        onSelectOcr={() => view.setIsOcrDialogOpen(true)}
        onSelectAsIsImage={overlay.handleUploadAsIsImage}
        isUploading={overlay.isUploadingOverlay}
      />

      {/* --- OCR Diagram Import & Review Dialog --- */}
      <BPMOcrModal
        isOpen={view.isOcrDialogOpen}
        onClose={() => view.setIsOcrDialogOpen(false)}
        onApply={handlers.handleApplyOcr}
        nodeTypes={bpmNodeTypes}
        edgeTypes={bpmEdgeTypes}
        isDirty={state.isDirty}
        hasExistingNodes={graph.nodes.length > 0}
      />

      {/* --- RCM Spreadsheet Import & BPM Auto-Link Dialog --- */}
      <RCMImportWizardModal
        isOpen={view.isRcmImportDialogOpen}
        onClose={() => view.setIsRcmImportDialogOpen(false)}
        diagramId={diagramId}
        bpmProcessId={state.bpmProcess?.id}
        subProcessName={subProcess}
        workingYear={workingYear}
        bpmNodes={graph.nodes.map((n) => ({
          id: n.id,
          label: n.data?.label || n.id,
          type: n.type || 'activity',
          stepRef: n.data?.stepRef,
        }))}
        onSuccess={() => {
          persistence.handleSave();
        }}
        onAddBpmNode={(nodeLabel) => {
          ops.createActivityNode(nodeLabel);
          return graph.nodes[graph.nodes.length - 1]?.id || String(Date.now());
        }}
      />
    </div>
  );
}
