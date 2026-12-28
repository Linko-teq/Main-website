-- Standalone manual tutorials have no workbook. NULLs remain distinct
-- under the existing (week_start, workbook_id) unique constraint.
alter table public.workbook_tutorial_drafts alter column workbook_id drop not null;
