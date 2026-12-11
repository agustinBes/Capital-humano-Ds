package com.practical.consultora_rrhh.Security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

@Component
public class CifradorAES {

    private static final int TAMANIO_NONCE = 12;
    private static final int TAMANIO_CLAVE = 32;

    private final SecretKeySpec clave;
    private final SecureRandom secureRandom = new SecureRandom();

    public CifradorAES(@Value("${aes.secret.key}") String claveBase64) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] claveBytes = digest.digest(
                    claveBase64.getBytes(StandardCharsets.UTF_8)
            );

            this.clave = new SecretKeySpec(claveBytes, "AES");

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Error al generar la clave AES", e);
        }
    }

    public String cifrar(String texto) {

        try {
            byte[] nonce = new byte[TAMANIO_NONCE];
            secureRandom.nextBytes(nonce);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

            cipher.init(
                    Cipher.ENCRYPT_MODE,
                    clave,
                    new GCMParameterSpec(128, nonce)
            );

            byte[] cifrado = cipher.doFinal(
                    texto.getBytes(StandardCharsets.UTF_8));

            ByteBuffer buffer = ByteBuffer.allocate(
                    nonce.length + cifrado.length);

            buffer.put(nonce);
            buffer.put(cifrado);

            return Base64.getEncoder().encodeToString(buffer.array());

        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Error al cifrar", e);
        }
    }

    public String descifrar(String textoCifrado) {

        try {
            byte[] datos = Base64.getDecoder()
                    .decode(textoCifrado);

            ByteBuffer buffer = ByteBuffer.wrap(datos);

            byte[] nonce = new byte[TAMANIO_NONCE];
            buffer.get(nonce);

            byte[] cifrado = new byte[buffer.remaining()];
            buffer.get(cifrado);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

            cipher.init(
                    Cipher.DECRYPT_MODE,
                    clave,
                    new GCMParameterSpec(128, nonce)
            );

            byte[] original = cipher.doFinal(cifrado);

            return new String(original, StandardCharsets.UTF_8);

        } catch (GeneralSecurityException | IllegalArgumentException e) {
            throw new IllegalStateException("Error al descifrar", e);
        }
    }
}