-- Optional per-frame image (path under the site's /public, or an absolute URL).
-- Frames without one fall back to their atmosphere gradient.
alter table public.frames
  add column if not exists image_url text
    check (image_url is null or image_url ~ '^(/|https://)');
