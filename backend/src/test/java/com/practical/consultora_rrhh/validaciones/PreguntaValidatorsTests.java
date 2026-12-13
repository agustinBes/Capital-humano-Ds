package com.practical.consultora_rrhh.validaciones;

import com.practical.consultora_rrhh.dto.request.preguntaDtoCreate;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CantidadOpcionesInvalidException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.NombreDuplicadoException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.PreguntaDuplicadaException;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.SumaPonderacionesInvalidException;
import com.practical.consultora_rrhh.excepciones.genericas.IntegridadComprometidaException;
import com.practical.consultora_rrhh.interfaces.dao.IPreguntaDao;
import com.practical.consultora_rrhh.modelo.clases.Competencia;
import com.practical.consultora_rrhh.modelo.clases.Factor;
import com.practical.consultora_rrhh.modelo.clases.Opcion;
import com.practical.consultora_rrhh.modelo.clases.OpcionRespuesta;
import com.practical.consultora_rrhh.modelo.clases.Pregunta;
import com.practical.consultora_rrhh.validaciones.internas.PonderacionValidators;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
public class PreguntaValidatorsTests {

    @Mock
    private IPreguntaDao dao;

    private PreguntaValidators validators;
    private Factor factor;

    @BeforeEach
    void setUp() {
        validators = new PreguntaValidators(dao, new PonderacionValidators());
        Competencia competencia = Competencia.builder()
                .id(20L)
                .build();
        factor = Factor.builder()
                .id(10L)
                .competencia(competencia)
                .build();
    }
//-----------------------------------------------------------------------------
//-----------------------------------------------------------------------------

    @Test
    @DisplayName("Devuelve el mapa con los campos normalizados")
    void DeberiaDevolverLosDatosNormalizados() {
        preguntaDtoCreate dto = crearDto("  Titulo   de prueba ", "  Pregunta   de prueba ", List.of(
                (short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existeNombrePorFactorInsensible("Titulo de prueba", 10L, 20L))
                .thenReturn(false);
        when(dao.existePreguntaPorFactorInsensible("Pregunta de prueba", 10L, 20L))
                .thenReturn(false);

        Map<String, String> resultado = validators.validacionInicial(dto, factor);

        assertEquals(Map.of(
                "titulo", dto.titulo(),
                "pregunta", dto.pregunta()
        ), resultado);
        verify(dao).existeNombrePorFactorInsensible("Titulo de prueba", 10L, 20L);
        verify(dao).existePreguntaPorFactorInsensible("Pregunta de prueba", 10L, 20L);
    }
//-------------------------------------------------------------------------------
    @Test
    
    void DeberiaLanzarNombreDuplicado() {
        preguntaDtoCreate dto = crearDto("Titulo repetido", "Pregunta nueva", List.of(
                (short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existeNombrePorFactorInsensible("Titulo repetido", 10L, 20L))
                .thenReturn(true);

        assertThrows(NombreDuplicadoException.class,
                () -> validators.validacionInicial(dto, factor));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaLanzarPreguntaDuplicada() {
        preguntaDtoCreate dto = crearDto("Titulo nuevo", "Pregunta repetida", List.of(
                (short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existeNombrePorFactorInsensible("Titulo nuevo", 10L, 20L))
                .thenReturn(false);
        when(dao.existePreguntaPorFactorInsensible("Pregunta repetida", 10L, 20L))
                .thenReturn(true);

        assertThrows(PreguntaDuplicadaException.class,
                () -> validators.validacionInicial(dto, factor));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaLanzarSumaInvalida() {
        preguntaDtoCreate dto = crearDto("Titulo nuevo", "Pregunta nueva", List.of(
                (short) 2, (short) 1));
        when(dao.existeNombrePorFactorInsensible("Titulo nuevo", 10L, 20L))
                .thenReturn(false);
        when(dao.existePreguntaPorFactorInsensible("Pregunta nueva", 10L, 20L))
                .thenReturn(false);

        assertThrows(SumaPonderacionesInvalidException.class,
                () -> validators.validacionInicial(dto, factor));
    }
//-------------------------------------------------------------------------------

    @Test 
    void DeberiaLanzarProblemaDeIntegridad(){
        Pregunta pregunta=Pregunta.builder().factor(factor).build();
        assertThrows(IntegridadComprometidaException.class,()->validators.validarFactor(pregunta,1L));
    }
//-------------------------------------------------------------------------------

     @Test 
    void DeberiaFinalizarCorrectamente(){
        Pregunta pregunta=Pregunta.builder().factor(factor).build();
        assertDoesNotThrow(()->validators.validarFactor(pregunta,10L));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaDevolverMapaVacio() {
        Pregunta actual = crearPregunta("Título actual", "Pregunta actual", "Descripción actual");
        preguntaDtoCreate dto = crearDto(10L, "  Título   actual ", "Pregunta actual",
                "Descripción actual", List.of((short) 1, (short) 2, (short) 3, (short) 4));

        Map<String, String> resultado = validators.validarModificacion(actual, dto);

        assertEquals(Map.of(), resultado);
        verify(dao, never()).existeNombrePorFactorInsensible(
                anyString(), anyLong(), anyLong());
        verify(dao, never()).existePreguntaPorFactorInsensible(
                anyString(), anyLong(), anyLong());
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaDevolverMapaConElementos() {
        Pregunta actual = crearPregunta("Título actual", "Pregunta actual", "Descripción actual");
        preguntaDtoCreate dto = crearDto(10L, "  Título   nuevo ", " Pregunta   nueva ",
                "Descripción nueva", List.of((short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existeNombrePorFactorInsensible("Título nuevo", 10L, 20L)).thenReturn(false);
        when(dao.existePreguntaPorFactorInsensible("Pregunta nueva", 10L, 20L)).thenReturn(false);

        Map<String, String> resultado = validators.validarModificacion(actual, dto);

        assertEquals(Map.of(
                "nombre", dto.titulo(),
                "pregunta", dto.pregunta(),
                "descripcion", dto.descripcion()
        ), resultado);
        verify(dao).existeNombrePorFactorInsensible("Título nuevo", 10L, 20L);
        verify(dao).existePreguntaPorFactorInsensible("Pregunta nueva", 10L, 20L);
    }

    @Test
    void DeberiaLanzarExcepcionIntegridad() {
        Pregunta actual = crearPregunta("Título actual", "Pregunta actual", "Descripción actual");
        preguntaDtoCreate dto = crearDto(11L, "Título actual", "Pregunta actual",
                "Descripción actual", List.of((short) 1, (short) 2, (short) 3, (short) 4));

        assertThrows(IntegridadComprometidaException.class,
                () -> validators.validarModificacion(actual, dto));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaLanzarExcepcionModificacionTituloDuplicada() {
        Pregunta actual = crearPregunta("Título actual", "Pregunta actual", "Descripción actual");
        preguntaDtoCreate dto = crearDto(10L, "Título duplicado", "Pregunta actual",
                "Descripción actual", List.of((short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existeNombrePorFactorInsensible("Título duplicado", 10L, 20L))
                .thenReturn(true);

        assertThrows(NombreDuplicadoException.class,
                () -> validators.validarModificacion(actual, dto));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaLanzarExcepcionModificacionPreguntaDuplicada() {
        Pregunta actual = crearPregunta("Título actual", "Pregunta actual", "Descripción actual");
        preguntaDtoCreate dto = crearDto(10L, "Título actual", "Pregunta duplicada",
                "Descripción actual", List.of((short) 1, (short) 2, (short) 3, (short) 4));
        when(dao.existePreguntaPorFactorInsensible("Pregunta duplicada", 10L, 20L))
                .thenReturn(true);

        assertThrows(PreguntaDuplicadaException.class,
                () -> validators.validarModificacion(actual, dto));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaDevolverLaNuevaOpcionRespuesta() {
        Pregunta actual = crearPregunta("Título", "Pregunta", "Descripción");
        OpcionRespuesta nueva = new OpcionRespuesta();
        nueva.setOpciones(List.of(new Opcion(), new Opcion()));
        preguntaDtoCreate dto = crearDto(10L, "Título", "Pregunta", "Descripción",
                List.of((short) 5, (short) 5));

        assertEquals(nueva, validators.validarOpcionRespuesta(actual, dto, nueva));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaLanzarCantidadOpcionesInvalidas() {
        Pregunta actual = crearPregunta("Título", "Pregunta", "Descripción");
        OpcionRespuesta nueva = new OpcionRespuesta();
        nueva.setOpciones(List.of(new Opcion()));
        preguntaDtoCreate dto = crearDto(10L, "Título", "Pregunta", "Descripción",
                List.of((short) 5, (short) 5));

        assertThrows(CantidadOpcionesInvalidException.class,
                () -> validators.validarOpcionRespuesta(actual, dto, nueva));
    }
//-------------------------------------------------------------------------------

    @Test
    void DeberiaRetornarVacio() {
        Pregunta actual = crearPregunta("Título", "Pregunta", "Descripción");
        OpcionRespuesta existente = new OpcionRespuesta();
        existente.setOpciones(List.of(new Opcion(), new Opcion()));
        actual.setOpcionRespuesta(existente);
        preguntaDtoCreate dto = crearDto(10L, "Título", "Pregunta", "Descripción",
                List.of((short) 5, (short) 5));

        assertNull(validators.validarOpcionRespuesta(actual, dto, null));
    }
//-------------------------------------------------------------------------------

    @Test
    void validarOpcionRespuestaLanzaExcepcionSiLaOpcionExistenteNoCoincideEnCantidad() {
        Pregunta actual = crearPregunta("Título", "Pregunta", "Descripción");
        OpcionRespuesta existente = new OpcionRespuesta();
        existente.setOpciones(List.of(new Opcion()));
        actual.setOpcionRespuesta(existente);
        preguntaDtoCreate dto = crearDto(10L, "Título", "Pregunta", "Descripción",
                List.of((short) 5, (short) 5));

        assertThrows(CantidadOpcionesInvalidException.class,
                () -> validators.validarOpcionRespuesta(actual, dto, null));
    }
//-------------------------------------------------------------------------------
//-------------------------------------------------------------------------------

    private Pregunta crearPregunta(String titulo, String pregunta, String descripcion) {
        return Pregunta.builder()
                .factor(factor)
                .nombre(titulo)
                .pregunta(pregunta)
                .descripcion(descripcion)
                .build();
    }
//-------------------------------------------------------------------------------
//-------------------------------------------------------------------------------

    private preguntaDtoCreate crearDto(String titulo, String pregunta, List<Short> ponderaciones) {
        return crearDto(10L, titulo, pregunta, "Descripción", ponderaciones);
    }
//-------------------------------------------------------------------------------
//-------------------------------------------------------------------------------

    private preguntaDtoCreate crearDto(Long idFactor, String titulo, String pregunta,
                                       String descripcion, List<Short> ponderaciones) {
        return new preguntaDtoCreate(idFactor, titulo, pregunta, descripcion, 30L, ponderaciones);
    }
}
