package com.practical.consultora_rrhh.Security.jwt;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

/**
 * Genera tokens JWT para consultores y candidatos.
 *
 * @author Besigniano Agustin
 * @since 1.1
 */
@Service
public class ServiceJwt {
    private final JwtEncoder jwtEncoder;

    /**
     * Recibe el codificador utilizado para firmar los tokens.
     *
     * @param jwtEncoder codificador JWT configurado por Spring.
     */
    public ServiceJwt(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    /**
     * Genera un token de autenticación de consultor con su rol y usuario.
     *
     * @param idConsultor identificador usado como sujeto del token.
     * @param usuario nombre de usuario incluido en el token.
     * @return token JWT firmado.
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
     * Genera un token temporal con acceso al cuestionario del candidato.
     *
     * @param idCandidato identificador usado como sujeto del token.
     * @param idCuestionario cuestionario al que se concede acceso.
     * @return token JWT firmado.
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

