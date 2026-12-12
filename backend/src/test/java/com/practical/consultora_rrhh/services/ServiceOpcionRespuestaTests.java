package com.practical.consultora_rrhh.services;

import com.practical.consultora_rrhh.dto.request.auxiliar.opcionDtoCreate;
import com.practical.consultora_rrhh.dto.request.opcionRespuestaDtoCreate;
import com.practical.consultora_rrhh.dto.response.auxiliar.opcionDto;
import com.practical.consultora_rrhh.dto.response.opcionRespuestaDto;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.OrdenNoConsecutivoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NombreDuplicadoException;
import com.practical.consultora_rrhh.excepciones.genericas.AtributoInvalidoException;
import com.practical.consultora_rrhh.excepciones.genericas.ColeccionNotFoundException;
import com.practical.consultora_rrhh.excepciones.genericas.EntityNotFoundException;
import com.practical.consultora_rrhh.excepciones.genericas.EntidadEnUsoException;
import com.practical.consultora_rrhh.excepciones.genericas.IntegridadComprometidaException;
import com.practical.consultora_rrhh.interfaces.dao.IOpcionRespuestaDao;
import com.practical.consultora_rrhh.interfaces.services.IserviceAuditoria;
import com.practical.consultora_rrhh.modelo.clases.Opcion;
import com.practical.consultora_rrhh.modelo.clases.OpcionRespuesta;
import com.practical.consultora_rrhh.modelo.enums.tipoAuditoria;
import com.practical.consultora_rrhh.modelo.enums.tipo_campo_duplicado;
import com.practical.consultora_rrhh.services.mediator.PreguntaOpcionRMediator;
import com.practical.consultora_rrhh.validaciones.OpcionRespuestaValidators;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Testeando el servicio de opciones de respuesta")
class ServiceOpcionRespuestaTests {

    @InjectMocks
    private ServiceOpcionRespuesta service;

    @Mock       private IOpcionRespuestaDao dao;
    @Mock       private OpcionRespuestaValidators validators;
    @Mock       private PreguntaOpcionRMediator mediator;
    @Mock           private IserviceAuditoria auditoria;

    private opcionRespuestaDtoCreate dto;
    private List<opcionDtoCreate> opciones;

    @BeforeEach
    void setUp() {
        opciones = List.of(
                new opcionDtoCreate((short) 1, (short) 1, "Sí"),
                new opcionDtoCreate((short) 2, (short) 2, "No")
        );
        dto = new opcionRespuestaDtoCreate("Respuesta", "Descripción", opciones);
    }
//------------------------------------------------------------------------------------
//------------------------------------------------------------------------------------
    @Nested
    @DisplayName("Test del metodo guardar del servicio")
    class CrearOpcionRespuesta {

        @Test
        @DisplayName("Guardado de una nueva opcion de respuesta en el sistema existosamente")
        void DeberiaRetornarOpcionRespuestaDto() {
            when(dao.existePorNombreInsensible("Respuesta")).thenReturn(false);
            when(dao.guardar(any(OpcionRespuesta.class)))
                    .thenAnswer(invocacion -> invocacion.getArgument(0));

            opcionRespuestaDto resultado = service.guardar(dto);

            assertEquals("Respuesta", resultado.nombre());
            assertEquals("Descripción", resultado.descripcion());
            assertEquals(opciones.size(), resultado.opciones().size());
            verify(validators).validarCampoDuplicado(
                    "Respuesta", false, tipo_campo_duplicado.NOMBRE);
            verify(validators).validarFormatoOpciones(opciones);
            verify(dao).guardar(any(OpcionRespuesta.class));
        }
//------------------------------------------------------------------------------------

        @Test
        @DisplayName("Nombre Duplicado")
        void DeberiaRetornarDuplicadoException() {
            when(dao.existePorNombreInsensible("Respuesta")).thenReturn(true);
            doThrow(new NombreDuplicadoException("nombre duplicado"))
                    .when(validators).validarCampoDuplicado(
                            "Respuesta", true, tipo_campo_duplicado.NOMBRE);

            assertThrows(NombreDuplicadoException.class, () -> service.guardar(dto));

            verify(dao, never()).guardar(any(OpcionRespuesta.class));
            verify(validators, never()).validarFormatoOpciones(any());
        }
//------------------------------------------------------------------------------------

        @Test
        @DisplayName("formato de opciones invalido")
        void DeberiaLanzarExcepcionElFormatoOpciones() {
            when(dao.existePorNombreInsensible("Respuesta")).thenReturn(false);
            doThrow(new OrdenNoConsecutivoException("orden inválido"))
                    .when(validators).validarFormatoOpciones(opciones);

            assertThrows(OrdenNoConsecutivoException.class, () -> service.guardar(dto));

            verify(dao, never()).guardar(any(OpcionRespuesta.class));
        }
    }
//------------------------------------------------------------------------------------
//------------------------------------------------------------------------------------
@Nested
    @DisplayName("modificar una Opcion de Respuesta")
    class ModificarOpcionRespuesta {

        @Test
        @DisplayName("No modifica el nombre de una respuesta existente")
        void DeberiaRetornarAtributoInvalido() {
            OpcionRespuesta actual = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(actual));
            opcionRespuestaDtoCreate solicitud = new opcionRespuestaDtoCreate(
                    "Otro nombre", dto.descripcion(), opciones);

            assertThrows(AtributoInvalidoException.class,
                    () -> service.actualizar(5L, solicitud));

            verify(validators, never()).validarFormatoModificaciones(any(), any());
            verify(dao, never()).actualizar(any(), any(), any());
        }
//------------------------------------------------------------------------------------

        @Test
        @DisplayName("No se encontraron modificaciones")
        void DeberiaDevolverLaMismaEntidad() {
            OpcionRespuesta actual = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(actual));
            when(validators.validarFormatoModificaciones(actual, dto)).thenReturn(false);
            when(validators.validarAlteracionOpcion(5L, actual.getOpciones(), opciones))
                    .thenReturn(List.of());

            opcionRespuestaDto resultado = service.actualizar(5L, dto);

            assertEquals(5L, resultado.id());
            assertEquals("Respuesta", resultado.nombre());
            verify(dao, never()).actualizar(any(), any(), any());
        }
//-----------------------------------------------------------------------
        @Test
  @DisplayName("actualiza la entidad en la bdd y la retorna")
        void DeberiaDevolverOpcionRespuestaDtoActualizada() {
            OpcionRespuesta actual = crearEntidad(dto, 5L);
            List<opcionDto> opcionesModificadas = List.of(
                    new opcionDto((short) 1, (short) 1, "De acuerdo"),
                    new opcionDto((short) 2, (short) 2, "En desacuerdo")
            );
            opcionRespuestaDtoCreate solicitud = new opcionRespuestaDtoCreate(
                    "Respuesta", "Descripción nueva", opciones);
            OpcionRespuesta actualizada = crearEntidad(solicitud, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(actual));
            when(validators.validarFormatoModificaciones(actual, solicitud)).thenReturn(true);
            when(validators.validarAlteracionOpcion(5L, actual.getOpciones(), opciones))
                    .thenReturn(opcionesModificadas);
            when(dao.actualizar("Descripción nueva", actual, opcionesModificadas))
                    .thenReturn(actualizada);

            opcionRespuestaDto resultado = service.actualizar(5L, solicitud);

            assertEquals("Descripción nueva", resultado.descripcion());
            verify(dao).actualizar("Descripción nueva", actual, opcionesModificadas);
        }
//-----------------------------------------------------------------------
        @Test
        @DisplayName("Errores en la actualizacion del listado de opciones")
        void DeberiaLanzarViolacionDeIntegridad() {
            OpcionRespuesta actual = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(actual));
            when(validators.validarFormatoModificaciones(actual, dto)).thenReturn(true);
            when(validators.validarAlteracionOpcion(5L, actual.getOpciones(), opciones))
                    .thenReturn(List.of());
            when(dao.actualizar("Descripción", actual, List.of()))
                    .thenThrow(new DataIntegrityViolationException("integridad"));

            assertThrows(IntegridadComprometidaException.class,
                    () -> service.actualizar(5L, dto));  }
    }
//-----------------------------------------------------------------------
//-----------------------------------------------------------------------
   @Nested
    @DisplayName("Consultas")
    class Consultas {

        @Test
        @DisplayName("obtiene un dto mediante el identificador")
        void deberiaRetornarUnDto() {
            OpcionRespuesta entidad = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(entidad));

            opcionRespuestaDto resultado = service.obtenerPorId(5L);

            assertEquals(5L, resultado.id());
            assertEquals("Respuesta", resultado.nombre());
        }
//-----------------------------------------------------------------------
        @Test
        @DisplayName("Entidad no encontrada en el sistema")
        void DeberiaLanzarEntidadNoEncontrada() {
            when(dao.obtenerPorId(5L)).thenReturn(Optional.empty());

            assertThrows(EntityNotFoundException.class, () -> service.obtenerPorId(5L));
        }
//-----------------------------------------------------------------------
        @Test
        @DisplayName("No existe un conjunto de datos")
        void DeberiaLanzarColeccionVacia() {
            when(dao.obtenerTodos()).thenReturn(List.of());

            assertThrows(ColeccionNotFoundException.class, service::obtenerTodos);
        }
//-----------------------------------------------------------------------
@Test
        @DisplayName("Coleccion de OpcionRespuesta")
        void DeberiaRetornarColeccionDeDto() {
            when(dao.obtenerTodos()).thenReturn(List.of(crearEntidad(dto, 5L)));

            List<opcionRespuestaDto> resultado = service.obtenerTodos();

            assertEquals(1, resultado.size());
        }
//-----------------------------------------------------------------------
 @Test
        @DisplayName("Coleccion de datos")
        void DeberiaRetornarTodo() {
            when(dao.obtenerTodos()).thenReturn(List.of(crearEntidad(dto, 5L)));

            assertEquals(1, service.obtenerPorNombre(" ").size());
            verify(dao, never()).obtenerPorNombreParcial(any());
 }
//-----------------------------------------------------------------------
        @Test
        @DisplayName("Busca por nombre parcial y encuentra resultados")
        void DeberiaRetornarAlguno() {
            when(dao.obtenerPorNombreParcial("Resp"))
                    .thenReturn(List.of(crearEntidad(dto, 5L)));

            List<opcionRespuestaDto> resultado = service.obtenerPorNombre("Resp");

            assertEquals(1, resultado.size());
            assertEquals("Respuesta", resultado.get(0).nombre());
            verify(dao).obtenerPorNombreParcial("Resp");
        }
//-----------------------------------------------------------------------
@Test
        @DisplayName("Busca por nombre parcial sin exito")
        void DeberiaLanzarColeccionNoEncontrada() {
            when(dao.obtenerPorNombreParcial("Inexistente")).thenReturn(List.of());

            assertThrows(ColeccionNotFoundException.class,
                    () -> service.obtenerPorNombre("Inexistente"));        }
    }
//-----------------------------------------------------------------------
//-----------------------------------------------------------------------

@Nested
    @DisplayName("Eliminar opciones de respuesta")
    class Eliminar {

        @Test
        @DisplayName("Entidad en uso")
        void DeberiaEvitarEliminacionLanzandoExcepcion() {
            OpcionRespuesta entidad = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(entidad));
            when(mediator.opcionRespuestaEnUso(5L)).thenReturn(true);

            assertThrows(EntidadEnUsoException.class, () -> service.eliminar(5L, 2L));

            verify(dao, never()).eliminar(entidad);
            verify(auditoria, never()).crearAuditoria(any());
        }
//-----------------------------------------------------------------------

@Test
        @DisplayName("Entidad eliminada")
        void DeberiaEliminarLaEntidad() {
            OpcionRespuesta entidad = crearEntidad(dto, 5L);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(entidad));
            when(mediator.opcionRespuestaEnUso(5L)).thenReturn(false);

            String resultado = service.eliminar(5L, 2L);

            assertTrue(resultado.contains("Respuesta"));
            verify(auditoria).crearAuditoria(any());
            verify(dao).eliminar(entidad);
        }
//-----------------------------------------------------------------------
        @Test
        @DisplayName("La entidad ya estaba eliminada")
        void    DeberiaRetornarMensajeInformandoElRegistroEliminado() {
            OpcionRespuesta entidad = crearEntidad(dto, 5L);
            entidad.setEliminacion(true);
            when(dao.obtenerPorId(5L)).thenReturn(Optional.of(entidad));
            when(mediator.opcionRespuestaEnUso(5L)).thenReturn(false);
            when(auditoria.buscarAuditor(5L, "Respuesta", tipoAuditoria.OPCION_RESPUESTA))
                    .thenReturn("Consultor");

            String resultado = service.eliminar(5L, 2L);

            assertTrue(resultado.contains("Consultor"));
            verify(dao, never()).eliminar(entidad);
            verify(auditoria, never()).crearAuditoria(any());
        }
    }
//-----------------------------------------------------------------------
//-----------------------------------------------------------------------

    private OpcionRespuesta crearEntidad(opcionRespuestaDtoCreate datos, Long id) {
        OpcionRespuesta entidad = new OpcionRespuesta(datos);
        entidad.setId(id);
        for (Opcion opcion : entidad.getOpciones()) {
            opcion.setOpcionRespuesta(entidad);
        }
        return entidad;
    }
}
