package com.practical.consultora_rrhh.controllers;

import com.practical.consultora_rrhh.Security.jwt.ServiceJwt;
import com.practical.consultora_rrhh.dto.request.auth.candidatoDtoAuth;
import com.practical.consultora_rrhh.dto.request.auth.consultorDtoAuth;
import com.practical.consultora_rrhh.dto.response.auth.candidatoDtoAuthResponse;
import com.practical.consultora_rrhh.dto.response.auth.consultorDtoAuthResponse;
import com.practical.consultora_rrhh.dto.response.auxiliar.consultorDto;
import com.practical.consultora_rrhh.dto.response.cuestionarioDto;
import com.practical.consultora_rrhh.interfaces.services.IserviceCuestionario;
import com.practical.consultora_rrhh.services.Serviceusuario;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
@Controller
@RestController
/**
 * Controlador que contiene el proceso de autorizacion y autenticacion de candidatos y consultores
 * Genera tokens temporales con JWT 
 * @author Besigniano Agustin
 * @since 1.0
 */
@RequestMapping("/login")
public class ControllerAuth {
    private final IserviceCuestionario serviceCuestionario;
    private final Serviceusuario serviceusuario;
    private ServiceJwt  serviceJwt;
    public ControllerAuth(IserviceCuestionario serviceCuestionario,Serviceusuario usuario,ServiceJwt jwt) {
        this.serviceCuestionario = serviceCuestionario;
        this.serviceusuario = usuario;
        this.serviceJwt = jwt;
    }
    /**
     * Valida el dto recibido y delega en el servicio el resto de validaciones antes de autorizar el acceso
     * {@link serviceUsuario}
     * si No ocurrio alguna excepcion  se genera el token temporal en el servicio de Jwt {@link serviceJwt}
     * @param dto recibe los parametros que deben validarse para otorgar acceso al sistema
     * @return informacion del consultor y el token temporal
     */

    @PostMapping("/consultor/auth")
    public ResponseEntity<consultorDtoAuthResponse> autenticarConsultor(@RequestBody consultorDtoAuth dto) {
        consultorDto  consultor=serviceusuario.autenticarConsultor(dto);
        String token = serviceJwt.generarTokenConsultor(consultor.identificador(), consultor.nombre());

        return ResponseEntity.ok(new consultorDtoAuthResponse(token,consultor));
    }
    /**
     * Peticion para acceder al sistema por parte de un candidato. Consultar los campos requeridos en {@link candidatoDtoAuth}
     Rama alternativa del CU1 de autenticar usuario
     No solo valida las credenciales del candidato,
      sino tambien el estado del cuestionario si existiera,
       no basta que las credenciales coincidan
     debe tener un cuestionario en estado activo o en proceso

     Genera un token con jwt en caso de que todo el proceso de validacion salga bien {@link serviceJwt}
     */
    @PostMapping ("/candidato/auth")
    public ResponseEntity<candidatoDtoAuthResponse> autenticarCandidato(@Valid @RequestBody candidatoDtoAuth candidatoDtoAuth) {
        cuestionarioDto cuestionario=serviceCuestionario.obtenerCuestionarioDto(candidatoDtoAuth);
        String token=serviceJwt.generarTokenCuestionario(cuestionario.idCandidato(), cuestionario.idCuestionario());
        return ResponseEntity.ok(new candidatoDtoAuthResponse(token,cuestionario));
    }

}
