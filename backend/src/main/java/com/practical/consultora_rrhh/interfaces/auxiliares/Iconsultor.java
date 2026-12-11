package com.practical.consultora_rrhh.interfaces.auxiliares;

import com.practical.consultora_rrhh.dto.request.auth.consultorDtoAuth;
import com.practical.consultora_rrhh.dto.response.auxiliar.consultorDto;
import com.practical.consultora_rrhh.modelo.clases.Consultor;

/**
 * Recuperar consultores para el proceso de auditoria
 */
public interface Iconsultor {

    Consultor obtenerConsultor(Long id);
consultorDto autenticarConsultor(consultorDtoAuth dto);
}
