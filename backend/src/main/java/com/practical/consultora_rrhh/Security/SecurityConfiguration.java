package com.practical.consultora_rrhh.Security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Define las reglas de acceso público y protegido de la API.
 *
 * @author Besigniano Agustin
 * @since 1.1
 */
@Configuration
@EnableWebSecurity
public class SecurityConfiguration {

    /**
     * Configura rutas públicas, incluida la documentación OpenAPI.
     *
     * @param http configuración HTTP de Spring Security.
     * @return cadena de filtros para las rutas públicas.
     * @throws Exception si falla la configuración de seguridad.
     */
    @Bean
    @Order(1)
    public SecurityFilterChain publicFilterChain(HttpSecurity http) throws Exception {

        http
                .securityMatcher(
                        "/login/**",
                        "/v3/api-docs/**",
                        "/swagger-ui/**",
                        "/swagger-ui.html"
                )
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .anyRequest()   .permitAll()
                );

        return http.build();
    }

    /**
     * Protege los endpoints de la aplicación mediante JWT y sus roles o autoridades.
     *
     * @param http configuración HTTP de Spring Security.
     * @return cadena de filtros para las rutas protegidas.
     * @throws Exception si falla la configuración de seguridad.
     */
    @Bean
    @Order(2)
    public SecurityFilterChain protectedFilterChain(HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/gestionar-candidatos/**").hasRole("CONSULTOR")
                        .requestMatchers("/gestionar-competencias/**").hasRole("CONSULTOR")
                        .requestMatchers("/gestion-cuestionarios/**").hasRole("CONSULTOR")
                        .requestMatchers("/gestionar-factores/**").hasRole("CONSULTOR")
                        .requestMatchers("/opciones-de-respuesta/**").hasRole("CONSULTOR")
                        .requestMatchers("/emitir-orden-merito/**").hasRole("CONSULTOR")
                        .requestMatchers("/gestionar-preguntas/**").hasRole("CONSULTOR")
                        .requestMatchers("/gestionar-puestos/**").hasRole("CONSULTOR")
                        .requestMatchers("/auditorias/**").hasRole("CONSULTOR")
                        .requestMatchers("/cuestionario/{id}/editar")
                        .hasAuthority("CUESTIONARIO_ACCESS")
                        .anyRequest().denyAll()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt
                                .jwtAuthenticationConverter(jwtAuthenticationConverter())
                        )
                );

        return http.build();
    }

    /**
     * Convierte las autoridades incluidas en el JWT en permisos de Spring Security.
     *
     * @return conversor de autenticación JWT configurado para la propiedad {@code authorities}.
     */
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter authoritiesConverter =
                new JwtGrantedAuthoritiesConverter();

        authoritiesConverter.setAuthoritiesClaimName("authorities");
        authoritiesConverter.setAuthorityPrefix("");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);

        return converter;
    }



}