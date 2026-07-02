variable "aws_region" {
  default = "ap-south-1" # Mumbai — closest Free Tier region to India
}

variable "s3_bucket_name" {
  description = "Must be globally unique, e.g. devops-assignment-yourname-2026"
  type        = string
}

variable "key_pair_name" {
  description = "Existing EC2 key pair name for SSH access"
  type        = string
}

variable "admin_ip_cidr" {
  description = "Your IP in CIDR form, e.g. 49.207.x.x/32. Get it from https://checkip.amazonaws.com"
  type        = string
}
