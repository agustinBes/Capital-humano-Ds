package com.practical.consultora_rrhh.validaciones;

import com.practical.consultora_rrhh.dto.FiltrosBusqueda.factorFiltrosDto;
import com.practical.consultora_rrhh.dto.request.factorDtoCreate;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CodigoDuplicadoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NombreDuplicadoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NroOrdenDuplicadoException;
import com.practical.consultora_rrhh.excepciones.genericas.FiltroVacioException;
import com.practical.consultora_rrhh.excepciones.genericas.IntegridadComprometidaException;
import com.practical.consultora_rrhh.interfaces.dao.IFactorDao;
import com.practical.consultora_rrhh.modelo.clases.Factor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Pruebas de FactorValidators")
class FactorValidatorsTests {

    @Mock       private IFactorDao dao;

    private FactorValidators validators;
    private Factor factor;

    @BeforeEach
    void setUp() {
        validators = new FactorValidators(dao);
        factor = Factor.builder()
                .id(10L)
                .codigo("FAC-1")
                .nombre("Nombre actual")
                .descripcion("Descripción actual")
                .orden((short) 1)
                .build();}
//--------------------------------------------------------------------
    @Test
    @DisplayName("Acepta un nombre disponible y consulta el valor normalizado")
    void DeberiaAceptarNombreNoDuplicado() {
        when(dao.existePorNombreInsensible("Nombre nuevo")).thenReturn(false);

        assertDoesNotThrow(() -> validators.existePorNombreInsensible("  Nombre   nuevo "));

        verify(dao).existePorNombreInsensible("Nombre nuevo");
    }
//--------------------------------------------------------------------
    @Test
    @DisplayName("Rechaza un nombre duplicado")
    void DeberiaLanzarNombreDuplicado() {
        when(dao.existePorNombreInsensible("Nombre existente")).thenReturn(true);

        assertThrows(NombreDuplicadoException.class,
                () -> validators.existePorNombreInsensible("Nombre existente"));  }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Acepta un código disponible y consulta el valor normalizado")
    void DeberiaAceptarCodigoNoDuplicado() {
        when(dao.existePorCodigoInsensible("FAC-2")).thenReturn(false);

        assertDoesNotThrow(() -> validators.existeCodigoInsensible(" FAC-2 "));

        verify(dao).existePorCodigoInsensible("FAC-2");    }
//--------------------------------------------------------------------
    @Test
    @DisplayName("Rechaza un código duplicado")
    void DeberiaLanzarCodigoDuplicado() {
        when(dao.existePorCodigoInsensible("FAC-1")).thenReturn(true);

        assertThrows(CodigoDuplicadoException.class,
                () -> validators.existeCodigoInsensible("FAC-1"));
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Valida la disponibilidad del orden dentro de una competencia")
    void DeberiaAceptarNroOrden() {
        when(dao.existeNroOrdenPorCompetencia((short) 2, 20L)).thenReturn(false);

        assertDoesNotThrow(() -> validators.existeOrdenPorCompetencia((short) 2, 20L));

        verify(dao).existeNroOrdenPorCompetencia((short) 2, 20L);
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Rechaza un orden ya asignado en la competencia")
    void DeberiaRechazarNroOrden() {
        when(dao.existeNroOrdenPorCompetencia((short) 2, 20L)).thenReturn(true);

        assertThrows(NroOrdenDuplicadoException.class,
                () -> validators.existeOrdenPorCompetencia((short) 2, 20L));
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Devuelve null cuando no hay modificaciones")
    void DeberiaDevolverMapaVacio() {
        factorDtoCreate dto = crearDto(" Nombre   ACTUAL ", " Descripción actual ", "FAC-1");

        Map<String, String> resultado = validators.validarModificaciones(factor, dto);

        assertNull(resultado);
        verify(dao, never()).existePorNombreInsensible(" Nombre   ACTUAL ");
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Devuelve los cambios de nombre y descripción normalizados")
    void DeberiaDevolverMapaConAlgunElemento() {
        factorDtoCreate dto = crearDto("  Nombre   nuevo ", " Descripción   nueva ", " FAC-1 ");
        when(dao.existePorNombreInsensible("Nombre nuevo")).thenReturn(false);

        Map<String, String> resultado = validators.validarModificaciones(factor, dto);

        assertEquals(Map.of(
                "nombre", "Nombre nuevo",
                "descripcion", "Descripción nueva"
        ), resultado);
        verify(dao).existePorNombreInsensible("Nombre nuevo");
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Rechaza un nombre nuevo duplicado al modificar")
    void DeberiaLanzaNombreDuplicado() {
        factorDtoCreate dto = crearDto("Nombre existente", "Descripción actualizada", "FAC-1");
        when(dao.existePorNombreInsensible("Nombre existente")).thenReturn(true);

        assertThrows(NombreDuplicadoException.class,
                () -> validators.validarModificaciones(factor, dto));
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("No permite modificar el código del factor")
    void DeberiaLanzarIntegridadViolada() {
        factorDtoCreate dto = crearDto("Nombre actual", "Descripción actual", "FAC-2");

        assertThrows(IntegridadComprometidaException.class,
                () -> validators.validarModificaciones(factor, dto));

        verify(dao, never()).existePorNombreInsensible("Nombre actual");
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Acepta criterios de búsqueda con factor o competencia")
    void DeberiaFinalizarSinExcepciones() {
        assertDoesNotThrow(() -> validators.validarCriterios(
                new factorFiltrosDto(null, "comunicación")));
        assertDoesNotThrow(() -> validators.validarCriterios(
                new factorFiltrosDto("Liderazgo", null)));
    }
//--------------------------------------------------------------------

    @Test
    @DisplayName("Rechaza criterios de búsqueda vacíos")
    void DeberiaLanzarFiltroVacio() {
        assertThrows(FiltroVacioException.class,
                () -> validators.validarCriterios(new factorFiltrosDto(" ", null)));
    }

//--------------------------------------------------------------------
//--------------------------------------------------------------------

    private factorDtoCreate crearDto(String nombre, String descripcion, String codigo) {
        return new factorDtoCreate(20L, codigo, nombre, descripcion, (short) 1);
    }
}
