package com.practical.consultora_rrhh.services;


import com.practical.consultora_rrhh.dto.FiltrosBusqueda.preguntaFiltrosDto;
import com.practical.consultora_rrhh.dto.request.preguntaDtoCreate;
import com.practical.consultora_rrhh.dto.response.preguntaDto;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CantidadOpcionesInvalidException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.SumaPonderacionesInvalidException;
import com.practical.consultora_rrhh.excepciones.genericas.ColeccionNotFoundException;
import com.practical.consultora_rrhh.excepciones.genericas.DuplicadoException;
import com.practical.consultora_rrhh.excepciones.genericas.EntityNotFoundException;
import com.practical.consultora_rrhh.excepciones.genericas.FiltroVacioException;
import com.practical.consultora_rrhh.excepciones.genericas.IntegridadComprometidaException;
import com.practical.consultora_rrhh.interfaces.dao.IPreguntaDao;
import com.practical.consultora_rrhh.interfaces.services.IserviceAuditoria;
import com.practical.consultora_rrhh.interfaces.services.IserviceFactor;
import com.practical.consultora_rrhh.modelo.clases.Factor;
import com.practical.consultora_rrhh.modelo.clases.Opcion;
import com.practical.consultora_rrhh.modelo.clases.OpcionRespuesta;
import com.practical.consultora_rrhh.modelo.clases.Ponderacion;
import com.practical.consultora_rrhh.modelo.clases.Pregunta;
import com.practical.consultora_rrhh.modelo.enums.tipoAuditoria;
import com.practical.consultora_rrhh.modelo.enums.tipoCompetencia;
import com.practical.consultora_rrhh.modelo.clases.Competencia;

import com.practical.consultora_rrhh.services.mediator.CuestionarioPreguntaMediator;
import com.practical.consultora_rrhh.services.mediator.FactorPreguntaMediator;
import com.practical.consultora_rrhh.services.mediator.PreguntaOpcionRMediator;
import com.practical.consultora_rrhh.validaciones.PreguntaValidators;
import com.practical.consultora_rrhh.validaciones.internas.PonderacionValidators;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

@ExtendWith(MockitoExtension.class)
@DisplayName("Validaciones para los servicios ofrecidos por ServicePregunta")
public class ServicePreguntaTests {
    @InjectMocks     private ServicePregunta servicePregunta;
    @Mock private PreguntaValidators validators;
    @Mock private PonderacionValidators ponderacionValidators;
    @Mock private IPreguntaDao dao;
    @Mock private IserviceFactor serviceFactor;
    @Mock private PreguntaOpcionRMediator mediador;
    @Mock private FactorPreguntaMediator factorPreguntaMediator;
    @Mock private IserviceAuditoria auditoria;
    @Mock private CuestionarioPreguntaMediator cuestionarioMediator;
 //-----------------------------------------------------------
 //---------------Entidades Auxiliares----------------------------------------------
Competencia c = Competencia.builder().codigo("fafa").descripcion("af")
        .eliminacion(false).id(1L).nombre("dfsd").tipoCompetencia(tipoCompetencia.TECNICA).build();
Factor f = Factor.builder().codigo("dfsdfd").competencia(c).descripcion("adsa").build();

String titulo = "duda de comunicacion", pregunta = "¿Cual es el servicio de comunicacion mas rapido";
String descripcion = """
            Lorem ipsum dolor sit amet,consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
              aute irure dolor in reprehenderit in voluptate velit esse.""";

List<Short> ponderacionesValidas = List.of((short) 1, (short) 2, (short) 3, (short) 4);
List<Short> ponderacionesInvalidas = List.of((short) 2, (short) 1);
List<Short> ponderacionesValidas2 = List.of((short) 1, (short) 2, (short) 2, (short) 4, (short) 1);

OpcionRespuesta opcion = mock(OpcionRespuesta.class);
OpcionRespuesta opcion2 = mock(OpcionRespuesta.class);

List<Opcion> opciones = List.of(mock(Opcion.class), mock(Opcion.class), mock(Opcion.class), mock(Opcion.class));
List<Opcion> opciones2 = List.of(mock(Opcion.class), mock(Opcion.class), mock(Opcion.class), mock(Opcion.class), mock(Opcion.class));

List<Ponderacion> list = List.of(mock(Ponderacion.class), mock(Ponderacion.class),
        mock(Ponderacion.class), mock(Ponderacion.class));

Pregunta p = Pregunta.builder().id(1L).descripcion(descripcion)
        .nombre(titulo).pregunta(pregunta).factor(f).eliminacion(false)
        .opcionRespuesta(opcion).ponderaciones(list).build();

preguntaDtoCreate dtoInvalido = new preguntaDtoCreate(1L, titulo, pregunta, descripcion, 1L, ponderacionesInvalidas);
preguntaDtoCreate dtoValido = new preguntaDtoCreate(1L, titulo, pregunta, descripcion, 1L, ponderacionesValidas);
preguntaDtoCreate dtoValido2 = new preguntaDtoCreate(1L, titulo, pregunta, descripcion, 1L, ponderacionesValidas2);

@BeforeEach
void setUp() {
    lenient().when(opcion.getOpciones()).thenReturn(opciones);
    lenient().when(opcion2.getOpciones()).thenReturn(opciones2);

}

//------------------------------------------------------------------
    //verificar Factor no encontrado
    private void verificarFactorNoEncontrado(Executable llamadaAlServicio) {
    when(serviceFactor.obtenerEntidad(anyLong()))
        .thenThrow(new EntityNotFoundException("Factor inexistente"));
    assertThrows(EntityNotFoundException.class, llamadaAlServicio);}
//------------------------------------------------------------------
//verificar opcion de respuesta no encontrada
private void verificarOpcionRespuestaNoEncontrado(Executable llamadaAlServicio) {
    when(mediador.obtenerEntidad(anyLong()))
        .thenThrow(new EntityNotFoundException("OpcionRespuesta inexistente"));
    assertThrows(EntityNotFoundException.class, llamadaAlServicio);}
//------------------------------------------------------------------
    private void verificarPreguntaNoEncontrada(Executable llamadaAlServicio) {
        Optional<Pregunta> p=Optional.empty();
    when(dao.obtenerPorId(anyLong()))
       .thenReturn(p);
    assertThrows(EntityNotFoundException.class,llamadaAlServicio);}
//----------------------------CREAR PREGUNTA--------------------------------------
@Nested
@DisplayName("Tests  del metodo guardar del servicio")
public class CrearPregunta {
    //------------------------------El factor recibido no existe en la bdd-------------------------------------------------
    @Test
    @DisplayName("El id recibido en la peticion no corresponde a una entidad valida de la bdd")
    public void DeberiaRetornarFactorNoEncontrado() {verificarFactorNoEncontrado(() -> servicePregunta.guardar(dtoValido));}
//------------------------Nombre o pregunta duplicada para el factor y la competencia asociados-------------------------
@Test
@DisplayName("El nombre ya existe asociado a ese factor y competencia")
public void DeberiaRetornarNombreDuplicado() {
  when(serviceFactor.obtenerEntidad(1l))
        .thenReturn(f);
         when(validators.validacionInicial(dtoInvalido,f))
            .thenThrow(new DuplicadoException("Nombre existente para ese factor y competencia"));
assertThrows(DuplicadoException.class,() -> servicePregunta.guardar(dtoInvalido));}
//----------------------------------------------------------------------------
    @Test
@DisplayName("La pregunta ya existe asociado a ese factor y competencia")
public void DeberiaRetornarPreguntaDuplicada() {
  when(serviceFactor.obtenerEntidad(1l))
        .thenReturn(f);
         when(validators.validacionInicial(dtoInvalido,f))
            .thenThrow(new DuplicadoException("Pregunta existente para ese factor y competencia"));
assertThrows(DuplicadoException.class,() -> servicePregunta.guardar(dtoInvalido));    }
//------------------------------La suma de los puntajes recibidos por exceso o defecto no llega a dar 10-------------------------------------------------
@Test
@DisplayName("La suma de puntajes recibidos es distinto de 10")
public void DeberiaRetornarSumaPonderacionesInvalidas() {
    when(serviceFactor.obtenerEntidad(anyLong())).thenReturn(f);
    when(validators.validacionInicial(dtoInvalido,f)).thenThrow(new SumaPonderacionesInvalidException("Suma de puntajes invalida"));

assertThrows(SumaPonderacionesInvalidException.class,() ->servicePregunta.guardar(dtoInvalido));}
//------------------------------La opcion recibida no existe en la bdd-------------------------------------------------
@Test
public void DeberiaRetornarOpcionRespuestaNoEncontrada() {
     when(serviceFactor.obtenerEntidad(1L)).thenReturn(f);

when(validators.validacionInicial(any(), any())).thenReturn(Map.of("titulo", "titulo", "pregunta", "pregunta"));

verificarOpcionRespuestaNoEncontrado(()->servicePregunta.guardar(dtoInvalido));
 }
//------------------------------La cantidad de ponderaciones recibida no coincide con la cantidad de opciones de la respuesta-------------------------------------------------
@Test
public void DeberiaRetornarCantidadPonderacionesInvalidas() {
      when(serviceFactor.obtenerEntidad(anyLong())).thenReturn(f);
    when(validators.validacionInicial(any(), any())).thenReturn(Map.of("titulo", "titulo", "pregunta", "pregunta"));
when(mediador.obtenerEntidad(anyLong())).thenReturn(opcion);
assertThrows(CantidadOpcionesInvalidException.class,() -> servicePregunta.guardar(dtoValido2));
}
//----------------------------------------------------------------------------
   
@Test
@DisplayName("Guardado de una nueva pregunta en el sistema exitosamente")
public void DeberiaRetornarPreguntaDto() {
      when(serviceFactor.obtenerEntidad(anyLong())).thenReturn(f);
    when(validators.validacionInicial(any(), any())).thenReturn(Map.of("titulo", titulo, "pregunta", pregunta));

when(mediador.obtenerEntidad(1L)).thenReturn(opcion);
when(ponderacionValidators.construirPonderaciones(ponderacionesValidas, opcion.getOpciones(), 1L))
   .thenReturn(list);

   // Simular la persistencia
    when(dao.guardar(any(Pregunta.class)))
            .thenAnswer(invocacion -> {
                Pregunta p = invocacion.getArgument(0);
                p.setId(1L);
                return p;  });
    preguntaDto guardada = servicePregunta.guardar(dtoValido);

    assertEquals(1L,guardada.id());
    assertEquals(titulo, guardada.nombre());
    assertEquals(pregunta, guardada.pregunta());
    assertEquals(descripcion, guardada.descripcion());

    verify(dao).guardar(any(Pregunta.class));
}
    }
//----------------------------------------------------------------------------
//----------------------------------------------------------------------------

@Nested 
@DisplayName("Tests del metodo eliminar del servicio")
public class eliminarPregunta{

@Test
public void DeberiaRetornarEntidadNoEncontrada() {
    verificarPreguntaNoEncontrada(()->servicePregunta.eliminar(1L,1L));}

@Test
public void DeberiaRetornarQueLaPreguntaYaFueEliminadaDelSistema() {
    String nombre = "hola";
    boolean eliminacion = true;
    String r = "john Doe";

    // Volvés a armar el objeto usando tus variables
    Pregunta pregunta = Pregunta.builder()
        .nombre(nombre)
        .eliminacion(eliminacion)
        .build();

    when(dao.obtenerPorId(1L)).thenReturn(Optional.of(pregunta));

    when(auditoria.buscarAuditor(1L, nombre, tipoAuditoria.PREGUNTA))
        .thenReturn(r);

    assertEquals("La pregunta: hola ya fue eliminado del sistema por el consultor " + r, servicePregunta.eliminar(1L, 1L));
}
@Test
public void DeberiaEliminarUnaPregunta() {
    String nombre = "hola";
    boolean eliminacion = false;
    String r = "john Doe";

    // Volvés a armar el objeto usando tus variables
    Pregunta pregunta = Pregunta.builder()
        .nombre(nombre)
        .eliminacion(eliminacion)
        .build();

    when(dao.obtenerPorId(1L)).thenReturn(Optional.of(pregunta));   
    assertEquals("Los datos de la Pregunta: hola han sido eliminados del sistema", servicePregunta.eliminar(1L, 1L));
}
}
//-------------------------------------------------------------------------------------------------------------------
//-------------------------------------------------------------------------------------------------------------------

@Nested
@DisplayName("Tests del metoodo actualizar del servicio")
public class ModificarPregunta {
    @Test
    @DisplayName("El identificador recibido no corresponde a una entidad de la bdd")
    public void DeberiaRetornarPreguntaNoEncontrada() {    verificarPreguntaNoEncontrada(()->servicePregunta.actualizar(1L,dtoValido));    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("El campo modificado ya existe en la bdd con esas relaciones")
    public void DeberiaPropagarErrorDeValidacionDeModificaciones() {
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(validators.validarModificacion(p, dtoValido))
                .thenThrow(new DuplicadoException("Título o pregunta duplicados"));

        assertThrows(DuplicadoException.class,
                () -> servicePregunta.actualizar(1L, dtoValido));
        verify(dao).obtenerPorId(1L);
        verifyNoMoreInteractions(dao);
    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
 @DisplayName("Se intento modificar el factor asociado a la pregunta")
    public void DeberiaRetornarErrorIntegridad() {
            preguntaDtoCreate dtoconOtroFactor = new preguntaDtoCreate(
                2L, titulo, pregunta, descripcion, 1L, ponderacionesValidas2);
      
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(validators.validarModificacion(p, dtoconOtroFactor))
                .thenThrow(new IntegridadComprometidaException("Título o pregunta duplicados"));

        assertThrows(IntegridadComprometidaException.class,
                () -> servicePregunta.actualizar(1L, dtoconOtroFactor));
        verify(dao).obtenerPorId(1L);
        verifyNoMoreInteractions(dao);
    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("La nueva configuracion de opciones no existe en el sistema")
    public void DeberiaRetornarOpcionRespuestaNoEncontradaAlCambiarConfiguracion() {
        preguntaDtoCreate dtoConOtraOpcion = new preguntaDtoCreate(
                1L, titulo, pregunta, descripcion, 2L, ponderacionesValidas2);

        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(opcion.getId()).thenReturn(1L);
        when(validators.validarModificacion(p, dtoConOtraOpcion)).thenReturn(Map.of());
        verificarOpcionRespuestaNoEncontrado(()->servicePregunta.actualizar(1L, dtoConOtraOpcion));
         }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("La suma de ponderaciones recibida no cumple con los requisitos")
    public void DeberiaRetornarSumaPonderacionesInvalidas() {
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(opcion.getId()).thenReturn(1L);
        when(validators.validarModificacion(p, dtoValido)).thenReturn(Map.of());
        when(validators.validarOpcionRespuesta(p, dtoValido, null)).thenReturn(null);
        doThrow(new SumaPonderacionesInvalidException("Suma de puntajes invalida"))
                .when(ponderacionValidators).ValidarPuntaje(ponderacionesValidas);

        assertThrows(SumaPonderacionesInvalidException.class,
                () -> servicePregunta.actualizar(1L, dtoValido));
        verify(dao).obtenerPorId(1L);
        verifyNoMoreInteractions(dao);
    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("No se cambiaron las ponderaciones ni opciones de respuesta")
    public void DeberiaActualizarPreguntaSinCambiosEnPonderaciones() {
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(opcion.getId()).thenReturn(1L);
        when(validators.validarModificacion(p, dtoValido)).thenReturn(Map.of());
        when(validators.validarOpcionRespuesta(p, dtoValido, null)).thenReturn(null);
        when(ponderacionValidators.validarModificacionPonderaciones(list, ponderacionesValidas))
                .thenReturn(false);
        when(dao.actualizar(p, null, null, null)).thenReturn(p);

        preguntaDto resultado = servicePregunta.actualizar(1L, dtoValido);

        assertEquals(1L, resultado.id());
        verify(dao).actualizar(p, null, null, null);
    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("Se modifico la ponderacion con la misma opcion de respuesta")
    public void DeberiaConstruirPonderacionesCuandoSeModificanLosPuntajes() {
        List<Short> puntajesModificados = List.of((short) 4, (short) 2, (short) 2, (short) 2);
        preguntaDtoCreate dtoConPuntajesModificados = new preguntaDtoCreate(
                1L, titulo, pregunta, descripcion, 1L, puntajesModificados);
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(opcion.getId()).thenReturn(1L);
        when(validators.validarModificacion(p, dtoConPuntajesModificados)).thenReturn(Map.of());
        when(validators.validarOpcionRespuesta(p, dtoConPuntajesModificados, null)).thenReturn(null);
        when(ponderacionValidators.validarModificacionPonderaciones(list, puntajesModificados))
                .thenReturn(true);
        when(ponderacionValidators.construirPonderaciones(puntajesModificados, opciones, 1L))
                .thenReturn(list);
        when(dao.actualizar(p, null, null, list)).thenReturn(p);

        preguntaDto resultado = servicePregunta.actualizar(1L, dtoConPuntajesModificados);

        assertEquals(1L, resultado.id());
        verify(ponderacionValidators).construirPonderaciones(puntajesModificados, opciones, 1L);
        verify(dao).actualizar(p, null, null, list);
    }
//-------------------------------------------------------------------------------------------------------------------

    @Test
    @DisplayName("Se cambio la configuracion de opciones y se construyeron los nuevos puntajes")
    public void DeberiaConstruirPonderacionesAlCambiarConfiguracionDeOpciones() {
        preguntaDtoCreate dtoConOtraOpcion = new preguntaDtoCreate(
                1L, titulo, pregunta, descripcion, 2L, ponderacionesValidas2);
        Map<String, String> modificaciones = Map.of("nombre", "Nuevo título");
        when(dao.obtenerPorId(1L)).thenReturn(Optional.of(p));
        when(opcion.getId()).thenReturn(1L);
        when(validators.validarModificacion(p, dtoConOtraOpcion)).thenReturn(modificaciones);
        when(mediador.obtenerEntidad(2L)).thenReturn(opcion2);
        when(validators.validarOpcionRespuesta(p, dtoConOtraOpcion, opcion2)).thenReturn(opcion2);
        when(opcion2.getId()).thenReturn(2L);
        when(ponderacionValidators.construirPonderaciones(ponderacionesValidas2, opciones2, 2L))
                .thenReturn(list);
        when(dao.actualizar(p, modificaciones, opcion2, list)).thenReturn(p);

        preguntaDto resultado = servicePregunta.actualizar(1L, dtoConOtraOpcion);

        assertEquals(1L, resultado.id());
        verify(mediador).obtenerEntidad(2L);
        verify(dao).actualizar(p, modificaciones, opcion2, list);
    }
}


@Nested
@DisplayName("Test del metodo buscar del servicio")
public class BuscarPreguntas {
    @Test
    @DisplayName("El filtro recibido del controlador esta en blanco")
public void deberiaRetornarFiltroVacio(){
preguntaFiltrosDto filtros=new preguntaFiltrosDto(null,null,null);
doThrow(new FiltroVacioException())
.when(validators).validarCriterio(filtros);
assertThrows(FiltroVacioException.class,()-> servicePregunta.buscar(filtros));
verify(dao,never()).buscar(filtros);

}
   @Test
   @DisplayName("El resultado de busqueda no arrojo resultados")
public void deberiaRetornarColeccionEmpty(){
preguntaFiltrosDto filtros=new preguntaFiltrosDto("hola",null,null);
doNothing().when(validators).validarCriterio(filtros);
List<Pregunta> resultados=new ArrayList<>();
when(dao.buscar(filtros))
.thenReturn(resultados);

assertThrows(ColeccionNotFoundException.class,()-> servicePregunta.buscar(filtros));
verify(dao).buscar(filtros);

}
@Test
@DisplayName("El filtro de busqueda arrojo algunos resultados")
public void deberiaRetornarColeccion(){
    preguntaFiltrosDto filtros=new preguntaFiltrosDto("hola",null,null);
doNothing().when(validators).validarCriterio(filtros);
List<Pregunta> resultados=List.of(p);
when(dao.buscar(filtros))
.thenReturn(resultados);

List<preguntaDto> respuesta=servicePregunta.buscar(filtros);
assertNotNull(respuesta);
assertEquals(1, respuesta.size());
verify(dao).buscar(filtros);
    
}
}
@Nested
@DisplayName("Testeo del metodo para validar si existe una opcion de respuesta usada por alguna pregunta")
public class OpcionRespuesEnUso{
    @Test
    public void deberiaRetornarFalse(){
when(dao.existeOpcionRespuestaEnuso(1L))
.thenReturn(false);
boolean respuesta=servicePregunta.existeOpcionRespuestaEnUso(1L);
assertFalse(respuesta);
verify(dao).existeOpcionRespuestaEnuso(1L);
    }
        @Test
    public void deberiaRetornarTrue(){
when(dao.existeOpcionRespuestaEnuso(1L))
.thenReturn(true);
boolean respuesta=servicePregunta.existeOpcionRespuestaEnUso(1L);
assertTrue(respuesta);
verify(dao).existeOpcionRespuestaEnuso(1L);
    }
}

}