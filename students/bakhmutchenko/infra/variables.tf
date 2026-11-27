variable "aws_region" {
  description = "Регіон AWS (безкоштовний план нового акаунта доступний у eu-north-1)"
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Назва проєкту — використовується в іменах і тегах ресурсів"
  type        = string
  default     = "quote-of-the-day"
}

variable "instance_type" {
  description = "Тип інстансу EC2 (t3.micro входить у Free Tier)"
  type        = string
  default     = "t3.micro"
}

variable "key_name" {
  description = "Назва наявної пари ключів у AWS EC2 (Key Pairs)"
  type        = string
}

variable "http_port" {
  description = "Порт, на якому застосунок доступний ззовні"
  type        = number
  default     = 80
}
