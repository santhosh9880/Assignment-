#!/bin/bash
set -e

# Node.js
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
yum install -y nodejs nginx

# CloudWatch Agent
yum install -y amazon-cloudwatch-agent

systemctl enable nginx
systemctl start nginx

mkdir -p /home/ec2-user/app
chown ec2-user:ec2-user /home/ec2-user/app

# nginx reverse proxy: 80 -> app on 3000 (Certbot will add 443 later)
cat > /etc/nginx/conf.d/app.conf << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

nginx -t && systemctl reload nginx

echo "Bootstrap complete. Deploy app code via CI/CD pipeline, then:
  sudo cp devops-app.service /etc/systemd/system/
  sudo systemctl daemon-reload
  sudo systemctl enable --now devops-app"
