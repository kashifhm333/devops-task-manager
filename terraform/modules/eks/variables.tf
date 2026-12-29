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