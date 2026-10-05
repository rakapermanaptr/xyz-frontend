import type { ViewProps } from '../../../app/types';
import { ApprovalInbox } from '../../../pages/dashboard/ApprovalInbox';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { inboxSummary } from '../domain/approval';
import { useInboxRows } from './inbox-rows';

export function ApprovalInboxPage({ v }: ViewProps) {
  const { inbox, rows } = useInboxRows();
  const count = inbox.data?.meta.total ?? 0;
  return (
    <>
      <ErrorBanner error={inbox.error} />
      <ApprovalInbox
        v={{
          ...v,
          perluRows: rows,
          perluCount: count,
          perluSummary: inbox.data ? inboxSummary(inbox.data) : [],
          perluEmpty: !inbox.isLoading && count === 0,
          perluHasRows: count > 0,
        }}
      />
    </>
  );
}

