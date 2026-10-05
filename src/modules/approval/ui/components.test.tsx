import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { allowedActions, type Actor, type ApprovableDoc } from '../../../shared/domain';
import { ApprovalActions, ApprovalHistory, RejectionNotice } from './components';

const doc = (status: ApprovableDoc['status']): ApprovableDoc => ({ type: 'PO', status, createdByName: 'Budi Santoso' });
const budi: Actor = { id: 'u1', name: 'Budi Santoso', role: 'data_entry' };
const andi: Actor = { id: 'u2', name: 'Andi Rahman', role: 'spv' };
const maria: Actor = { id: 'u3', name: 'Maria Lim', role: 'admin' };

function buttons() {
  return screen.queryAllByRole('button').map((b) => b.textContent);
}

describe('<ApprovalActions>', () => {
  it('shows exactly the buttons the policy allows', () => {
    const { rerender } = render(<ApprovalActions actions={allowedActions(doc('draft'), budi)} onAction={() => {}} />);
    expect(buttons()).toEqual(['Submit untuk Approval']);
    rerender(<ApprovalActions actions={allowedActions(doc('waiting_spv'), andi)} onAction={() => {}} approveLabel="Setujui (SPV)" />);
    expect(buttons()).toEqual(['Tolak', 'Setujui (SPV)']);
    rerender(<ApprovalActions actions={allowedActions(doc('waiting_spv'), maria)} onAction={() => {}} />);
    expect(buttons()).toEqual([]);
    rerender(<ApprovalActions actions={allowedActions(doc('rejected'), budi)} onAction={() => {}} />);
    expect(buttons()).toEqual(['Revisi & Resubmit']);
  });

  it('reports the clicked action and can be disabled while busy', async () => {
    const onAction = vi.fn();
    const { rerender } = render(<ApprovalActions actions={['approve', 'reject']} onAction={onAction} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tolak' }));
    expect(onAction).toHaveBeenCalledWith('reject');
    rerender(<ApprovalActions actions={['approve']} onAction={onAction} disabled />);
    expect(screen.getByRole('button', { name: 'Setujui' })).toBeDisabled();
  });
});

describe('<ApprovalHistory> / <RejectionNotice>', () => {
  it('renders entries, loading and empty states', () => {
    const { rerender } = render(<ApprovalHistory entries={[{ title: 'Disetujui', who: 'Andi (SPV)', when: '02 Okt 2026 · 10:30', tone: 'approve' }]} />);
    expect(screen.getByText('Disetujui')).toBeInTheDocument();
    expect(screen.getByText('Andi (SPV) · 02 Okt 2026 · 10:30')).toBeInTheDocument();
    rerender(<ApprovalHistory entries={[]} loading />);
    expect(screen.getByText('Memuat…')).toBeInTheDocument();
    rerender(<ApprovalHistory entries={[]} />);
    expect(screen.getByText('Belum ada aktivitas.')).toBeInTheDocument();
  });

  it('shows who rejected and why', () => {
    const { rerender, container } = render(<RejectionNotice rejection={{ note: 'Harga di atas kontrak', by: 'Andi (SPV)' }} />);
    expect(screen.getByText('Ditolak oleh Andi (SPV)')).toBeInTheDocument();
    expect(screen.getByText('Harga di atas kontrak')).toBeInTheDocument();
    rerender(<RejectionNotice rejection={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
