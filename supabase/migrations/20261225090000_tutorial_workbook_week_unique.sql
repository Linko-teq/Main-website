begin;
alter table public.workbook_tutorial_drafts add constraint workbook_tutorial_drafts_week_workbook_key unique (week_start, workbook_id);
alter table public.workbook_tutorial_drafts drop constraint workbook_tutorial_drafts_week_start_key;
commit;
