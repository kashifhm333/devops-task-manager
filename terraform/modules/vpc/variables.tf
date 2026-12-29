variable "vpc_cidr" {
    description = "vpc cidr block"
    type = string
}

variable "cluster_name" {
  type = string
}


variable "enviroment" {
    type = string
    default = "Production"
}

variable "public_subnets_cidr" {
  type = list(string)
}


variable "avalibility_zone" {
  type = list(string)
}