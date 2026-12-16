# Release workflow

Use `staging` for day-to-day changes and `main` for the approved release source. Keep **Auto-assign Custom Production Domains** off in the Vercel project's **Settings → Environments → Production**. Promotion is a separate step after explicit launch approval.

| Environment | Source | Data | Access |
| --- | --- | --- | --- |
| [Staging](https://pets4luv-git-staging-pat-s-cats.vercel.app/) | Git branch `staging`, shown under **Preview** on Vercel Hobby | Staging Turso database and private photo store | Vercel sign-in. The CMS also requires Payload sign-in. |
| Production candidate | Exact approved commit on `main`, built in Vercel **Production** without domain assignment | Production database and photo store | Vercel sign-in on the unique review URL |
| Live site | The production candidate explicitly promoted in Vercel | Production database and photo store | Public site at `www.pets4luv.org` after DNS cutover |

## 1. Develop and review on staging

Make changes locally. Run the checks that cover the change and push the commit to `staging`. Vercel builds the branch and updates its staging URL. Review the Vercel deployment for the commit, then record the full Git SHA and what was verified. If code changes during review, review the updated commit before using it for production.

Payload content belongs to the environment where it was edited. Publishing on staging leaves production content alone. Once the site is live, publishing in the production CMS updates it without a Git push. Move approved content and its media between CMSes as a separate operation when needed.

## 2. Sync main and prepare a production candidate

Confirm automatic domain assignment is off and that the `main` branch can fast-forward to the reviewed commit. Use the SHA from the reviewed staging deployment, since the branch may have advanced since review.

```sh
(
  set -eu
  release_commit='<approved-staging-commit-sha>'
  git fetch origin
  release_commit=$(git rev-parse --verify "${release_commit}^{commit}")
  git merge-base --is-ancestor "$release_commit" origin/staging
  git merge-base --is-ancestor origin/main "$release_commit"
  git push origin "${release_commit}:refs/heads/main"
)
```

If `main` and the reviewed commit have diverged, reconcile them in staging and review the resulting commit before syncing `main`. A push to `main` may show a canceled build because of the project's ignored build step. Check the deployment status and use the manual path below if there is no ready production candidate for the approved SHA.

Reuse a ready, unpromoted production build if it already matches the reviewed SHA and release settings. Otherwise, use the linked checkout and Vercel CLI to deploy a clean archive of the commit on `origin/main`. The archive includes committed source only. Copy the project link so the build uses the existing Pets4Luv Production settings.

```sh
(
  set -eu
  git fetch origin main
  release_commit=$(git rev-parse --verify FETCH_HEAD)
  test "$release_commit" = '<approved-staging-commit-sha>'
  release_dir=$(mktemp -d)
  git archive --format=tar --output="$release_dir/source.tar" "$release_commit"
  mkdir -p "$release_dir/app/.vercel"
  tar -xf "$release_dir/source.tar" -C "$release_dir/app"
  cp .vercel/project.json "$release_dir/app/.vercel/project.json"
  vercel --cwd "$release_dir/app" deploy --prod --skip-domain --meta "launchCommit=$release_commit"
)
```

Record the deployment ID and unique review URL. In Vercel, verify the deployment is **Ready**, uses **Production**, and has no production domain assigned. Share that URL for release review. Use the production candidate for review because directly promoting a Vercel Preview deployment triggers a rebuild with Production settings. [Vercel deployment and promotion guide](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment)

## 3. Review the candidate

- Compare the homepage, animal listings and profiles, images, and edited pages with the approved changes.
- Verify CMS sign-in and the relevant editor workflow. Use staging for test publishes or other changes to content meant only for testing. The production candidate already uses production data.
- Check the adoption, volunteer, and donation links, along with redirects for legacy pages.
- Confirm `/sitemap.xml` lists only published site URLs using `https://www.pets4luv.org` and `robots.txt` points to it.
- For schema or media changes, verify the release's migration and recovery steps. See the [production security checklist](../README.md#production-security-checklist).

If code or build settings change after review, build and review a new production candidate.

## 4. Promote after launch approval

Once launch is explicitly approved, promote the exact reviewed production deployment ID or URL from the Vercel **Deployments** page or with `vercel promote <reviewed-deployment-id-or-url>`. Check that Vercel marks that deployment **Current** and shows the expected production domains. For launches after the initial DNS cutover, promotion sends live traffic to the reviewed build.

The initial DNS cutover is a separate, explicitly approved change. Use the records shown in the project's Vercel Domains settings. Keep Stablerack nameservers and mail routing records in place. Review SPF with Stablerack because the current policy includes the web address through its `a` mechanism. Save the current web records so they can be restored if needed. After cutover, verify HTTPS, apex and `www` routing, the sitemap, legacy redirects, and incoming and outgoing mail. [Vercel custom domain guide](https://vercel.com/docs/domains/set-up-custom-domain)

After any release, check the live homepage, a photo-heavy animal profile, relevant forms, and Vercel runtime errors. If an earlier known-good production deployment exists, Vercel Instant Rollback can restore its code and domain assignment. Database and media changes need their own recovery plan. [Vercel rollback guide](https://vercel.com/docs/deployments/promoting-a-deployment#instant-rollback)
