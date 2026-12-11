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

    @PostMapping("/consultor/auth")
    public ResponseEntity<consultorDtoAuthResponse> autenticarConsultor(@RequestBody consultorDtoAuth dto) {
        consultorDto  consultor=serviceusuario.autenticarConsultor(dto);
        String token = serviceJwt.generarTokenConsultor(consultor.identificador(), consultor.nombre());

        return ResponseEntity.ok(new consultorDtoAuthResponse(token,consultor));
    }
    /**
     * Peticion para acceder al sistema por parte de un candidato. Consultar los campos requeridos en {@link candidatoDtoAuth}
     Rama alternativa del CU1 de autenticar usuario
     */
    @PostMapping ("/candidato/auth")
    public ResponseEntity<candidatoDtoAuthResponse> autenticarCandidato(@Valid @RequestBody candidatoDtoAuth candidatoDtoAuth) {
        cuestionarioDto cuestionario=serviceCuestionario.obtenerCuestionarioDto(candidatoDtoAuth);
        String token=serviceJwt.generarTokenCuestionario(cuestionario.idCandidato(), cuestionario.idCuestionario());
        return ResponseEntity.ok(new candidatoDtoAuthResponse(token,cuestionario));
    }

}
