# Automatic Firebase deployment

## What runs

Every push to `main` in `Luckykumawat/Gather` triggers `.github/workflows/firebase-deploy.yml`. GitHub installs locked dependencies, runs the production build and all Firestore rules tests, then deploys Hosting, rules and index definitions to `golangi`. Failed checks prevent that release from deploying. The workflow can also be started manually on main from the Actions tab. Deploys are serialized and do not force index deletions.

Workflow status: https://github.com/Luckykumawat/Gather/actions/workflows/firebase-deploy.yml

Live site: https://golangi.web.app

## Authentication

GitHub requests a short-lived OIDC token and exchanges it through Google Cloud Workload Identity Federation. No service-account JSON key or Firebase CLI login token is stored in GitHub Secrets.

- Project: `golangi` (`695004810741`)
- Pool: `gather-github`
- Provider: `github-main`
- Service account: `gather-github-deploy@golangi.iam.gserviceaccount.com`
- Allowed GitHub repository ID: `1435531567`
- Allowed owner ID: `113650450`
- Allowed branch: `refs/heads/main`
- Allowed events: `push` and `workflow_dispatch`

The repository and owner IDs prevent an unrelated repository from gaining access merely by reusing its name. The service account has a Workload Identity User binding for this repository in the pool. The provider additionally enforces the branch and event restrictions.

The service account's project roles are:

| Role | Purpose |
| --- | --- |
| `roles/firebasehosting.admin` | Publish Hosting releases |
| `roles/firebaserules.admin` | Release Firestore security rules |
| `roles/datastore.indexAdmin` | Manage Firestore index definitions |
| `roles/serviceusage.serviceUsageViewer` | Check required APIs are enabled |
| `roles/serviceusage.apiKeysViewer` | Read API-key metadata used by Firebase CLI |

It has no project Owner or Editor role. IAM, IAM Credentials and Security Token Service APIs support the exchange. Changes to the trust configuration require a Google Cloud project administrator; application users do not receive these permissions.

## Checking and retrying a release

1. Open the workflow status link above.
2. Select the run for the pushed commit.
3. Check that the build, database tests, authentication and deployment steps are green.
4. If a transient problem is resolved, choose **Re-run failed jobs**, or use **Run workflow** on `main` to start again.

If Firebase reports permission denied while checking `serviceusage.googleapis.com`, confirm the service-account role `roles/serviceusage.serviceUsageViewer`. If keyless authentication fails, check the provider condition, repository and owner IDs, main-branch reference, and service-account Workload Identity User binding. Allow new IAM settings time to propagate before retrying.

Application changes must be committed and pushed to main to deploy. A local edit alone does not update the site. GitHub is the source backup, not a backup of Firebase accounts or database records. Account-provider settings and record data are not recreated on each deployment.

## Disabling or moving the integration

To stop automatic publishing, disable this workflow in GitHub Actions. To revoke its Google Cloud authorization, remove the service account's Workload Identity User binding or disable the provider. Do not delete user data to disable deployment automation.

A fork, transfer, repository recreation, or new Firebase project needs deliberate updates to the identity conditions, service-account bindings, roles, Firebase client configuration, `.firebaserc`, and workflow target. The existing integration does not automatically grant a new repository deployment rights.
