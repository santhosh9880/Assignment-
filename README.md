# DevOps Free Tier Assignment — Execution Plan

Deadline: tomorrow. Here's a realistic order of operations. Total ≈ 6-8 focused hours.

## Hour-by-hour plan

**1. Push this scaffold to a new GitHub repo** (10 min)
```bash
git init && git add . && git commit -m "Initial scaffold"
git remote add origin <your-repo-url>
git push -u origin main
```

**2. Provision AWS infra with Terraform** (45–60 min, mostly waiting)
- Create an EC2 key pair in the console first.
- Run `terraform apply` per `docs/deployment-guide.md` §2.
- While it applies: create a dedicated IAM user for CI/CD with S3-only permissions (console → IAM → Users → Add permissions → custom policy, see security-summary.md).

**3. Configure GitHub Actions secrets** (10 min) — see deployment-guide.md §5.

**4. First deploy** (15–20 min)
- Push to `main`, watch the Actions tab. Fix any SSH/permission hiccups (most common: key pair `.pem` needs `chmod 400` locally if testing manually, or the secret must be the raw multi-line key content in GitHub).
- Confirm `http://<ec2-ip>/health` returns 200.

**5. HTTPS via CloudFront** (20–30 min) — console: create a CloudFront distribution with the EC2 public DNS as a custom origin, HTTP only to origin, viewer protocol "Redirect HTTP to HTTPS". You get a free `*.cloudfront.net` HTTPS URL immediately, no cert request needed.

**6. CloudWatch Agent + dashboard + alarms** (30–40 min) — deployment-guide.md §4 and §8. This is worth 15% of the grade — don't skip the dashboard/alarm screenshots.

**7. Load testing** (30–45 min)
```bash
k6 run k6/load-test.js -e BASE_URL=https://<your-cloudfront-domain>
```
Capture the terminal summary + CloudWatch CPU/mem graphs *during* the same time window — that correlation is what "bottleneck analysis" actually means.

**8. Fill in `docs/final-report-template.md`** with real screenshots/numbers as you go — much faster than reconstructing everything at the end.

**9. Record the 5–10 min demo video** last, once everything's live — walk through: architecture diagram → live app → a CI/CD run → CloudWatch dashboard → k6 results summary.

**10. `terraform destroy`** after submission is confirmed accepted, to avoid any charges.

## What's in this repo
```
app/                  Node.js/Express API + systemd service file
terraform/            EC2, S3, IAM, Security Group, CloudWatch Agent config
.github/workflows/    CI/CD pipeline (GitHub Actions)
k6/                   Load test script
docs/                 Deployment guide, security summary, architecture, report template
```
