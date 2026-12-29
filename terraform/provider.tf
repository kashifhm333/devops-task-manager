terraform {
    required_version = ">= 1.5.0"

    required_providers {
    aws = {
        source  = "hashicorp/aws"
        version = "~> 6.0"
        }
    }
    backend "s3" {
        bucket = "devops-task-manager-s3-backend"
        key    = "eks-project/terraform.tfstate"
        region = "ap-southeast-2"
    }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}
