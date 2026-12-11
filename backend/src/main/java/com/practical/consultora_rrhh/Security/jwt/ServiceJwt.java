package com.practical.consultora_rrhh.Security.jwt;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class ServiceJwt {
    private final JwtEncoder jwtEncoder;

    public ServiceJwt(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }
        /**
         * Generar un token de autenticación para un consultor.
         */
        public String generarTokenConsultor(Long idConsultor, String usuario) {

            Instant ahora = Instant.now();

            JwtClaimsSet claims = JwtClaimsSet.builder()
                    .issuer("consultora-rrhh")
                    .issuedAt(ahora)
                    .expiresAt(ahora.plusSeconds(1500))
                    .subject(idConsultor.toString())
                    .claim("tipo", "CONSULTOR")
                    .claim("usuario", usuario)
                    .claim("authorities", List.of("ROLE_CONSULTOR"))
                    .build();

            return jwtEncoder.encode(
                    JwtEncoderParameters.from(
                            JwsHeader.with(MacAlgorithm.HS256).build(),
                            claims
                    )
            ).getTokenValue();
        }

        /**
         * Generar un token de acceso para un cuestionario.
         */
        public String generarTokenCuestionario(
                Long idCandidato,
                Long idCuestionario) {

            Instant ahora = Instant.now();

            JwtClaimsSet claims = JwtClaimsSet.builder()
                    .issuer("consultora-rrhh")
                    .issuedAt(ahora)
                    .expiresAt(ahora.plusSeconds(900))
                    .subject(idCandidato.toString())
                    .claim("tipo", "CUESTIONARIO")
                    .claim("idCuestionario", idCuestionario)
                    .claim("authorities", List.of("CUESTIONARIO_ACCESS"))
                    .build();

            return jwtEncoder.encode(
                    JwtEncoderParameters.from(
                            JwsHeader.with(MacAlgorithm.HS256).build(),
                            claims
                    )
            ).getTokenValue();
        }
    }

