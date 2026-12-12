package com.practical.consultora_rrhh.services;

import com.practical.consultora_rrhh.dto.FiltrosBusqueda.factorFiltrosDto;
import com.practical.consultora_rrhh.dto.request.factorDtoCreate;
import com.practical.consultora_rrhh.dto.response.factorDto;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CodigoDuplicadoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NombreDuplicadoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NroOrdenDuplicadoException;
import com.practical.consultora_rrhh.excepciones.genericas.ColeccionNotFoundException;
import com.practical.consultora_rrhh.excepciones.genericas.EntityNotFoundException;
import com.practical.consultora_rrhh.interfaces.dao.IFactorDao;
import com.practical.consultora_rrhh.interfaces.services.IserviceAuditoria;
import com.practical.consultora_rrhh.modelo.clases.Competencia;
import com.practical.consultora_rrhh.modelo.clases.Factor;
import com.practical.consultora_rrhh.modelo.enums.tipoAuditoria;
import com.practical.consultora_rrhh.modelo.enums.tipoCompetencia;
import com.practical.consultora_rrhh.services.mediator.FactorCompetenciaMediator;
import com.practical.consultora_rrhh.services.mediator.FactorPreguntaMediator;
import com.practical.consultora_rrhh.validaciones.FactorValidators;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyShort;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Testeando el servicio de factores")
class ServiceFactorTests {

    @InjectMocks
    private ServiceFactor service;

    @Mock           private IFactorDao dao;
    @Mock           private FactorCompetenciaMediator mediatorCompetencia;
    @Mock           private FactorPreguntaMediator mediatorPreguntas;
    @Mock               private FactorValidators validators;
    @Mock               private IserviceAuditoria auditoria;
    private Competencia competencia;
    private factorDtoCreate dto;
    private Factor factor;

    @BeforeEach
    void setUp() {
        competencia = crearCompetencia(20L, "Competencia");
        dto = crearDto(20L, "FAC-1", "Factor", "Descripción suficientemente extensa del factor");
        factor = crearFactor(10L, competencia, "FAC-1", "Factor",
                "Descripción suficientemente extensa del factor", (short) 1);
    }
//--------------------------------------------------------------------------------
    @Nested
    @DisplayName("Test del metodo guardar del servicio")
    class CrearFactor {

        @Test
        @DisplayName("Guardado de un nuevo factor en el sistema exitosamente")
        void DeberiaRetornarFactorDto() {
            factorDtoCreate solicitud = crearDto(20L, " FAC-1 ", "  Factor   nuevo ",
                    " Descripción   suficientemente extensa del factor ");
            when(mediatorCompetencia.obtenerCompetencia(20L)).thenReturn(competencia);
          
            when(dao.guardar(any(Factor.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

            factorDto resultado = service.guardar(solicitud);

            assertEquals("FAC-1", resultado.codigo());
            assertEquals("Factor nuevo", resultado.nombre());
            assertEquals("Descripción suficientemente extensa del factor", resultado.descripcion());
            assertEquals(20L, resultado.competencia().id());
            verify(validators).existePorNombreInsensible("Factor nuevo");
            verify(validators).existeCodigoInsensible("FAC-1");
            verify(validators).existeOrdenPorCompetencia((short) 1, 20L);
            verify(dao).guardar(any(Factor.class));
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Competencia no encontrada")
        void DeberiaRetornarCompetenciaNoEncontrada() {
            when(mediatorCompetencia.obtenerCompetencia(20L))
                    .thenThrow(new EntityNotFoundException("Competencia inexistente"));

            assertThrows(EntityNotFoundException.class, () -> service.guardar(dto));

            verify(validators, never()).existePorNombreInsensible(any());
            verify(dao, never()).guardar(any(Factor.class));
        }
//--------------------------------------------------------------------------------

          @Test
        @DisplayName("Nombre Duplicado")
        void DeberiaRetornarNombreDuplicado() {
             when(mediatorCompetencia.obtenerCompetencia(20L)).thenReturn(competencia);
         doThrow(NombreDuplicadoException.class)
         .when(validators).existePorNombreInsensible(dto.nombre());
assertThrows(NombreDuplicadoException.class,()->service.guardar(dto));
verify(validators,never()).existeCodigoInsensible(any());
verify(validators,never()).existeOrdenPorCompetencia(anyShort(),anyLong());
verify(dao,never()).guardar(factor);
        }
//--------------------------------------------------------------------------------
 
        @Test
        @DisplayName("Codigo Duplicado")
        void DeberiaRetornarCodigoDuplicado() {
             when(mediatorCompetencia.obtenerCompetencia(20L)).thenReturn(competencia);
                 doThrow(CodigoDuplicadoException.class)
         .when(validators).existeCodigoInsensible(dto.codigo());
assertThrows(CodigoDuplicadoException.class,()->service.guardar(dto));
verify(validators).existePorNombreInsensible(dto.nombre());
verify(validators,never()).existeOrdenPorCompetencia(anyShort(),anyLong());
verify(dao,never()).guardar(factor);
        }
//--------------------------------------------------------------------------------

          @Test
        @DisplayName("Nro de Orden Existente")
        void DeberiaRetornarQueYaExisteElordenParaLaCompetencia() {
             when(mediatorCompetencia.obtenerCompetencia(20L)).thenReturn(competencia);
         doThrow(NroOrdenDuplicadoException.class)
         .when(validators).existeOrdenPorCompetencia((short)1, 20L);
            assertThrows(NroOrdenDuplicadoException.class, () -> service.guardar(dto));
            verify(dao, never()).guardar(any(Factor.class));
        }
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    @Nested
    @DisplayName("modificar un Factor")
    class ModificarFactor {

        @Test
        @DisplayName("No se encontraron modificaciones")
        void DeberiaDevolverLaMismaEntidad() {
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));
            when(validators.validarModificaciones(factor, dto)).thenReturn(null);

            factorDto resultado = service.actualizar(10L, dto);

            assertEquals("Factor", resultado.nombre());
            assertEquals((short) 1, resultado.orden());
            verify(dao, never()).actualizar(any(), any(), any(), any());
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Actualiza la entidad y la retorna")
        void DeberiaDevolverFactorDtoActualizado() {
            Map<String, String> cambios = Map.of(
                    "nombre", "Factor renovado",
                    "descripcion", "Descripción actualizada suficientemente extensa"
            );
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));
            when(dao.actualizar(factor, cambios, null, (short) 2)).thenAnswer(invocacion -> {
                factor.setNombre(cambios.get("nombre"));
                factor.setDescripcion(cambios.get("descripcion"));
                factor.setOrden((short) 2);
                return factor;
            });
            factorDtoCreate solicitudConOrden = crearDto(20L, "FAC-1", "Factor renovado",
                    "Descripción actualizada suficientemente extensa", (short) 2);
            when(validators.validarModificaciones(factor, solicitudConOrden)).thenReturn(cambios);

            factorDto resultado = service.actualizar(10L, solicitudConOrden);

            assertEquals("Factor renovado", resultado.nombre());
            assertEquals("Descripción actualizada suficientemente extensa", resultado.descripcion());
            assertEquals((short) 2, resultado.orden());
            verify(validators).existeOrdenPorCompetencia((short) 2, 20L);
            verify(dao).actualizar(factor, cambios, null, (short) 2);
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Actualiza la competencia y el orden del factor")
        void DeberiaActualizarLaCompetenciaDelFactor() {
            Competencia nuevaCompetencia = crearCompetencia(21L, "Nueva competencia");
            factorDtoCreate solicitud = crearDto(21L, "FAC-1", "Factor", factor.getDescripcion(),
                    (short) 3);
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));
            when(validators.validarModificaciones(factor, solicitud)).thenReturn(null);
            when(mediatorCompetencia.obtenerCompetencia(21L)).thenReturn(nuevaCompetencia);
            when(dao.actualizar(factor, null, nuevaCompetencia, (short) 3))
                    .thenAnswer(invocacion -> {
                        factor.setCompetencia(nuevaCompetencia);
                        factor.setOrden((short) 3);
                        return factor;
                    });

            factorDto resultado = service.actualizar(10L, solicitud);

            assertEquals(21L, resultado.competencia().id());
            assertEquals((short) 3, resultado.orden());
            verify(validators).existeOrdenPorCompetencia((short) 3, 21L);
            verify(dao).actualizar(factor, null, nuevaCompetencia, (short) 3);
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Entidad no encontrada en el sistema")
        void DeberiaLanzarEntidadNoEncontrada() {
            when(dao.obtenerPorId(10L)).thenReturn(Optional.empty());

            assertThrows(EntityNotFoundException.class,
                    () -> service.actualizar(10L, dto));

            verify(validators, never()).validarModificaciones(any(), any());
        }
    }
//--------------------------------------------------------------------------------

    @Nested
    @DisplayName("Consultas")
    class Consultas {

        @Test
        @DisplayName("Coleccion de factores")
        void DeberiaRetornarColeccionDeDto() {
            when(dao.obtenerTodos()).thenReturn(List.of(factor));

            List<factorDto> resultado = service.obtenerTodos();

            assertEquals(1, resultado.size());
            assertEquals("Factor", resultado.get(0).nombre());
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Obtiene un dto mediante el identificador")
        void DeberiaRetornarUnDto() {
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));

            assertEquals("Factor", service.obtenerPorId(10L).nombre());
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Valida la existencia de la entidad")
        void DeberiaValidarLaExistenciaDeLaEntidad() {
            when(dao.existePorId(10L)).thenReturn(true);

            service.validarEntidad(10L);

            verify(dao).existePorId(10L);
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Entidad no encontrada al validar su identificador")
        void DeberiaLanzarEntidadNoEncontradaAlValidarId() {
            when(dao.existePorId(10L)).thenReturn(false);

            assertThrows(EntityNotFoundException.class, () -> service.validarEntidad(10L));
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Busca factores con los criterios recibidos")
        void DeberiaRetornarResultadosDeBusqueda() {
            factorFiltrosDto filtros = new factorFiltrosDto("Competencia", "Factor");
            when(dao.buscar("Factor", "Competencia")).thenReturn(List.of(factor));

            List<factorDto> resultado = service.buscar(filtros);

            assertEquals(1, resultado.size());
            assertEquals("Factor", resultado.get(0).nombre());
            verify(validators).validarCriterios(filtros);
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Busca factores sin exito")
        void DeberiaLanzarColeccionNoEncontrada() {
            when(dao.buscar("No existe", null)).thenReturn(List.of());

            assertThrows(ColeccionNotFoundException.class,
                    () -> service.buscar(new factorFiltrosDto(null, "No existe")));
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("Valida si la competencia está en uso")
        void DeberiaRetornarSiLaCompetenciaEstaEnUso() {
            when(dao.existeCompetenciaEnUso(20L)).thenReturn(true);

            assertTrue(service.validarCompetenciaEnUso(20L));

            verify(dao).existeCompetenciaEnUso(20L);
        }
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    @Nested
    @DisplayName("Eliminar factores")
    class Eliminar {

        @Test
        @DisplayName("Elimina la entidad y registra la auditoría")
        void DeberiaEliminarLaEntidad() {
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));
            when(mediatorPreguntas.eliminarPreguntas(10L, 2L))
                    .thenReturn(List.of("Preguntas eliminadas"));

            String resultado = service.eliminar(10L, 2L);

            assertTrue(resultado.contains("Factor"));
            assertTrue(resultado.contains("Preguntas eliminadas"));
            verify(mediatorPreguntas).eliminarPreguntas(10L, 2L);
            verify(auditoria).crearAuditoria(any());
            verify(dao).eliminar(factor);
        }
//--------------------------------------------------------------------------------

        @Test
        @DisplayName("La entidad ya estaba eliminada")
        void DeberiaRetornarMensajeInformandoElRegistroEliminado() {
            factor.setEliminacion(true);
            when(dao.obtenerPorId(10L)).thenReturn(Optional.of(factor));
            when(auditoria.buscarAuditor(10L, "Factor", tipoAuditoria.FACTOR))
                    .thenReturn("Consultor");

            String resultado = service.eliminar(10L, 2L);

            assertTrue(resultado.contains("Consultor"));
            verify(mediatorPreguntas, never()).eliminarPreguntas(anyLong(), anyLong());
            verify(auditoria, never()).crearAuditoria(any());
            verify(dao, never()).eliminar(factor);
        }
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    private Competencia crearCompetencia(Long id, String nombre) {
        return Competencia.builder()
                .id(id)
                .codigo("COMP-" + id)
                .nombre(nombre)
                .descripcion("Descripción de competencia")
                .tipoCompetencia(tipoCompetencia.TECNICA)
                .build();
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    private Factor crearFactor(Long id, Competencia competencia, String codigo, String nombre,
                               String descripcion, short orden) {
        return Factor.builder()
                .id(id)
                .competencia(competencia)
                .codigo(codigo)
                .nombre(nombre)
                .descripcion(descripcion)
                .orden(orden)
                .eliminacion(false)
                .build();
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    private factorDtoCreate crearDto(Long idCompetencia, String codigo, String nombre,
                                    String descripcion) {
        return crearDto(idCompetencia, codigo, nombre, descripcion, (short) 1);
    }
//--------------------------------------------------------------------------------
//--------------------------------------------------------------------------------

    private factorDtoCreate crearDto(Long idCompetencia, String codigo, String nombre,
                                    String descripcion, Short orden) {
        return new factorDtoCreate(idCompetencia, codigo, nombre, descripcion, orden);
    }
}
