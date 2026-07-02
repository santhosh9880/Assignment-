# Deployment Guide

## 1. Prerequisites
- AWS account (Free Tier eligible)
- AWS CLI configured: `aws configure`
- Terraform installed
- An EC2 key pair created in the AWS Console (EC2 → Key Pairs → Create), download the `.pem`
- GitHub repo created, code pushed

## 2. Provision infrastructure
```bash
cd terraform
terraform init

# Get your IP for the security group
curl https://checkip.amazonaws.com

terraform apply \
  -var="s3_bucket_name=devops-assignment-<yourname>-2026" \
  -var="key_pair_name=<your-key-pair-name>" \
  -var="admin_ip_cidr=<your-ip>/32"
```
Note the `instance_public_ip` output.

## 3. Bootstrap verification
SSH in and confirm nginx + Node + CloudWatch agent installed:
```bash
ssh -i your-key.pem ec2-user@<instance_public_ip>
node -v
systemctl status nginx
```

## 4. Configure CloudWatch Agent
```bash
sudo cp cloudwatch-agent-config.json /opt/aws/amazon-cloudwatch-agent/etc/config.json
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s -c file:/opt/aws/amazon-cloudwatch-agent/etc/config.json
```

## 5. Set up CI/CD (GitHub Actions)
In GitHub repo → Settings → Secrets and variables → Actions, add:
| Secret | Value |
|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user access key (deploy-only permissions) |
| `AWS_SECRET_ACCESS_KEY` | matching secret |
| `AWS_REGION` | e.g. ap-south-1 |
| `S3_BUCKET_NAME` | your bucket name |
| `EC2_HOST` | instance public IP |
| `EC2_SSH_KEY` | contents of your `.pem` private key |

Push to `main` → pipeline runs test → package → S3 backup → SSH deploy → health check.

## 6. HTTPS
Free Tier has no free custom domain, but you have two options:
- **Option A (recommended, no domain needed):** Put a free **CloudFront distribution** in front of the EC2 origin — CloudFront provides HTTPS via `*.cloudfront.net` automatically, no cert management needed.
- **Option B (if you own/can get a domain):** Point a subdomain at the EC2 IP, then:
```bash
sudo yum install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 7. Load testing
```bash
# install k6: https://k6.io/docs/get-started/installation/
k6 run --out json=results.json k6/load-test.js -e BASE_URL=http://<instance_public_ip>
```
Generate an HTML summary/graphs with the k6 dashboard or import `results.json` into Grafana/Excel.

## 8. Monitoring
In CloudWatch console:
- **Dashboards:** create one widget each for CPUUtilization, mem_used_percent, disk used_percent, and app-access log insights.
- **Alarms:** CPU > 80% for 5 min, status check failed, disk > 85%.
- Screenshot each for the deliverables.

## 9. Teardown (avoid charges after submission)
```bash
terraform destroy
```
