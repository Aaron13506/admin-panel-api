## Para generar los certificados autofirmados

Reemplace el dominio por el que desee servir su app localmente, recuerde adicionarlo en el archivo /etc/hosts.

Y luego ejecute los siguientes comandos:

- openssl genrsa -out local.sportbook.live.api.com.pem 2048

- openssl req -new -key local.sportbook.live.api.com.pem -out local.sportbook.live.api.com.csr.pem

- openssl x509 -req -days 365 -in local.sportbook.live.api.com.csr.pem -signkey local.sportbook.live.api.com.pem -out local.sportbook.live.api.com.cert.pem

- rm local.sportbook.live.api.com.csr.pem
