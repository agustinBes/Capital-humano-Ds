package com.practical.consultora_rrhh.services;

//import com.nimbusds.jose.JWSAlgorithm;
//import com.nimbusds.jose.JWSHeader;
//import com.nimbusds.jose.crypto.MACSigner;
//import com.nimbusds.jwt.JWTClaimsSet;
//import com.nimbusds.jwt.SignedJWT;
import com.practical.consultora_rrhh.Security.CifradorAES;
import com.practical.consultora_rrhh.dto.request.auth.consultorDtoAuth;
import com.practical.consultora_rrhh.dto.response.auxiliar.consultorDto;
import com.practical.consultora_rrhh.excepciones.especializadas.atributos.CredencialException;
import com.practical.consultora_rrhh.excepciones.genericas.EntityNotFoundException;
import com.practical.consultora_rrhh.interfaces.auxiliares.Iconsultor;
import com.practical.consultora_rrhh.interfaces.repositorio.consultorRepository;
import com.practical.consultora_rrhh.modelo.clases.Consultor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.print.DocFlavor;
import java.util.List;
import java.util.Optional;
/**
 * Servicio que proporciona metodos sobre los consultores del sistema, la autenticacion y la obtencion de uno
 * @author Besigniano Agustin
 * @since 1.1
 */
@Service
public class Serviceusuario implements Iconsultor {
    private final consultorRepository consultor;
private final CifradorAES cifrador;

    public Serviceusuario(consultorRepository consultor,CifradorAES cifradorAES) {
              this.consultor = consultor;
              this.cifrador= cifradorAES;

    }

/**
 * obtener un consultor mediante su identificador unico en el sistema
 */
    @Override
    public Consultor obtenerConsultor(Long id) {
        return consultor.findById(id).orElseThrow(() -> new EntityNotFoundException("No existe el consultor en el sistema"));
    }
/**
 * Proceso de autenticacion del consultor
 * Las claves en el sistema usan un cifradoAES con un clave del archivo de propiedades
 * por lo que se debe recuperar la entidad y descifrarla para compararla con la recibida por parametro
 * 
 * 
 */
    @Override
    public consultorDto autenticarConsultor(consultorDtoAuth dto) {

        Optional<Consultor> c=consultor.findByUsuario(dto.nombreUsuario());
        if(!c.isPresent()){
            throw new CredencialException(HttpStatus.UNAUTHORIZED,"Credenciales de acceso invalidas");

        }
        else{
            String cifrado=cifrador.cifrar(dto.contraseña());

            System.out.println("clave de dto cifrada: "+cifrado);
            System.out.println("la clave decifrada"+cifrador.descifrar(cifrado));

            String guardado=cifrador.descifrar(c.get().getClave());
            System.out.println("clave descifrada de bdd: "+cifrador.descifrar(c.get().getClave()));


            System.out.println(guardado);
            if(!guardado.equals(dto.contraseña())){
                throw new CredencialException(HttpStatus.UNAUTHORIZED,"Credenciales de acceso invalidas");

            }
        }

        return  new consultorDto(c.get().getNombre(),c.get().getId());
    }
}