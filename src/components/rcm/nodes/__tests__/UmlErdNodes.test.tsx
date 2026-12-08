import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UmlErdShapeNode } from '../UmlErdNodes';

vi.mock('reactflow', () => ({
  Handle: ({ id, position }: { id: string; position: string }) => (
    <div data-testid={`handle-${id}`} data-position={position} />
  ),
  Position: {
    Top: 'top',
    Right: 'right',
    Bottom: 'bottom',
    Left: 'left',
  },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback || key,
  }),
}));

const UML_ERD_TYPES = [
  'uml-actor',
  'uml-use-case',
  'uml-class',
  'uml-lifeline',
  'uml-state',
  'erd-entity',
  'erd-weak-entity',
  'erd-attribute',
  'erd-relationship',
  'erd-table',
] as const;

describe('UmlErdShapeNode', () => {
  it.each(UML_ERD_TYPES)('renders %s with label and eight connection handles', (type) => {
    const { container } = render(
      <UmlErdShapeNode
        id={`node-${type}`}
        type={type}
        selected={false}
        zIndex={1}
        isConnectable={true}
        xPos={0}
        yPos={0}
        dragging={false}
        data={{
          label: `Test ${type}`,
        }}
      />,
    );

    expect(screen.getByText(`Test ${type}`)).toBeInTheDocument();
    expect(container.querySelector('.group')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^handle-/).length).toBeGreaterThanOrEqual(8);
  });
});
