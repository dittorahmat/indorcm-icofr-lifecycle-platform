import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderBpmNode } from '@/test/render-bpm-node';
import { bpmNodeTypes } from '../../editor/bpm-canvas-types';

const BPMN_AND_TERMINATOR_TYPES = [
  'terminator',
  'bpmn-start-event',
  'bpmn-intermediate-event',
  'bpmn-end-event',
  'bpmn-task',
  'bpmn-exclusive-gateway',
  'bpmn-parallel-gateway',
  'bpmn-inclusive-gateway',
  'bpmn-data-object',
  'bpmn-data-store',
  'bpmn-annotation',
] as const;

describe('BpmnNodes & TerminatorNode', () => {
  it.each(BPMN_AND_TERMINATOR_TYPES)('renders %s with group class and label', (type) => {
    const Component = bpmNodeTypes[type];
    expect(Component).toBeDefined();
    const { container, getByText } = renderBpmNode(
      <Component
        id={`node-${type}`}
        type={type}
        data={{ label: `Label ${type}` }}
        selected={false}
        zIndex={0}
        isConnectable={true}
        xPos={0}
        yPos={0}
        dragging={false}
      />,
    );
    expect(container.querySelector('.group')).not.toBeNull();
    expect(getByText(`Label ${type}`)).toBeInTheDocument();
  });
});
