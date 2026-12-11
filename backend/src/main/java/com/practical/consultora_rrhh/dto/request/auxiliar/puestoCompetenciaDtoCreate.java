package com.practical.consultora_rrhh.dto.request.auxiliar;

import com.practical.consultora_rrhh.modelo.clases.Competencia;
import com.practical.consultora_rrhh.modelo.clases.Puesto;
import jakarta.validation.constraints.NotBlank;

/**
 * Estructura para representar las caracteristicas de un puesto a nivel de servicios
 * @param puesto puesto asociado
 * @param competencia competencia asociada
 * @param Ponderacion puntaje requerido
 */
public record puestoCompetenciaDtoCreate(
        @NotBlank(message = "Inconsistencia de datos")
        Puesto puesto,
        @NotBlank(message = "Inconsistencia de datos")
Competencia competencia,
        short Ponderacion
) {
}
