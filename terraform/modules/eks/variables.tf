variable "cluster_name" {
  type = string
}

variable "enviroment" {
  type = string
  default = "Production"
}

variable "cluster_version" {
  type = string
}

variable "subnet_ids" {
  description = "Subnets ids where eks cluster and node group should be"
  type = list(string)
}

variable "node_instance_type" {
  type = list(string)
}


variable "desired_size" {
  description = "Desired number of worker nodes"
  type        = number
}

variable "min_size" {
  description = "Minimum number of worker nodes"
  type        = number
}

variable "max_size" {
  description = "Maximum number of worker nodes"
  type        = number
}
