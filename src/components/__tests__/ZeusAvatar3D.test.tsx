import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ZeusAvatar3D } from '@/components/ZeusAvatar3D';

describe('ZeusAvatar3D', () => {
  it('exposes the thinking expression accessibly', () => {
    render(<ZeusAvatar3D mood="thinking" name="Zeux" />);
    expect(screen.getByRole('img', { name: /Zeux, en pleine réflexion/i })).toHaveClass('zeus-avatar-webgl--thinking');
  });

  it('animates the mascot speaking state while Zeus talks', () => {
    const { container } = render(<ZeusAvatar3D mood="calm" speaking name="Zeux" />);
    const avatar = screen.getByRole('img', { name: /Zeux, .*en train de parler/i });
    expect(avatar).toHaveClass(
      'zeus-avatar-live3d',
      'zeus-avatar-webgl--speaking',
    );
    expect(container.querySelector('.zeux-creature')).toBeInTheDocument();
    expect(container.querySelector('.zeux-head')).toBeInTheDocument();
    const mouth = container.querySelector('.zeux-head .zeux-muzzle > .zeux-nose + svg.zeus-avatar-webgl__mouth');
    expect(mouth).toBeInTheDocument();
    const outline = () => mouth?.querySelector('path')?.getAttribute('d');
    const closed = outline();
    expect(closed).toBeTruthy();
    expect(avatar).toHaveAttribute('data-mouth-open', 'false');

    act(() => {
      window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: true, intensity: 0.8 } }));
    });
    expect(avatar).toHaveAttribute('data-mouth-open', 'true');
    const loud = outline();
    expect(loud).not.toEqual(closed);
    act(() => { window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: true, intensity: 0.2 } })); });
    expect(outline()).not.toEqual(loud);
    expect(outline()).not.toEqual(closed);
    act(() => { window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: false, intensity: 0.04 } })); });
    expect(outline()).toEqual(closed);
    expect(avatar).toHaveAttribute('data-mouth-open', 'false');
  });

  it('keeps the compact mouth attached and restores the correct resting expression after speech', () => {
    const { container, rerender } = render(<ZeusAvatar3D compact mood="joyful" speaking />);
    const mouth = container.querySelector('.zeux-muzzle > svg > path');
    const smile = mouth?.getAttribute('d');
    act(() => { window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: true, intensity: 1 } })); });
    expect(mouth?.getAttribute('d')).not.toBe(smile);
    rerender(<ZeusAvatar3D compact mood="joyful" />);
    expect(mouth?.getAttribute('d')).toBe(smile);
    rerender(<ZeusAvatar3D compact mood="annoyed" speaking />);
    expect(mouth?.getAttribute('d')).not.toBe(smile);
    expect(screen.getByRole('img')).toHaveAttribute('data-mouth-open', 'false');
  });

  it('renders the firm expression after abuse', () => {
    const { container } = render(<ZeusAvatar3D mood="annoyed" name="Zeux" />);
    expect(screen.getByRole('img', { name: /Zeux, pose une limite/i })).toHaveClass('zeus-avatar-webgl--annoyed');
    expect(container.querySelector('.zeux-brow--left')).toBeInTheDocument();
  });

  it('uses the vigilant guardian version while thinking', () => {
    const { container } = render(<ZeusAvatar3D mood="thinking" name="Zeux" />);
    expect(container.querySelector('.zeux-thought')).toBeInTheDocument();
  });
});
