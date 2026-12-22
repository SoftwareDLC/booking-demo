# Working on this repository

A tiny appointment booking app and the graph that describes it. Keep both small.

1. **Read the graph before the code.** `npm run graph` loads it once. Then use
   `sdlc workspace find <words>` and `sdlc workspace show <id>`. To see what a change
   reaches, put the files you will edit in a list and run
   `sdlc workspace blast-radius --files-from <list>`.
2. **Plan the change in the graph first.** Edit the story's acceptance criteria and the
   nodes the change touches in `sdlc/`, then run `sdlc workspace commit --message "..."`.
3. **Then write the code.** Database changes are new files in `db/migrations/`; never edit
   one that has been applied. Routes stay thin, and rules live in `lib/bookings.ts`.
4. **Check it.** `npm test` and `npm run typecheck`.
5. **Save the graph with the code.** `npm run graph:save` copies `sdlc/` to `graph/`, which
   Git tracks. Commit it together with the code it describes.
