package com.practical.consultora_rrhh.configuracion;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfiguration implements WebMvcConfigurer {
    /*
addMapping("/**")	Aplicar CORS a todos los endpoints.
allowedOrigins(...)	Permitir solicitudes desde tu frontend Next.js.
allowedMethods(...)	Definir los métodos HTTP permitidos.
allowedHeaders(...)	Permitir los encabezados necesarios, incluido Authorization.
allowCredentials(false)	No permitir credenciales mediante cookies.
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Aplica a todos los endpoints
                .allowedOrigins("http://localhost:3000") // Dominio del Frontend
                .allowedMethods("GET", "POST", "PUT","PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(false);}}

