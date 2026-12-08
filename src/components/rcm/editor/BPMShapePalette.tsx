import React, { useState } from 'react';
import { Panel } from 'reactflow';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronDown, ChevronLeft, ChevronRight, Columns, GripVertical, Layers, Palette, PlayCircle, RefreshCw, StopCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { nodeLabelKeyOf } from '@shared/bpm-node-registry';
import type { BpmNodeType } from '@shared/bpm-node-types';

/**
 * The shapes the palette offers, in draw order. Each button's tooltip is the
 * node's own label from the node-type registry, so a tooltip can no longer name
 * a different shape than the button creates.
 */
const PALETTE_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'activity', icon: <rect x="2" y="5" width="20" height="14" /> },
  { type: 'alternate-process', icon: <rect x="2" y="5" width="20" height="14" rx="4" ry="4" /> },
  { type: 'decision', icon: <path d="M12 2 L22 12 L12 22 L2 12 Z" /> },
  { type: 'data', icon: <path d="M5 5 L22 5 L19 19 L2 19 Z" /> },
  { type: 'predefined-process', icon: <><rect x="2" y="5" width="20" height="14" /><line x1="6" y1="5" x2="6" y2="19" /><line x1="18" y1="5" x2="18" y2="19" /></> },
  { type: 'internal-storage', icon: <><rect x="2" y="5" width="20" height="14" /><line x1="6" y1="5" x2="6" y2="19" /><line x1="2" y1="9" x2="22" y2="9" /></> },
  { type: 'document', icon: <path d="M2 4 L22 4 L22 16 Q18 20 15 16 T8 16 T2 16 Z" /> },
  { type: 'multi-document', icon: <><path d="M5 2 L21 2 L21 11 Q18 14 16 11 T11 11 T5 11 Z" stroke="#94a3b8" /><path d="M3 5 L19 5 L19 14 Q16 17 14 14 T9 14 T3 14 Z" stroke="#64748b" /><path d="M1 8 L17 8 L17 17 Q14 20 12 17 T7 17 T1 17 Z" /></> },
  { type: 'preparation', icon: <path d="M6 5 L18 5 L22 12 L18 19 L6 19 L2 12 Z" /> },
  { type: 'manual-input', icon: <path d="M2 8 L22 4 L22 19 L2 19 Z" /> },
  { type: 'manual-operation', icon: <path d="M2 5 L22 5 L18 19 L6 19 Z" /> },
  { type: 'reference', icon: <circle cx="12" cy="12" r="8" /> },
  { type: 'off-page-ref', icon: <path d="M2 4 L22 4 L22 13 L12 20 L2 13 Z" /> },
  { type: 'card', icon: <path d="M6 5 L22 5 L22 19 L2 19 L2 9 Z" /> },
  { type: 'punched-tape', icon: <path d="M2 7 Q7 4 12 7 T22 7 L22 17 Q17 20 12 17 T2 17 Z" /> },
  { type: 'summing-junction', icon: <><circle cx="12" cy="12" r="8" /><line x1="6.5" y1="6.5" x2="17.5" y2="17.5" /><line x1="6.5" y1="17.5" x2="17.5" y2="6.5" /></> },
  { type: 'or', icon: <><circle cx="12" cy="12" r="8" /><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></> },
  { type: 'collate', icon: <path d="M4 5 L20 5 L4 19 L20 19 Z" /> },
  { type: 'sort', icon: <><path d="M4 5 L20 5 L4 19 L20 19 Z" /><line x1="4" y1="12" x2="20" y2="12" /></> },
  { type: 'extract', icon: <path d="M12 4 L21 19 L3 19 Z" /> },
  { type: 'merge', icon: <path d="M3 5 L21 5 L12 20 Z" /> },
  { type: 'stored-data', icon: <><path d="M4 5 L17 5 A 3 7 0 0 1 17 19 L4 19 A 3 7 0 0 1 4 5 Z" /><path d="M4 5 A 3 7 0 0 0 4 19" /></> },
  { type: 'delay', icon: <path d="M3 5 L13 5 A 7 7 0 0 1 13 19 L3 19 Z" /> },
  { type: 'sequential-access', icon: <><circle cx="10" cy="11" r="6" /><line x1="10" y1="17" x2="20" y2="17" /></> },
  { type: 'direct-access', icon: <><path d="M2 5 L16 5 A 3 7 0 0 1 16 19 L2 19 A 3 7 0 0 1 2 5 Z" /><ellipse cx="16" cy="12" rx="3" ry="7" /></> },
  { type: 'display', icon: <path d="M18 5 L4 5 L2 12 L4 19 L18 19 Z" /> },
  { type: 'loop-limit', icon: <path d="M5 5 L19 5 L22 9 L22 19 L2 19 L2 9 Z" /> },
  { type: 'annotation', icon: <path d="M12 4 L4 4 L4 20 L12 20" strokeDasharray="2 2" /> },
  { type: 'automated-activity', icon: <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />, accent: true },
  { type: 'archive', icon: <path d="M2 5 L22 5 L12 20 Z" /> },
  { type: 'data-media', icon: <><ellipse cx="12" cy="7" rx="8" ry="3" /><path d="M4 7 L4 17 A 8 3 0 0 0 20 17 L20 7" /></>, accent: true },
];

const DEFAULT_SHAPE_CLASS = 'h-9 w-9 rounded-lg hover:bg-slate-50 border-slate-100 bg-white text-slate-600 hover:text-slate-800';
const ACCENT_SHAPE_CLASS = 'h-9 w-9 rounded-lg bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700';

export type ShapeCategoryId = 'icofr' | 'general' | 'misc' | 'advanced' | 'flowchart' | 'bpmn' | 'uml' | 'erd';

interface ShapeCategory {
  id: ShapeCategoryId;
  labelKey: string;
  shapes: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[];
  includeSwimlane?: boolean;
}

const FLOWCHART_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'activity', icon: <rect x="2" y="5" width="20" height="14" /> },
  { type: 'decision', icon: <path d="M12 2 L22 12 L12 22 L2 12 Z" /> },
  { type: 'data', icon: <path d="M5 5 L22 5 L19 19 L2 19 Z" /> },
  { type: 'document', icon: <path d="M2 4 L22 4 L22 16 Q18 20 15 16 T8 16 T2 16 Z" /> },
  { type: 'predefined-process', icon: <><rect x="2" y="5" width="20" height="14" /><line x1="6" y1="5" x2="6" y2="19" /><line x1="18" y1="5" x2="18" y2="19" /></> },
  { type: 'terminator', icon: <rect x="2" y="6" width="20" height="12" rx="6" ry="6" /> },
  { type: 'delay', icon: <path d="M3 5 L13 5 A 7 7 0 0 1 13 19 L3 19 Z" /> },
  { type: 'reference', icon: <circle cx="12" cy="12" r="8" /> },
];

const BPMN_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'bpmn-start-event', icon: <circle cx="12" cy="12" r="8" /> },
  { type: 'bpmn-intermediate-event', icon: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="5" /></> },
  { type: 'bpmn-end-event', icon: <circle cx="12" cy="12" r="8" strokeWidth="3" /> },
  { type: 'bpmn-task', icon: <rect x="2" y="5" width="20" height="14" rx="3" ry="3" /> },
  { type: 'bpmn-exclusive-gateway', icon: <><path d="M12 2 L22 12 L12 22 L2 12 Z" /><line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" /></> },
  { type: 'bpmn-parallel-gateway', icon: <><path d="M12 2 L22 12 L12 22 L2 12 Z" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></> },
  { type: 'bpmn-inclusive-gateway', icon: <><path d="M12 2 L22 12 L12 22 L2 12 Z" /><circle cx="12" cy="12" r="4" /></> },
  { type: 'bpmn-data-object', icon: <><path d="M5 3 L15 3 L19 7 L19 21 L5 21 Z" /><path d="M15 3 L15 7 L19 7" /></> },
  { type: 'bpmn-data-store', icon: <><ellipse cx="12" cy="7" rx="7" ry="3" /><path d="M5 7 L5 17 A 7 3 0 0 0 19 17 L19 7" /></> },
  { type: 'bpmn-annotation', icon: <path d="M14 4 L6 4 L6 20 L14 20" /> },
];

const GENERAL_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'rectangle', icon: <rect x="2" y="5" width="20" height="14" /> },
  { type: 'rounded-rect', icon: <rect x="2" y="5" width="20" height="14" rx="4" ry="4" /> },
  { type: 'ellipse', icon: <ellipse cx="12" cy="12" rx="9" ry="6" /> },
  { type: 'text', icon: <><line x1="5" y1="6" x2="19" y2="6" /><line x1="12" y1="6" x2="12" y2="18" /></> },
  { type: 'container', icon: <><rect x="2" y="4" width="20" height="16" rx="2" /><line x1="2" y1="9" x2="22" y2="9" /></> },
  { type: 'line-arrow', icon: <><line x1="3" y1="12" x2="18" y2="12" /><polyline points="14,8 19,12 14,16" /></> },
];

const MISC_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'callout', icon: <path d="M3 4 H21 V15 H10 L6 20 L7 15 H3 Z" /> },
  { type: 'cylinder', icon: <><ellipse cx="12" cy="6" rx="7" ry="2.5" /><path d="M5 6 V18 A7 2.5 0 0 0 19 18 V6" /></> },
  { type: 'cloud', icon: <path d="M7 17 H17 A4 4 0 0 0 18 9 A5 5 0 0 0 8 7 A4 4 0 0 0 7 17 Z" /> },
  { type: 'star', icon: <polygon points="12,3 14.5,9 21,9 16,13 18,20 12,16 6,20 8,13 3,9 9.5,9" /> },
  { type: 'banner', icon: <path d="M3 6 H21 L18 12 L21 18 H3 L6 12 Z" /> },
];

const ADVANCED_SHAPES: { type: BpmNodeType; icon: React.ReactNode; accent?: boolean }[] = [
  { type: 'block-arrow', icon: <polygon points="3,9 14,9 14,5 21,12 14,19 14,15 3,15" /> },
  { type: 'table-item', icon: <><rect x="3" y="4" width="18" height="16" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="14" x2="21" y2="14" /></> },
  { type: 'subprocess-container', icon: <><rect x="2" y="4" width="20" height="16" rx="2" strokeDasharray="3 2" /><rect x="9" y="14" width="6" height="4" /></> },
];

const UML_SHAPES: { type: BpmNodeType; icon: React.ReactNode }[] = [
  { type: 'uml-actor', icon: <><circle cx="12" cy="5" r="3" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="7" y1="11" x2="17" y2="11" /><line x1="12" y1="16" x2="8" y2="22" /><line x1="12" y1="16" x2="16" y2="22" /></> },
  { type: 'uml-use-case', icon: <ellipse cx="12" cy="12" rx="10" ry="6" /> },
  { type: 'uml-class', icon: <><rect x="3" y="4" width="18" height="16" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="14" x2="21" y2="14" /></> },
  { type: 'uml-lifeline', icon: <><rect x="6" y="3" width="12" height="6" /><line x1="12" y1="9" x2="12" y2="21" strokeDasharray="3 2" /></> },
  { type: 'uml-state', icon: <rect x="3" y="6" width="18" height="12" rx="5" ry="5" /> },
];

const ERD_SHAPES: { type: BpmNodeType; icon: React.ReactNode }[] = [
  { type: 'erd-entity', icon: <rect x="3" y="6" width="18" height="12" /> },
  { type: 'erd-weak-entity', icon: <><rect x="2" y="5" width="20" height="14" /><rect x="5" y="8" width="14" height="8" /></> },
  { type: 'erd-attribute', icon: <ellipse cx="12" cy="12" rx="9" ry="5" /> },
  { type: 'erd-relationship', icon: <path d="M12 3 L21 12 L12 21 L3 12 Z" /> },
  { type: 'erd-table', icon: <><rect x="3" y="4" width="18" height="16" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="9" x2="9" y2="20" /></> },
];

const SHAPE_CATEGORIES: ShapeCategory[] = [
  { id: 'icofr', labelKey: 'editor.palette.categories.icofr', shapes: PALETTE_SHAPES, includeSwimlane: true },
  { id: 'general', labelKey: 'editor.palette.categories.general', shapes: GENERAL_SHAPES },
  { id: 'misc', labelKey: 'editor.palette.categories.misc', shapes: MISC_SHAPES },
  { id: 'advanced', labelKey: 'editor.palette.categories.advanced', shapes: ADVANCED_SHAPES },
  { id: 'flowchart', labelKey: 'editor.palette.categories.flowchart', shapes: FLOWCHART_SHAPES },
  { id: 'bpmn', labelKey: 'editor.palette.categories.bpmn', shapes: BPMN_SHAPES },
  { id: 'uml', labelKey: 'editor.palette.categories.uml', shapes: UML_SHAPES },
  { id: 'erd', labelKey: 'editor.palette.categories.erd', shapes: ERD_SHAPES },
];

export interface BPMShapePaletteProps {
  subProcess: string;
  isLocked: boolean;
  onCreateStartNode: () => void;
  onCreateEndNode: () => void;
  onCreateActivityNode: (type: string) => void;
  onCreateSwimlane: () => void;
  unmappedControls: any[];
}

export const BPMShapePalette: React.FC<BPMShapePaletteProps> = ({
  subProcess,
  isLocked,
  onCreateStartNode,
  onCreateEndNode,
  onCreateActivityNode,
  onCreateSwimlane,
  unmappedControls,
}) => {
  const { t } = useTranslation(['bpm', 'rcm']);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [enabledCategories, setEnabledCategories] = useState<Record<ShapeCategoryId, boolean>>({
    icofr: true,
    general: false,
    misc: false,
    advanced: false,
    flowchart: false,
    bpmn: false,
    uml: false,
    erd: false,
  });
  const [openCategories, setOpenCategories] = useState<Record<ShapeCategoryId, boolean>>({
    icofr: true,
    general: true,
    misc: true,
    advanced: true,
    flowchart: true,
    bpmn: true,
    uml: true,
    erd: true,
  });
  const [isLibrariesOpen, setIsLibrariesOpen] = useState(false);

  const toggleCategoryOpen = (id: ShapeCategoryId) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCategoryEnabled = (id: ShapeCategoryId) => {
    setEnabledCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (isCollapsed) {
    return (
      <Panel position="top-left" className="m-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsCollapsed(false)}
          className="h-10 px-3 bg-white border border-slate-200 shadow-md rounded-lg gap-2 font-semibold text-xs text-slate-700 hover:bg-slate-50 transition-all"
          title={t('editor.actions.expandPalette')}
        >
          <Palette className="h-4 w-4 text-indigo-600" />
          <span className="hidden sm:inline">{t('modal.title')}</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        </Button>
      </Panel>
    );
  }

  return (
    <Panel position="top-left" className="bg-white p-5 rounded-lg border border-slate-200 shadow-lg flex flex-col gap-5 max-w-[280px] max-h-[85vh] overflow-y-auto scrollbar-thin transition-all">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-2">
        <div className="flex flex-col pr-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{t('modal.title')}</span>
          <span className="text-sm font-display font-bold text-slate-900 leading-tight truncate max-w-[180px]">{subProcess}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(true)}
          className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          title={t('editor.actions.collapsePalette')}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {!isLocked && (
        <div className="space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
              {t('editor.sections.flowControls')}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100 rounded-xl transition-all shadow-sm"
                title={t('editor.nodes.start')}
                onClick={onCreateStartNode}
              >
                <PlayCircle className="h-5 w-5 text-emerald-600" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 border-rose-200 bg-rose-50/50 hover:bg-rose-100 rounded-lg transition-colors shadow-sm"
                title={t('editor.nodes.end')}
                onClick={onCreateEndNode}
              >
                <StopCircle className="h-5 w-5 text-rose-600" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
              {t('editor.sections.processElements')}
            </p>
            <ScrollArea className="max-h-[240px] pr-2 border border-slate-100 rounded-lg p-2 bg-slate-50/50">
              <div className="space-y-2">
                {SHAPE_CATEGORIES.filter((cat) => enabledCategories[cat.id]).map((cat) => {
                  const isOpen = openCategories[cat.id];
                  return (
                    <div key={cat.id} className="rounded-md border border-slate-200/70 bg-white">
                      <button
                        type="button"
                        onClick={() => toggleCategoryOpen(cat.id)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-md transition-colors"
                      >
                        <span>{t(cat.labelKey)}</span>
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="p-2 pt-1 border-t border-slate-100">
                          {cat.shapes.length === 0 && !cat.includeSwimlane ? (
                            <p className="text-xs text-slate-400 py-2 text-center">
                              {t('editor.palette.emptyCategory')}
                            </p>
                          ) : (
                            <div className="grid grid-cols-4 gap-1.5">
                              {cat.shapes.map(({ type, icon, accent }) => (
                                <Button
                                  key={type}
                                  variant="outline"
                                  size="icon"
                                  className={cn(accent ? ACCENT_SHAPE_CLASS : DEFAULT_SHAPE_CLASS)}
                                  title={t(nodeLabelKeyOf(type))}
                                  onClick={() => onCreateActivityNode(type)}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                                    {icon}
                                  </svg>
                                </Button>
                              ))}
                              {cat.includeSwimlane && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9 rounded-lg bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
                                  title={t('editor.swimlane.add')}
                                  onClick={onCreateSwimlane}
                                >
                                  <Columns className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <div className="relative">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsLibrariesOpen((prev) => !prev)}
                className="w-full h-8 text-xs font-medium text-slate-600 justify-start gap-2 border-slate-200 hover:bg-slate-50"
              >
                <Layers className="h-3.5 w-3.5 text-indigo-600" />
                {t('editor.palette.libraries')}
              </Button>
              {isLibrariesOpen && (
                <div className="mt-1.5 p-2.5 rounded-lg border border-slate-200 bg-white shadow-md space-y-2">
                  <div className="border-b border-slate-100 pb-1.5">
                    <p className="text-xs font-bold text-slate-700">{t('editor.palette.librariesTitle')}</p>
                    <p className="text-xs text-slate-400">{t('editor.palette.librariesDesc')}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHAPE_CATEGORIES.map((cat) => {
                      const checkboxId = `palette-lib-${cat.id}`;
                      return (
                        <label
                          key={cat.id}
                          htmlFor={checkboxId}
                          className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer hover:bg-slate-50 px-1.5 py-1 rounded"
                        >
                          <input
                            id={checkboxId}
                            type="checkbox"
                            checked={enabledCategories[cat.id]}
                            onChange={() => toggleCategoryEnabled(cat.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="truncate">{t(cat.labelKey)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Migration Backlog Section */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest px-1 flex items-center gap-2">
              <RefreshCw className="h-3 w-3" /> {t('rcm:migration.backlog.title')}
            </p>
            <ScrollArea className="h-[120px] pr-2">
              <div className="space-y-2">
                {unmappedControls.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">{t('rcm:migration.backlog.empty')}</p>
                ) : (
                  unmappedControls.map((ctrl) => (
                    <div
                      key={ctrl.mappingId}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/reactflow', JSON.stringify(ctrl));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      className="p-2 rounded-lg bg-indigo-50/50 border border-indigo-100 text-xs font-bold text-indigo-700 flex items-center gap-2 cursor-grab active:cursor-grabbing hover:bg-indigo-100 transition-colors group"
                      title={ctrl.mappedControlDescription || ctrl.riskDescription}
                    >
                      <GripVertical className="h-3 w-3 text-indigo-300 group-hover:text-indigo-500 shrink-0" />
                      <span className="truncate">
                        [{ctrl.controlCode || 'N/A'}] {ctrl.mappedControlName || ctrl.riskDescription}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
            <p className="text-xs text-slate-400">{t('rcm:migration.backlog.drag_hint')}</p>
          </div>
        </div>
      )}
    </Panel>
  );
};
