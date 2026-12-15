import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ZeusAvatar3D } from '@/components/ZeusAvatar3D';

describe('ZeusAvatar3D', () => {
  it('exposes the thinking expression accessibly', () => {
    render(<ZeusAvatar3D mood="thinking" name="Zeux" />);
    expect(screen.getByRole('img', { name: /Zeux, en pleine réflexion/i })).toHaveClass('zeus-avatar-webgl--thinking');
  });

  it('activates the WebGL speaking state while Zeus talks', () => {
    const { container } = render(<ZeusAvatar3D mood="calm" speaking name="Zeux" />);
    expect(screen.getByRole('img', { name: /Zeux, en train de parler/i })).toHaveClass('zeus-avatar-webgl--speaking');
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('renders the firm expression after abuse', () => {
    render(<ZeusAvatar3D mood="annoyed" name="Zeux" />);
    expect(screen.getByRole('img', { name: /Zeux, pose une limite/i })).toHaveClass('zeus-avatar-webgl--annoyed');
  });
});
