package com.practical.consultora_rrhh.excepciones.especializadas.atributos;

import org.springframework.http.HttpStatus;

public class CredencialException extends RuntimeException {
    private final HttpStatus status;
      public CredencialException(HttpStatus status, String mensaje) {
        super(mensaje);
        this.status = status;
    }
    public HttpStatus getStatus() {
          return status;
    }
}
