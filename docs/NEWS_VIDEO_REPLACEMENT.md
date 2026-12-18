# Published technology-news video replacement

Owner-only workflow for a recorded video publication. A video already posted on a social network is not overwritten in place. Open the exact receipt or choose direct deletion, verify deletion, then approve and publish the replacement to the chosen destination. A direct request with an ambiguous outcome never unlocks publication; use manual confirmation only after verifying the original post is actually gone.

- Facebook: Page post delete requires the existing Page token, matching Page ownership and canonical post URL.
- LinkedIn: Posts API DELETE requires matching organization author and recorded post URN.
- Instagram: IG Media DELETE needs a Facebook User token with instagram_basic and instagram_manage_contents. Configure optional `META_INSTAGRAM_DELETE_USER_ACCESS_TOKEN` in the existing Supabase function secrets only if approved; do not disclose it. Page-only token is insufficient for this operation.
- YouTube: videos.delete requires a deletion-capable OAuth scope (youtube, youtube.force-ssl, or youtubepartner) and matching channel ID. An upload-only token cannot delete.
- Reddit: api/del requires edit permission; verify the existing Reddit author and community, and confirm deletion with a subsequent API read.
- All destinations: a manual-delete verification path is available when native permissions or canonical identifiers are unavailable. It is an explicit owner attestation, not a provider confirmation. Only recorded receipts with a known URL and confirmed/submitted status are eligible; in-flight or uncertain receipts must be reconciled first.

The database transaction archives the full prior receipt, removes only that destination's active video claim, and clears the exact matching video link on the existing website card. Other destination links, image publications, dates, and original files are preserved. Reddit tracks each community separately. New YouTube/Reddit receipts link to the existing website card if present; failure to write a link never retries publication. 

Deployment order after owner merge: apply `supabase/migrations/20261218114118_news_video_replacement.sql` to the existing Linkoteq Supabase project; redeploy `news-manual-publish` with its existing JWT verification and dependencies; verify Vercel production is on merged commit. The website refuses external deletion while the replacement-history schema is unavailable. Test with mocks and owner-confirmed real target only; never delete a real post just to test the feature.

Official endpoints: https://developers.google.com/youtube/data/reference/rest/v3/videos/delete ; https://developers.facebook.com/documentation/pages-api/posts.md ; https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-media/ ; https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api ; https://www.reddit.com/dev/api/#POST_api_del
