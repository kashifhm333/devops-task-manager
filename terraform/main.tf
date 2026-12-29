module "vpc" {

  source = "./modules/vpc"
  vpc_cidr = var.vpc_cidr
  cluster_name = var.cluster_name
  public_subnets_cidr = var.public_subnet_cidr
  avalibility_zone = var.avalibilit_zones

}

module "eks" {
  source = "./modules/eks"
  cluster_name= var.cluster_name
  cluster_version = var.cluster_version
  subnet_ids = module.vpc.public_subnets_id
  node_instance_type = var.node_instance_type
  desired_size = var.desired_size
  min_size = var.min_size
  max_size = var.max_size
}