# DevOps Engineer Technical Assignment — Final Report

## 1. Overview
Brief description of the app (Node.js/Express REST API), the goal (deploy a production-like setup on AWS Free Tier with CI/CD, security, monitoring, and load testing), and a link to the Git repo.

## 2. Architecture
[Insert architecture diagram screenshot / architecture.mmd rendered]
Short explanation of each component and why it was chosen (e.g. t2.micro for Free Tier, CloudFront for free HTTPS instead of ACM+domain, nginx as reverse proxy).

## 3. Infrastructure Setup
- Steps taken (reference `docs/deployment-guide.md`)
- Free Tier services used: EC2 (t2.micro), S3, IAM, CloudWatch, CloudFront
- [Insert screenshot: EC2 instance running]
- [Insert screenshot: S3 bucket]

## 4. Security
Summarize `docs/security-summary.md`:
- IAM least privilege decisions
- Security group rules (table: port, source, purpose)
- HTTPS approach used
- [Insert screenshot: Security Group inbound rules]
- [Insert screenshot: IAM policy JSON]

## 5. CI/CD Pipeline
- Tool used: GitHub Actions
- Pipeline stages: test → package → S3 backup → SSH deploy → health check
- [Insert screenshot: successful pipeline run]
- Link to `.github/workflows/deploy.yml`

## 6. Monitoring
- CloudWatch Agent metrics collected: CPU, memory, disk
- Logs collected: app access log, nginx access/error log
- [Insert screenshot: CloudWatch dashboard]
- [Insert screenshot: alarms configured — CPU > 80%, status check failed]

## 7. Load Testing
- Tool: k6
- Test design: ramp-up → sustained 50 VUs → spike to 100 VUs → ramp-down (see `k6/load-test.js`)
- **Results table** (fill in from your actual run):

| Metric | Value |
|---|---|
| Total requests | |
| Requests/sec (throughput) | |
| Avg response time | |
| p95 response time | |
| Error rate | |
| Peak CPU utilization | |
| Peak memory utilization | |

- [Insert graph: latency over time]
- [Insert graph: requests/sec over time]
- [Insert graph: error rate over time]

### Bottleneck analysis
Discuss what you observed — e.g. did `/api/slow` dominate p95 latency? Did CPU spike during the 100-VU stage? Was the single t2.micro instance CPU-credit-limited (T-family burstable throttling is a classic Free Tier bottleneck)?

### Suggested optimizations
- Horizontal scaling via an Auto Scaling Group + Application Load Balancer (beyond Free Tier scope, but the natural next step)
- Enable gzip compression in nginx
- Add response caching for read-heavy endpoints
- Move to a non-burstable instance type if CPU credits were exhausted under load
- Add a connection pool / rate limiting if the app talked to a real DB

## 8. Challenges Faced
Document real issues you hit (SSH key permissions, security group misconfig, CloudWatch agent config errors, etc.) and how you resolved them.

## 9. Future Improvements
- Blue/green or canary deployments
- Infrastructure drift detection (Terraform Cloud / `terraform plan` in CI)
- WAF in front of CloudFront
- Centralized secrets management (AWS Secrets Manager / SSM Parameter Store)

## Appendix
- Repo link:
- Demo video link:
