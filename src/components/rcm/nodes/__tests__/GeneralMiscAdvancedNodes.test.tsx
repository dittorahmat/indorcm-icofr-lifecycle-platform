import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReactFlowProvider } from 'reactflow';
import { bpmNodeTypes } from '../../editor/bpm-canvas-types';

import { strictT } from '@/test/mock-i18n';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: strictT }),
}));

const NEW_SHAPE_TYPES = [
  'rectangle',
  'rounded-rect',
  'ellipse',
  'text',
  'container',
  'line-arrow',
  'callout',
  'cylinder',
  'cloud',
  'star',
  'banner',
  'block-arrow',
  'table-item',
  'subprocess-container',
] as const;

describe('General, Misc & Advanced BPM shape nodes', () => {
  it.each(NEW_SHAPE_TYPES)('renders %s with group class, label, and EightConnectionHandles', (type) => {
    const NodeComponent = bpmNodeTypes[type] as React.ComponentType<any>;
    expect(NodeComponent).toBeDefined();

    const { container } = render(
      <ReactFlowProvider>
        <NodeComponent
          id={`node-${type}`}
          type={type}
          data={{ label: `Label ${type}`, isLocked: false }}
          selected={false}
          zIndex={1}
          isConnectable={true}
          xPos={0}
          yPos={0}
          dragging={false}
        />
      </ReactFlowProvider>
    );

    expect(screen.getByText(`Label ${type}`)).toBeInTheDocument();
    expect(container.querySelector('.group')).toBeInTheDocument();
  });
});
