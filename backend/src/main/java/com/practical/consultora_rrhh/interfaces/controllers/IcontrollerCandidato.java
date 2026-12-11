package com.practical.consultora_rrhh.interfaces.controllers;

import com.practical.consultora_rrhh.dto.request.auxiliar.candidatoDtoCreate;
import com.practical.consultora_rrhh.dto.response.candidatoDto;
import com.practical.consultora_rrhh.interfaces.genericos.IControllerCRUD;

/**
 * Interfaz que hereda de las operaciones genericas de insercion,actualizacion
 * eliminacion y lista que ofrece la interfaz {@link IControllerCRUD}
 a su vez agrega los metodos especificos que esta obligado a implementar el
 controlador especifico y los tipos de retornos con los que opera
 @author Besigniano Agustin
 @since 1.0
 */
public interface IcontrollerCandidato extends IControllerCRUD<candidatoDto, candidatoDtoCreate> {


}
