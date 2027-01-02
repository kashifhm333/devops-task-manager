# 1. Read-only policy for prod/devops-task-manager
resource "aws_iam_policy" "eso_secrets_read" {
  name        = "eso-devops-task-manager-read"
  description = "Allow ESO to read prod/devops-task-manager secret"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret",
          "secretsmanager:ListSecretVersionIds"
        ]
        Resource = "arn:aws:secretsmanager:ap-southeast-2:529976312848:secret:prod/devops-task-manager-*"
      }
    ]
  })
}

# 2. IAM Role for ESO using EKS Pod Identity
resource "aws_iam_role" "eso" {
  name = "external-secrets-operator-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "pods.eks.amazonaws.com"
        }
        Action = [
          "sts:AssumeRole",
          "sts:TagSession"
        ]
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "eso_attach" {
  role       = aws_iam_role.eso.name
  policy_arn = aws_iam_policy.eso_secrets_read.arn
}

# 3. Link the IAM Role to the ESO Kubernetes ServiceAccount
resource "aws_eks_pod_identity_association" "eso" {
  cluster_name    = var.cluster_name # Replace if your variable/resource name differs
  namespace       = "external-secrets"
  service_account = "external-secrets"
  role_arn        = aws_iam_role.eso.arn
}