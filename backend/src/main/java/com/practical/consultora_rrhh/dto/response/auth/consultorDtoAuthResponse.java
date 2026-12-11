package com.practical.consultora_rrhh.dto.response.auth;

import com.practical.consultora_rrhh.dto.response.auxiliar.consultorDto;

public record consultorDtoAuthResponse(
        String token,
        consultorDto consultor
) {
}
