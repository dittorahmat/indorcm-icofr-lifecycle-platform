import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { BPMShapePalette } from '../BPMShapePalette';
import { strictT } from '../../../../test/mock-i18n';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: strictT }),
}));

vi.mock('reactflow', () => ({
  Panel: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div data-testid="rf-panel" className={className}>
      {children}
    </div>
  ),
}));

describe('BPMShapePalette (#260 Collapsible Categorized Shape Palette & Library Toggle)', () => {
  const defaultProps = {
    subProcess: 'Order to Cash',
    isLocked: false,
    onCreateStartNode: vi.fn(),
    onCreateEndNode: vi.fn(),
    onCreateActivityNode: vi.fn(),
    onCreateSwimlane: vi.fn(),
    unmappedControls: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders ICOFR category open by default with all original shapes including Swimlane', () => {
    render(<BPMShapePalette {...defaultProps} />);

    // ICOFR category header is visible
    expect(screen.getByRole('button', { name: /editor\.palette\.categories\.icofr/i })).toBeInTheDocument();

    // Swimlane button is visible and triggers onCreateSwimlane
    const swimlaneBtn = screen.getByTitle('editor.swimlane.add');
    expect(swimlaneBtn).toBeInTheDocument();
    fireEvent.click(swimlaneBtn);
    expect(defaultProps.onCreateSwimlane).toHaveBeenCalledTimes(1);

    // Original activity shape is visible and triggers onCreateActivityNode('activity')
    const activityBtn = screen.getByTitle('bpm:editor.nodes.activity');
    expect(activityBtn).toBeInTheDocument();
    fireEvent.click(activityBtn);
    expect(defaultProps.onCreateActivityNode).toHaveBeenCalledWith('activity');
  });

  it('collapses and expands a category when its header is clicked', () => {
    render(<BPMShapePalette {...defaultProps} />);

    const icofrHeader = screen.getByRole('button', { name: /editor\.palette\.categories\.icofr/i });
    expect(screen.getByTitle('editor.swimlane.add')).toBeInTheDocument();

    // Collapse ICOFR
    fireEvent.click(icofrHeader);
    expect(screen.queryByTitle('editor.swimlane.add')).not.toBeInTheDocument();

    // Expand ICOFR
    fireEvent.click(icofrHeader);
    expect(screen.getByTitle('editor.swimlane.add')).toBeInTheDocument();
  });

  it('opens Libraries / More Shapes popover and toggles visibility of additional categories', () => {
    render(<BPMShapePalette {...defaultProps} />);

    // GENERAL is not visible by default
    expect(screen.queryByRole('button', { name: /editor\.palette\.categories\.general/i })).not.toBeInTheDocument();

    // Click Libraries / More Shapes button
    const librariesBtn = screen.getByRole('button', { name: /editor\.palette\.libraries/i });
    fireEvent.click(librariesBtn);

    // Toggle GENERAL library on
    const generalCheckbox = screen.getByLabelText('editor.palette.categories.general');
    fireEvent.click(generalCheckbox);

    // GENERAL category header now appears in the palette
    expect(screen.getByRole('button', { name: /editor\.palette\.categories\.general/i })).toBeInTheDocument();
  });

  it('populates FLOWCHART category with all 8 flowchart shapes when enabled', () => {
    render(<BPMShapePalette {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /editor\.palette\.libraries/i }));
    fireEvent.click(screen.getByLabelText('editor.palette.categories.flowchart'));

    const expectedFlowchartTitles = [
      'bpm:editor.nodes.activity',
      'bpm:editor.nodes.decision',
      'bpm:editor.nodes.data',
      'bpm:editor.nodes.document',
      'bpm:editor.nodes.predefinedProcess',
      'bpm:editor.nodes.terminator',
      'bpm:editor.nodes.delay',
      'bpm:editor.nodes.reference',
    ];

    for (const title of expectedFlowchartTitles) {
      expect(screen.getAllByTitle(title).length).toBeGreaterThanOrEqual(1);
    }

    fireEvent.click(screen.getByTitle('bpm:editor.nodes.terminator'));
    expect(defaultProps.onCreateActivityNode).toHaveBeenCalledWith('terminator');
  });

  it('populates BPMN category with all 10 BPMN 2.0 shapes when enabled', () => {
    render(<BPMShapePalette {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /editor\.palette\.libraries/i }));
    fireEvent.click(screen.getByLabelText('editor.palette.categories.bpmn'));

    const expectedBpmnTitles = [
      'bpm:editor.nodes.bpmnStartEvent',
      'bpm:editor.nodes.bpmnIntermediateEvent',
      'bpm:editor.nodes.bpmnEndEvent',
      'bpm:editor.nodes.bpmnTask',
      'bpm:editor.nodes.bpmnExclusiveGateway',
      'bpm:editor.nodes.bpmnParallelGateway',
      'bpm:editor.nodes.bpmnInclusiveGateway',
      'bpm:editor.nodes.bpmnDataObject',
      'bpm:editor.nodes.bpmnDataStore',
      'bpm:editor.nodes.bpmnAnnotation',
    ];

    for (const title of expectedBpmnTitles) {
      expect(screen.getByTitle(title)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByTitle('bpm:editor.nodes.bpmnStartEvent'));
    expect(defaultProps.onCreateActivityNode).toHaveBeenCalledWith('bpmn-start-event');

    fireEvent.click(screen.getByTitle('bpm:editor.nodes.bpmnExclusiveGateway'));
    expect(defaultProps.onCreateActivityNode).toHaveBeenCalledWith('bpmn-exclusive-gateway');
  });

  it('populates GENERAL, MISC, and ADVANCED categories with shapes when enabled', () => {
    const onCreateActivityNode = vi.fn();
    render(<BPMShapePalette {...defaultProps} onCreateActivityNode={onCreateActivityNode} />);

    fireEvent.click(screen.getByRole('button', { name: /editor\.palette\.libraries/i }));
    fireEvent.click(screen.getByLabelText('editor.palette.categories.general'));
    fireEvent.click(screen.getByLabelText('editor.palette.categories.misc'));
    fireEvent.click(screen.getByLabelText('editor.palette.categories.advanced'));

    expect(screen.getByTitle('bpm:editor.nodes.rectangle')).toBeInTheDocument();
    expect(screen.getByTitle('bpm:editor.nodes.callout')).toBeInTheDocument();
    expect(screen.getByTitle('bpm:editor.nodes.blockArrow')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('bpm:editor.nodes.rectangle'));
    expect(onCreateActivityNode).toHaveBeenCalledWith('rectangle');
  });
});
