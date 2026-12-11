package com.practical.consultora_rrhh.dto.response.auth;

import com.practical.consultora_rrhh.dto.response.cuestionarioDto;

public record candidatoDtoAuthResponse(
        String token,
        cuestionarioDto cuestionario
) {
}
