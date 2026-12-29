import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { strictT } from '@/test/mock-i18n';
import { BpmOverlayCanvas } from './BpmOverlayCanvas';

vi.mock('react-i18next', () => ({
  useTranslation: (ns?: string) => ({ t: strictT(ns) }),
}));

const sampleImage = {
  key: 'bpm-overlay/org-1/flow.png',
  url: '/api/bpm-diagrams/overlay-image?key=bpm-overlay%2Forg-1%2Fflow.png',
  width: 800,
  height: 600,
  contentType: 'image/png',
};

describe('BpmOverlayCanvas', () => {
  it('renders empty state when no overlayImage is provided', () => {
    render(<BpmOverlayCanvas overlayImage={null} pins={[]} />);
    expect(screen.getByText('No As-Is flowchart image uploaded yet.')).toBeInTheDocument();
  });

  it('renders background image and Control Pins and handles pin clicks', () => {
    const onPinClick = vi.fn();
    render(
      <BpmOverlayCanvas
        overlayImage={sampleImage}
        pins={[
          { id: 'pin-1', position: { x: 120, y: 80 }, data: { stepRef: '1.1', label: 'Review PO', controlCount: 1 } },
        ]}
        onPinClick={onPinClick}
      />,
    );

    expect(screen.getByAltText('As-Is Image')).toHaveAttribute('src', sampleImage.url);
    fireEvent.click(screen.getByRole('button', { name: 'Ref 1.1 Review PO (1)' }));
    expect(onPinClick).toHaveBeenCalledWith('pin-1');
  });

  it('calls onPlacePin in addPinMode when clicking canvas and ignores in readOnly mode', () => {
    const onPlacePin = vi.fn();
    const { rerender } = render(
      <BpmOverlayCanvas
        overlayImage={sampleImage}
        pins={[]}
        addPinMode
        onPlacePin={onPlacePin}
      />,
    );

    fireEvent.click(screen.getByAltText('As-Is Image'));
    expect(onPlacePin).toHaveBeenCalledTimes(1);

    rerender(
      <BpmOverlayCanvas
        overlayImage={sampleImage}
        pins={[]}
        addPinMode
        readOnly
        onPlacePin={onPlacePin}
      />,
    );
    fireEvent.click(screen.getByAltText('As-Is Image'));
    expect(onPlacePin).toHaveBeenCalledTimes(1);
  });
});
