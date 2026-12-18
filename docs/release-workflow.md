# Release workflow

## Deploy to staging

1. Develop and review the changes locally. Run `./scripts/local.sh typecheck` and `./scripts/local.sh test` for application changes, then try the changed public pages and CMS workflows on the [local site](http://localhost:3000/).
2. Commit the changes and push to the `staging` branch with `git push origin staging`. In the [Vercel deployments list](https://vercel.com/pat-s-cats/pets4luv/deployments), find the **Preview** deployment for that commit and wait for **Ready**.
3. Open the [staging site](https://pets4luv-git-staging-pat-s-cats.vercel.app/) and sign in to Vercel. Review the public changes and any affected workflow in the [staging CMS](https://pets4luv-git-staging-pat-s-cats.vercel.app/admin). Staging uses its own Turso database and private Blob store.
4. Share the Preview deployment URL and commit SHA for approval. The staging branch URL follows the latest ready build, so use the deployment-specific URL for review. Review the new build again if another commit is pushed.

## Deploy to production

1. After approval, open the exact reviewed Preview deployment in Vercel and choose **Promote to Production**.
2. If the promotion dialog shows **Use project’s Ignore Build Step**, leave it unchecked. Confirm the promotion. Vercel rebuilds the approved source with Production environment variables, including the production database and photo store. [Vercel’s Preview promotion guide](https://vercel.com/docs/deployments/promote-preview-to-production)
3. Wait for the new deployment to be **Ready** and **Current** in Production. Open the affected pages at [www.pets4luv.org](https://www.pets4luv.org/) and verify the changes. If the release changes the CMS, check the affected editor screen and confirm the expected published content appears on the live site. In the CLI, `vercel inspect www.pets4luv.org --scope pat-s-cats` shows which deployment serves the live domain.

Keep **Auto-assign Custom Production Domains** off. The promotion is the explicit switch to the new production deployment. After verifying the live release, you can fast-forward `main` to record the deployed commit. A later documentation-only commit can be included after confirming that its application code matches the live release.

### Why the Ignored Build Step stays enabled

The project’s **Ignored Build Step** is `test "$VERCEL_ENV" = production`. It returns exit code 0 for production builds, so Vercel skips them by default. This lets us update `main` to record a release without starting another production build. A production build runs `prepare:cms`, which can change the production database schema even while the existing deployment serves the site. [Vercel’s Ignored Build Step guide](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step)

**Override the rule only when an approved release needs a build with Production settings.** In the promotion dialog, leave **Use project’s Ignore Build Step** unchecked for that build. If the dialog lacks that option, or when building a production candidate, use the one-time CLI override below. Keep the project-level rule enabled.

If a production deployment is **Canceled** and its logs show the ignore command, the previous deployment continues serving the site. Retry the approved Preview with the one-time override. Running `vercel promote <preview-deployment> --yes` on its own uses the project rule and can produce the same cancellation.

### Build a production candidate with the CLI

Use this path when the CLI is required or when a production build needs review before it serves live traffic. Start from a checkout linked to the Pets4Luv Vercel project. Set `approved_commit` to the SHA reviewed on staging. The commands package that commit in a temporary directory and set `ignoreCommand` to `exit 1` for this deployment. Vercel uses exit code 1 to proceed with the build. [Vercel’s per-deployment configuration](https://vercel.com/docs/project-configuration/vercel-json#ignorecommand) · [Vercel CLI deployment options](https://vercel.com/docs/cli/deploy#skip-domain)

```bash
(
  set -euo pipefail
  approved_commit="<approved staging commit SHA>"
  approved_commit=$(git rev-parse --verify "$approved_commit^{commit}")
  candidate_dir=$(mktemp -d /tmp/pets4luv-release.XXXXXXXX)
  trap 'rm -rf -- "$candidate_dir"' EXIT

  git archive "$approved_commit" | tar -x -C "$candidate_dir"
  test ! -e "$candidate_dir/vercel.json"
  printf '%s\n' '{"ignoreCommand":"exit 1"}' > "$candidate_dir/vercel.json"
  mkdir "$candidate_dir/.vercel"
  jq -e '{orgId, projectId} | select(.orgId and .projectId)' .vercel/project.json > "$candidate_dir/.vercel/project.json"

  cd "$candidate_dir"
  vercel deploy --prod --skip-domain --scope pat-s-cats --yes --archive=tgz --meta "reviewedCommit=$approved_commit"
)
```

`--skip-domain` keeps live traffic on the current deployment while the candidate builds. Verify the candidate is **Ready** in **Production** and review it at its protected deployment URL as needed. With production approval in place, run `vercel promote <production-candidate-id> --scope pat-s-cats --yes`. Then verify the live site as described above. [Vercel’s staged production build guide](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment)

## CMS content and rollback

Publishing in staging updates the staging CMS. For content-only changes, publish the approved content and photos in the [production CMS](https://www.pets4luv.org/admin). Those edits appear on the live site through Payload. For releases that change the CMS schema or media storage, review the [production security checklist](../README.md#production-security-checklist).

If a code release needs to be reversed, use Vercel **Instant Rollback** to switch to the previous working production deployment. Recover database and media changes separately when needed. [Vercel’s rollback guide](https://vercel.com/docs/deployments/promoting-a-deployment#instant-rollback)

## DNS cutovers

A DNS change is a separate, approved operation. Use the website records shown in Vercel’s **Domains** settings. Keep Stablerack’s nameservers and mail routing records when changing website DNS. Review SPF with Stablerack if it includes the website address through its `a` mechanism. After a cutover, check HTTPS, the bare-domain redirect to `www`, the sitemap, legacy redirects, and incoming and outgoing mail. [Vercel’s custom domain guide](https://vercel.com/docs/domains/set-up-custom-domain)
