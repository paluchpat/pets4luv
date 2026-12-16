# Release workflow

1. **Test locally.** Run the relevant checks and try the changed pages.
2. **Push to `staging`.** Vercel builds a protected Preview deployment using the staging database and photo store.
3. **Review the [staging site](https://pets4luv-git-staging-pat-s-cats.vercel.app/).** Check the exact deployment you plan to release. Repeat the checks if you push more changes.
4. **Promote after approval.** In Vercel **Deployments**, open that Preview deployment’s menu and choose **Promote to Production**. Leave **Use project's Ignore Build Step** unchecked so the manual build can run. Confirm the promotion, wait for the deployment to show **Current**, and check the live pages that changed. [Vercel Preview promotion guide](https://vercel.com/docs/deployments/promote-preview-to-production)

Vercel rebuilds the same reviewed source with Production settings when you promote a Preview. The live site uses the production database and photo store. Direct promotion works independently of `main`. If `main` is updated later to mirror the release, use the deployed commit rather than the current tip of `staging`.

## CMS content

Publishing in staging updates the staging CMS only. Publishing in the production CMS updates the live site without a Git push. If a release depends on CMS content, publish the approved content and its photos in Production as a separate step.

## First launch and releases that need a production review

The first launch requires a separately approved DNS cutover. Use the website records shown in Vercel’s Domains settings. Keep Stablerack’s nameservers and mail routing records. Review SPF with Stablerack because the current policy includes the web address through its `a` mechanism. After cutover, check HTTPS, apex and `www` routing, the sitemap, legacy redirects, and incoming and outgoing mail. [Vercel custom domain guide](https://vercel.com/docs/domains/set-up-custom-domain)

For a release that needs testing against production settings before it goes live, create a protected candidate with `vercel deploy --prod --skip-domain` from the approved source and promote that exact deployment after review. Keep automatic domain assignment off. Review the [production security checklist](../README.md#production-security-checklist) for changes to the database schema or media. [Vercel staged production build guide](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment)

If code needs to be rolled back, use Vercel Instant Rollback to switch back to a known-good production deployment when one exists. Database and media changes have separate recovery steps. [Vercel rollback guide](https://vercel.com/docs/deployments/promoting-a-deployment#instant-rollback)
