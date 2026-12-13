package com.practical.consultora_rrhh.validaciones;

import com.practical.consultora_rrhh.dto.request.auxiliar.opcionDtoCreate;
import com.practical.consultora_rrhh.dto.request.opcionRespuestaDtoCreate;
import com.practical.consultora_rrhh.dto.response.auxiliar.opcionDto;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CantidadOpcionesInvalidException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.DescripcionDuplicadaException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.OrdenNoConsecutivoException;
import com.practical.consultora_rrhh.modelo.clases.Opcion;
import com.practical.consultora_rrhh.modelo.clases.OpcionRespuesta;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("Pruebas de OpcionRespuestaValidators")
class OpcionRespuestaValidatorsTests {

    private OpcionRespuestaValidators validators;
    private List<opcionDtoCreate> opcionesValidas;

    @BeforeEach
    void setUp() {
        validators = new OpcionRespuestaValidators();
        opcionesValidas = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Sí"),
                new opcionDtoCreate((short) 2, (short) 2, "No")
        );
    }

    @Test
    @DisplayName("Acepta opciones con filas únicas, orden consecutivo y descripciones distintas")
    void aceptaFormatoDeOpcionesValido() {
        assertDoesNotThrow(() -> validators.validarFormatoOpciones(opcionesValidas));
    }

    @Test
    @DisplayName("Rechaza filas repetidas")
    void rechazaFilasDuplicadas() {
        List<opcionDtoCreate> opciones = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Sí"),
                new opcionDtoCreate((short) 1, (short) 2, "No")
        );

        assertThrows(CantidadOpcionesInvalidException.class,
                () -> validators.validarFormatoOpciones(opciones));
    }

    @Test
    @DisplayName("Rechaza un orden no consecutivo")
    void rechazaOrdenNoConsecutivo() {
        List<opcionDtoCreate> opciones = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Sí"),
                new opcionDtoCreate((short) 2, (short) 3, "No")
        );

        assertThrows(OrdenNoConsecutivoException.class,
                () -> validators.validarFormatoOpciones(opciones));
    }

    @Test
    @DisplayName("Rechaza descripciones repetidas tras normalizar espacios")
    void rechazaDescripcionesDuplicadasNormalizadas() {
        List<opcionDtoCreate> opciones = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Respuesta   común"),
                new opcionDtoCreate((short) 2, (short) 2, " Respuesta común ")
        );

        assertThrows(DescripcionDuplicadaException.class,
                () -> validators.validarFormatoOpciones(opciones));
    }

    @Test
    @DisplayName("Indica si la descripción de respuesta fue modificada")
    void comparaDescripcionNormalizandoEspaciosYMayusculas() {
        assertFalse(validators.validarAlteracionTexto("Descripción actual", " descripción   actual "));
        assertTrue(validators.validarAlteracionTexto("Descripción actual", "Descripción nueva"));
    }

    @Test
    @DisplayName("Acepta la misma cantidad de opciones y rechaza cambios en la cantidad")
    void validaCantidadDeOpciones() {
        assertDoesNotThrow(
                () -> validators.validarAlteracionCantidadOpciones(2, opcionesValidas));
        assertThrows(CantidadOpcionesInvalidException.class,
                () -> validators.validarAlteracionCantidadOpciones(3, opcionesValidas));
    }

    @Test
    @DisplayName("Devuelve lista vacía si ninguna opción fue alterada")
    void devuelveVacioCuandoNoHayCambiosEnOpciones() {
        OpcionRespuesta actual = crearEntidad(opcionesValidas);

        assertTrue(validators.validarAlteracionOpcion(9L, actual.getOpciones(), opcionesValidas)
                .isEmpty());
    }

    @Test
    @DisplayName("Detecta opciones por fila y devuelve las modificadas ordenadas")
    void detectaCambiosYOrdenaResultado() {
        OpcionRespuesta actual = crearEntidad(opcionesValidas);
        List<opcionDtoCreate> solicitud = List.of(
                new opcionDtoCreate((short) 2, (short) 1, "No"),
                new opcionDtoCreate((short) 1, (short) 2, "De acuerdo")
        );

        List<opcionDto> resultado = validators.validarAlteracionOpcion(
                9L, actual.getOpciones(), solicitud);

        assertEquals(2, resultado.size());
        assertEquals(new opcionDto((short) 2, (short) 1, "No"), resultado.get(0));
        assertEquals(new opcionDto((short) 1, (short) 2, "De acuerdo"), resultado.get(1));
    }

    @Test
    @DisplayName("Rechaza filas duplicadas al comparar una modificación")
    void rechazaFilasDuplicadasEnModificacion() {
        OpcionRespuesta actual = crearEntidad(opcionesValidas);
        List<opcionDtoCreate> solicitud = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Sí"),
                new opcionDtoCreate((short) 1, (short) 2, "No")
        );

        assertThrows(CantidadOpcionesInvalidException.class,
                () -> validators.validarAlteracionOpcion(9L, actual.getOpciones(), solicitud));
    }

    @Test
    @DisplayName("Rechaza una modificación que no coincide en cantidad con las opciones actuales")
    void rechazaCantidadDistintaAlCompararModificacion() {
        OpcionRespuesta actual = crearEntidad(opcionesValidas);

        assertThrows(IllegalArgumentException.class,
                () -> validators.validarAlteracionOpcion(9L, actual.getOpciones(),
                        List.of(opcionesValidas.get(0))));
    }

    @Test
    @DisplayName("Valida cambios de descripción manteniendo la cantidad de opciones")
    void validaFormatoCompletoDeModificacion() {
        OpcionRespuesta actual = crearEntidad(opcionesValidas);
        opcionRespuestaDtoCreate solicitud = new opcionRespuestaDtoCreate(
                "Respuesta", "Descripción actualizada", opcionesValidas);

        assertTrue(validators.validarFormatoModificaciones(actual, solicitud));
    }

    private OpcionRespuesta crearEntidad(List<opcionDtoCreate> opciones) {
        OpcionRespuesta entidad = new OpcionRespuesta(
                new opcionRespuestaDtoCreate("Respuesta", "Descripción", opciones));
        for (Opcion opcion : entidad.getOpciones()) {
            opcion.setOpcionRespuesta(entidad);
        }
        return entidad;
    }
}
