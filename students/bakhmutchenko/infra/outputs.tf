output "instance_ip" {
  description = "Публічна IP-адреса сервера"
  value       = aws_instance.app.public_ip
}

output "instance_id" {
  description = "ID інстансу EC2"
  value       = aws_instance.app.id
}

output "app_url" {
  description = "Адреса застосунку"
  value       = "http://${aws_instance.app.public_ip}"
}
