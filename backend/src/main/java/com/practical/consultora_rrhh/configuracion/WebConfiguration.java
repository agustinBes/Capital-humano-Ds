package com.practical.consultora_rrhh.configuracion;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configura las reglas CORS para las solicitudes del frontend.
 *
 * @author Besigniano Agustin
 * @since 1.1
 */
@Configuration
public class WebConfiguration implements WebMvcConfigurer {
    /**
     * Permite solicitudes CORS desde el frontend para los endpoints del backend.
     *
     * @param registry registro donde se definen los orígenes, métodos y encabezados permitidos.
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Aplica a todos los endpoints
                .allowedOrigins("http://localhost:3000") // Dominio del Frontend
                .allowedMethods("GET", "POST", "PUT","PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(false);}}

