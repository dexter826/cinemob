## Why the change

This PR removes unreachable helpers and unused direct dependencies so the app and lockfile carry less dead code without changing the verified build output.

## Special things to note

- No runtime API or data-model changes.
- `web-push` remains declared in `.github/scripts/package.json` for the notification workflow.
- The repository has no test script, so verification uses `npm run build`, `npm run lint`, and `npm run format:check`.

## Change outline

Dead helpers and their dependency footprint are removed from the application package.

```diff
 src/
 ├── features/movies/utils/movie-utils.ts
-│   └── isWatchedMovie
 ├── features/profile/utils/profile-selectors.ts
-│   └── getProfileMovieTypeCounts
 └── shared/utils/tmdb.ts
-    └── getDisplayTitleForTMDB
 package.json
-└── unused direct dependencies
+└── dependencies used by the application build
 package-lock.json
-└── orphaned transitive packages
+└── lockfile entries reachable from declared dependencies
```

The verification flow covers typechecking, bundling, linting, and formatting.

```text
npm run build
  tsc --noEmit
  vite build
npm run lint
npm run format:check
```
