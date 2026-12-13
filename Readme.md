# Bienvenidos

![Banner de github](./imagen/Banner-3.jpg)
***  

Desarrollaremos un proyecto Full Stack de una empresa Gestora de recursos humanos para la materia Desarrollo de Software y en colaboracion con el Trabajo de la materia Diseño de Sistemas
# Seguimiento de proyecto 
https://trello.com/b/djlMxxEn/desarrollo-de-software


# Configuracion del entorno

configurar una cuenta en Github y aplicar configuraciones de autoria en tu entorno.
```git bash
 git config --global user.name "Tu Nombre"  
git config --global user.email "tu@email.com"
```

realizamos la creacion del proyecto base a traves de [Spring Boot initializer](https://start.spring.io/)  

<img src="imagen/spring-boot.png" width="200" alt="logo de spring boot">  

--- 
## Dependencias del proyecto
1. Spring WEB
2. Spring Data JPA
3. spring Doc
4. PostgreSQL Driver
5. Lombok (opcional)
6. bean validation
7. devtools
8. Flyway 
9. OAuth2 Resource Server(desactivado por el momento)
10. Jackson Csv
11. jackson-datatype-jsr310
12. OpenPdf-html
13. spring-boot-starter-thymeleaf
Otras dependencias vienen por defecto con el inicializador de spring como jackson base

--- 
## Requisitos Previos

Para compilar y ejecutar el backend se requiere **JDK 25 como mínimo**

El backend utiliza **Spring Boot 4.1.1**  Para crear o consultar la configuración inicial del proyecto puede utilizarse
[Spring Initializr](https://start.spring.io/).

La base de datos requerida es **PostgreSQL 19**. Descargue el instalador desde la página
[oficial de descargas de PostgreSQL](https://www.postgresql.org/download/).

El frontend requiere **Node.js 20.9 o superior**, que puede descargarse desde
[nodejs.org](https://nodejs.org/en/download). El gestor de paquetes utilizado es npm.

Verifique las instalaciones desde una terminal:
puede que se requiera configurar algunos PATH y variables de entorno para que el sistema reconozca esos comandos
```bash
java -version
node --version
npm --version
```

## Configuración del frontend

El frontend es una aplicación desarrollada con **Next.js 13.5.1**, React 18 y TypeScript.
Para los componentes visuales también incorpora **React-Bootstrap** y Bootstrap.

Desde la carpeta `front`, instale las dependencias indicadas en `package-lock.json` y ejecute
el servidor de desarrollo:

```bash
cd front
npm ci
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000). Para detener
el servidor, utilice `Ctrl+C`.

El frontend actualmente se conecta al backend mediante la URL fija `http://localhost:8080`,
configurada en `front/modelos/backend-api.ts`; no hay una variable de entorno de frontend
definida para esa dirección. En un despliegue donde el backend no esté en esa dirección,
actualice dicha URL antes de compilar el frontend.



## 🗄️ Configuración de la capa de persistencia

El proyecto utiliza **PostgreSQL 19** como sistema gestor de bases de datos, ejecutándose localmente en el **puerto `5432`** o en donde se haya instalado para correr por defecto el motor.

La aplicación está configurada para crear automáticamente la base de datos `capital_humano` si todavía no existe, por lo que **no es necesario crearla manualmente** antes de iniciar el proyecto.

### ⚙️ Configuración de variables de entorno

Para establecer correctamente la conexión con la base de datos, es necesario configurar las siguientes variables de entorno en el sistema operativo:

```variables de entorno
 `DB_capital_humano`  Usuario de PostgreSQL utilizado para la conexión. 
 `DB_capital_humano_pass`  Contraseña correspondiente al usuario configurado. 
```

Ambas variables deben contener las credenciales establecidas durante la instalación y configuración de PostgreSQL.

### 🔌 Configuración de conexión

Spring Boot utiliza las variables de entorno anteriores para configurar el acceso a la base de datos:

```properties
app.db.port=5432
app.db.name=capital_humano
spring.datasource.url=jdbc:postgresql://localhost:${app.db.port}/${app.db.name}
spring.datasource.username=${DB_capital_humano}
spring.datasource.password=${DB_capital_humano_pass}

```
Por defecto el servidor de Tomcat corre en el puerto **8080** si desean modificarlo pueden hacerlo con una variable que altere el puerto por defecto tambien

### 🔄 Gestión y validación del esquema

La estructura de la base de datos se administra mediante **Flyway**, que permite mantener un esquema migratorio versionado y controlar la evolución de las tablas y relaciones del sistema.

Por otro lado, las anotaciones de persistencia de **JPA/Hibernate** se utilizan para validar que el esquema existente en la base de datos coincida con las entidades declaradas en Java.

En consecuencia:

- **Flyway:** responsable de crear, modificar y versionar el esquema mediante scripts SQL de migración.
- **JPA/Hibernate:** responsable de validar la correspondencia entre las entidades Java y el esquema de la base de datos.
- **`ddl-auto=validate`:** evita que Hibernate genere o modifique automáticamente la estructura de las tablas.

> 💡 **Importante:** Los cambios estructurales de la base de datos deben realizarse mediante nuevas migraciones de Flyway, manteniendo sincronizado el modelo de persistencia con la estructura definida en PostgreSQL.

### Parametros de configuracion del sistema

Establecimos un configuracion por defecto para la generacion de cuestionarios dichos parametros pueden ser modificados 
en el archivo de propiedades.
Los parametros de tiempo establecen una cuenta en dias desde la fecha de creacion o inicio
Alterar la cantidad de preguntas por bloque altera el nro de bloque al que pertenece una pregunta del cuestionario
> 💡 **Importante:** Tener en cuenta que alterarlos requiere un metodo que actualice los plazos, cantidadde accesos y tiempos de todos los cuestionarios ya existentes

```Parametros del cuestionario
cuestionario.tiempo-maximo-activo=7d
cuestionario.tiempo-maximo-realizacion=15d
cuestionario.preguntas-por-bloque=4
cuestionario.instrucciones=Responda todas las preguntas seleccionando la opción que mejor represente su respuesta.
cuestionario.cantidad-de-accesos=3
```

Una vez se hayan configurado estos datos ya esta disponible el servidor para ser iniciado 
Pueden realizar peticiones desde alguna herramienta como INSOMNIA o Postman
Tambien puede usar la que genera swagger-ui 

## Generar y consultar la documentación de la API

El backend incorpora Springdoc OpenAPI (`springdoc-openapi-starter-webmvc-ui`). La
documentación se genera automáticamente mientras la aplicación está en ejecución; no hace
falta generar un archivo por separado. Inicie el backend siguiendo la configuración de la capa
de persistencia y abra:

- [Swagger UI](http://localhost:8080/swagger-ui/index.html) para explorar y probar los endpoints.
- [Especificación OpenAPI en JSON](http://localhost:8080/v3/api-docs) para consultar o importar
  la definición de la API en otra herramienta.

## Generar y consultar Javadoc

Para generar la documentación HTML de las clases y métodos Java, ejecute Maven desde la carpeta
`backend`:

```bash
./mvnw javadoc:javadoc "-Ddoclint=none"
```

En Windows, utilice `mvnw.cmd javadoc:javadoc "-Ddoclint=none"`. Esta opción permite generar
el HTML sin detener el proceso por documentación incompleta; pueden mostrarse avisos por
referencias o etiquetas inválidas en comentarios existentes.

Al finalizar, abra `backend/target/reports/apidocs/index.html` en un navegador para consultar
la documentación generada.

## Correr las pruebas

Desde la carpeta `backend`, ejecute las pruebas automatizadas con Maven:

```bash
./mvnw test
```

En Windows, utilice `mvnw.cmd test`. Maven ejecuta las pruebas disponibles en el módulo y
guarda los reportes en `backend/target/surefire-reports/`.

El frontend no tiene actualmente un framework ni un script de pruebas configurado en
`package.json`. Como verificación estática puede ejecutar `npm run lint` desde `front`; este
comando revisa el código, pero no reemplaza pruebas automatizadas.

### Producción

Antes de ejecutar la aplicación en producción, instale PostgreSQL 19 y siga los pasos de
configuración de la capa de persistencia indicados anteriormente. Configure en el entorno del
sistema las variables `DB_capital_humano` y `DB_capital_humano_pass` con el usuario y la
contraseña de PostgreSQL. No incluya credenciales reales en el repositorio. La aplicación
escucha por defecto en el puerto `8080`; Flyway aplica las migraciones al iniciar y Hibernate
valida el esquema existente.

#### Empaquetar y ejecutar el backend

Desde la raíz del repositorio, genere el JAR ejecutable con el Maven Wrapper:

```bash
cd backend
./mvnw clean package
```

En Windows puede utilizar `mvnw.cmd clean package` en lugar de `./mvnw clean package`.
El artefacto se genera en `backend/target/consultora-rrhh-0.0.1-SNAPSHOT.jar`. Configure las
variables de entorno de la base de datos en el mismo entorno donde se ejecutará el proceso y
luego inicie el backend:

```bash
java -jar target/consultora-rrhh-0.0.1-SNAPSHOT.jar
```

#### Compilar y ejecutar el frontend

Configure primero la dirección del backend en `front/modelos/backend-api.ts` si no corresponde
a `http://localhost:8080`. Desde la carpeta `front`, instale las dependencias, genere la
versión de producción e iníciela:

```bash
cd front
npm ci
npm run build
npm run start
```

Next.js inicia por defecto el frontend en el puerto `3000`. El backend y el frontend se ejecutan
como procesos separados; ambos deben permanecer en ejecución y el navegador debe poder acceder
a la dirección del backend configurada en el frontend.
