variable "aws_region" {
  type = string
  default = "ap-southeast-2"
}

variable "environment" {
    type = string
    default = "Production"
  
}

variable "vpc_cidr" {
  type = string
  default = "10.0.0.0/16"
}

variable "cluster_name" {
    type = string
    default = "devops-task-manager"
}

variable "public_subnet_cidr" {
    type = list(string)
    default = [ "10.0.1.0/24", "10.0.2.0/24" ]

}

variable "avalibilit_zones" {
    type = list(string)
    default = [ "ap-southeast-2a", "ap-southeast-2b" ]
  
}
variable "cluster_version" {

  type = string
  default = "1.36"
}


variable "node_instance_type" {
    description = "EC2 instance types for the EKS worker nodes"
    type        = list(string)
    default     = ["c7i-flex.large"]

}

variable "desired_size" {
    type = number
    default = 1
  
}


variable "min_size" {
    type = number
    default = 1
  
}

variable "max_size" {
    type = number
    default = 2
}

