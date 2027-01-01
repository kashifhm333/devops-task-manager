resource "aws_vpc" "main" {
    cidr_block = var.vpc_cidr
    enable_dns_hostnames = true
    enable_dns_support = true

    tags = {
        Name = "${var.cluster_name}"
        Enviroment = var.enviroment
    }

}


resource "aws_internet_gateway" "igw" {
    vpc_id = aws_vpc.main.id

    tags = {
    Name = "${var.cluster_name}-igw"
    Enviroment = var.enviroment
    }

}


resource "aws_subnet" "public_subnet" {
    count = length(var.public_subnets_cidr)
    vpc_id = aws_vpc.main.id
    cidr_block = var.public_subnets_cidr[count.index]
    availability_zone = var.avalibility_zone[count.index]
    map_public_ip_on_launch = true

    tags = {
      Name = "${var.cluster_name}-public-subent-${count.index+1}"

    }
}


resource "aws_route_table" "rt_public" {
    vpc_id = aws_vpc.main.id

    route {
        cidr_block = "0.0.0.0/0"
        gateway_id = aws_internet_gateway.igw.id
    }

    tags = {
      Name = "${var.cluster_name}-rt"
      Enviroment = var.enviroment
    }
}


resource "aws_route_table_association" "rt_as" {
  count = length(aws_subnet.public_subnet)
  subnet_id = aws_subnet.public_subnet[count.index].id
  route_table_id = aws_route_table.rt_public.id
}



