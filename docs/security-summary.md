# Security Summary

## IAM — Least Privilege
- **EC2 instance role** (`devops-assignment-ec2-role`): scoped to `s3:PutObject/GetObject/ListBucket` on only the project bucket, plus the AWS-managed `CloudWatchAgentServerPolicy`. No wildcard resources, no admin access.
- **CI/CD IAM user**: create a dedicated IAM user (not root, not the EC2 role) with a policy limited to: `s3:PutObject` on the builds/ prefix, and nothing else. Deployment to EC2 itself happens over SSH with a key, not AWS API calls.
- No long-lived credentials are stored on the EC2 instance; the instance uses its IAM role (no access keys baked into the AMI or user-data).

## Network / Security Groups
- Inbound SSH (22) restricted to a single admin IP (`/32`), not `0.0.0.0/0`.
- Inbound HTTP (80) and HTTPS (443) open to the internet (required for a public web app).
- No other inbound ports exposed (app port 3000 is only reachable via the nginx reverse proxy on the instance itself, not opened externally).
- Outbound traffic unrestricted (standard default; could be tightened further with egress rules to only AWS/package-repo IP ranges if hardening further).

## Data Protection
- S3 bucket: public access fully blocked (`block_public_acls`, `block_public_policy`, `ignore_public_acls`, `restrict_public_buckets` all true).
- S3 versioning enabled — protects against accidental overwrite/deletion of build artifacts.
- (Optional hardening not yet applied: SSE-KMS encryption at rest, bucket policy requiring TLS-only requests.)

## Transport Security
- HTTPS via CloudFront (`*.cloudfront.net`, free, no cert management) or Let's Encrypt via Certbot if a domain is available. See deployment guide §6.

## Secrets Management
- No credentials committed to the repo. CI/CD secrets (SSH key, AWS keys) stored in GitHub Actions encrypted secrets, injected at runtime only.

## Known Gaps / Future Improvements
- Add AWS Systems Manager Session Manager instead of SSH+key, removing the need for an open port 22 entirely.
- Add a Web Application Firewall (AWS WAF) in front of CloudFront for basic OWASP protections.
- Rotate IAM credentials and enable MFA on the AWS root/IAM console users.
- Enable GuardDuty / Security Hub for continuous threat detection (outside Free Tier limits for extended use, so noted but not enabled).
