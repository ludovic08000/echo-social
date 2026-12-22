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
    expect(container.querySelector('.zeus-avatar-webgl__mouth')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: true, intensity: 0.8 } }));
    });
    expect(avatar).toHaveAttribute('data-mouth-open', 'true');
    expect(avatar).toHaveStyle('--zeux-mouth: 0.8');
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
