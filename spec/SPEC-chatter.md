# Spec: chatter — V1

## Objective
Internal collaboration: chatter feeds on records (deals, accounts, cases), @mentions, comments, and post sharing. Reps can follow records and see activity in their feed. Depends on record-graph (records), users, and actions (for @mention notifications).

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Chatter posts, comments, mentions, follows
- Reuses existing users + entity system

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0047_chatter.sql                     # chatter_posts, chatter_comments, chatter_mentions, chatter_follows
packages/db/src/repos/chatter.ts                            # post/comment/mention/follow CRUD
apps/server/src/chatter.ts                                  # CRUD + feed handlers
apps/server/src/pages.ts                                    # chatter feed HTML
apps/server/src/index.ts                                    # wire routes
spec/SPEC-chatter.md                                        # this file
```

## Code Style
- Chatter post: id, tenant_id, author_id, record_type, record_id, content, created_at, edited_at
- Chatter comment: id, post_id, author_id, content, created_at
- Chatter mention: id, post_id, mentioned_user_id
- Chatter follow: id, tenant_id, user_id, record_type, record_id
- Feed: posts for records a user follows, ordered by created_at desc
- @mention parsing: extract @username from content, create mention records
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/chatter/posts", async (req) => {
  const tenantId = req.ctx.tenantId;
  const { recordType, recordId, content } = req.body;
  // create post, parse @mentions, create mention records
});
app.get("/api/v1/chatter/feed", async (req) => {
  // posts from followed records, ordered by created_at desc
});
```

## Testing Strategy
- Vitest
- Unit: @mention parsing from content; feed ordering
- Integration: create post → appears in followers' feeds; @mention creates mention record; comment on post
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; @mentions create notification records; feed respects follows
- **Ask first:** @mention email notifications; file attachments on posts; record follow suggestions
- **Never:** Cross-tenant chatter; anonymous posts (author required)

## Success Criteria
1. Create chatter post on a record (deal/account/case)
2. Comment on a chatter post
3. @mention a user in a post (mention record created)
4. Follow/unfollow a record; feed shows followed records' posts
5. Feed ordered by most recent first
6. All existing tests pass

## Out of Scope (Deferred)
- Email notifications for @mentions
- File/image attachments on posts
- Hashtags (#topic)
- Chatter groups (public/private groups)

## Open Questions (resolved)
@mention parsing is simple regex (@username); email notifications deferred.