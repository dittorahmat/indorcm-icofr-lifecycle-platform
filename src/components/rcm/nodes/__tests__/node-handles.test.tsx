import { describe, it, expect } from 'vitest';
import {
  renderBpmNode as renderNode,
  renderedHandleIds as handleIds,
  bpmNodeWrapperProps as wrapperProps,
} from '@/test/render-bpm-node';
import { ActivityNode, DecisionNode, StartEndNode } from '../ProcessNodes';

const activityData = { label: 'Kerja', role: 'Staf', isLocked: false };
const decisionData = { label: 'Setuju?', isLocked: false };

describe('node connection handles (canonical DOM coverage)', () => {
  it('activity exposes the full 8-point canonical set', () => {
    const { container } = renderNode(
      <ActivityNode id="a" type="activity" data={activityData} selected={false} {...wrapperProps} />,
    );
    const ids = handleIds(container);
    for (const id of [
      'top',
      'top-src',
      'left',
      'left-src',
      'right',
      'right-tgt',
      'bottom',
      'bottom-tgt',
      't-l',
      't-l-src',
      't-r',
      't-r-src',
      'b-l',
      'b-l-src',
      'b-r',
      'b-r-src',
    ]) {
      expect(ids).toContain(id);
    }
  });

  it('decision exposes canonical side pairs without floating corners, keeping no/yes', () => {
    const { container } = renderNode(
      <DecisionNode id="d" type="decision" data={decisionData} selected={false} {...wrapperProps} />,
    );
    const ids = handleIds(container);
    for (const id of [
      'top',
      'top-src',
      'left',
      'left-src',
      'right',
      'right-tgt',
      'bottom',
      'bottom-tgt',
      'no',
      'yes',
    ]) {
      expect(ids).toContain(id);
    }
    for (const id of ['t-l', 't-l-src', 't-r', 't-r-src', 'b-l', 'b-l-src', 'b-r', 'b-r-src']) {
      expect(ids).not.toContain(id);
    }
  });

  it('decision renders an SVG polygon inscribed in its viewBox (no rotate-45 overhang)', () => {
    const { container } = renderNode(
      <DecisionNode id="d" type="decision" data={decisionData} selected={false} {...wrapperProps} />,
    );
    const svg = container.querySelector('svg');
    const polygon = svg?.querySelector('polygon');
    expect(svg).not.toBeNull();
    expect(polygon).not.toBeNull();
    expect(container.querySelector('.rotate-45')).toBeNull();
    const [, , vbW, vbH] = (svg?.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
    const pts = (polygon?.getAttribute('points') ?? '')
      .trim()
      .split(/\s+/)
      .map((p) => p.split(',').map(Number));
    expect(pts.length).toBe(4);
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(vbW);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(vbH);
    }
  });

  it('start/end expose the canonical single id matching their direction', () => {
    const start = renderNode(
      <StartEndNode id="s" type="start" data={{ label: 'Mulai', type: 'start' }} selected={false} {...wrapperProps} />,
    );
    expect(handleIds(start.container)).toContain('bottom');
    start.unmount();
    const end = renderNode(
      <StartEndNode id="e" type="end" data={{ label: 'Selesai', type: 'end' }} selected={false} {...wrapperProps} />,
    );
    expect(handleIds(end.container)).toContain('top');
  });

  it('locked nodes render no 8-point handles', () => {
    const { container } = renderNode(
      <ActivityNode
        id="a"
        type="activity"
        data={{ ...activityData, isLocked: true }}
        selected={false}
        {...wrapperProps}
      />,
    );
    expect(handleIds(container)).toHaveLength(0);
  });

  it('nodes with EightConnectionHandles wrap in a group class to hide handles when idle', () => {
    const { container } = renderNode(
      <ActivityNode id="a" type="activity" data={activityData} selected={false} {...wrapperProps} />,
    );
    const groupElement = container.querySelector('.group');
    expect(groupElement).not.toBeNull();
  });
});
