"CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp"" WITH SCHEMA extensions;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;

CREATE SEQUENCE IF NOT EXISTS public.registro_actividad_id_seq;

CREATE TABLE IF NOT EXISTS public.mascotas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    especie text NOT NULL DEFAULT 'Perro'::text,
    raza text,
    sexo text,
    fecha_nacimiento date,
    peso_kg numeric(5,2),
    color text,
    microchip text,
    esterilizado boolean NOT NULL DEFAULT false,
    vacunas_al_dia boolean NOT NULL DEFAULT false,
    alergias text,
    duenio_nombre text,
    duenio_telefono text,
    notas text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    actualizado_en timestamp with time zone NOT NULL DEFAULT now(),
    foto_url text,
    duenio_email text,
    duenio_direccion text,
    propietario_id uuid,
    estado_reproductivo text,
    antecedentes text,
    nfc_uid text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.perfiles (
    id uuid NOT NULL,
    email text NOT NULL,
    nombre text NOT NULL,
    rol text NOT NULL DEFAULT 'veterinario'::text,
    activo boolean NOT NULL DEFAULT false,
    ultimo_acceso timestamp with time zone,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    usuario text,
    foto_url text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.registro_actividad (
    id bigint NOT NULL,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    usuario_id uuid,
    usuario_email text,
    accion text NOT NULL,
    entidad text,
    detalle text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.vacunas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    vacuna text NOT NULL,
    fecha date NOT NULL,
    proxima_dosis date,
    lote text,
    veterinario text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    fabricante text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.desparasitaciones (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    tipo text NOT NULL,
    producto text NOT NULL,
    fecha date NOT NULL,
    proxima_dosis date,
    peso_kg numeric(5,2),
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    principio_activo text,
    dosis text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.consultas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    fecha date NOT NULL,
    motivo text NOT NULL,
    diagnostico text,
    tratamiento text,
    temperatura_c numeric(4,1),
    frecuencia_cardiaca integer,
    peso_kg numeric(5,2),
    veterinario text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    anamnesis text,
    sintomas text,
    examen_fisico text,
    frecuencia_respiratoria integer,
    recomendaciones text,
    observaciones text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.cirugias (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    fecha date NOT NULL,
    procedimiento text NOT NULL,
    anestesia text,
    veterinario text,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.medicacion (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    medicamento text NOT NULL,
    dosis text,
    frecuencia text,
    fecha_inicio date NOT NULL,
    fecha_fin date,
    indicaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    concentracion text,
    duracion text,
    via_administracion text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.examenes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    fecha date NOT NULL,
    tipo text NOT NULL,
    laboratorio text,
    resultado text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    valores_referencia text,
    observaciones text,
    archivo_url text,
    categoria_imagen text,
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.propietarios (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    identificacion text,
    telefono text,
    email text,
    direccion text,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.documentos_clinicos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    tipo text NOT NULL DEFAULT 'Certificado'::text,
    titulo text NOT NULL,
    contenido text,
    veterinario text,
    fecha date NOT NULL DEFAULT CURRENT_DATE,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.citas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid,
    propietario_id uuid,
    mascota_nombre text,
    propietario_nombre text,
    veterinario_id uuid,
    veterinario_nombre text,
    tipo_servicio text NOT NULL DEFAULT 'Consulta General'::text,
    fecha_inicio timestamp with time zone NOT NULL,
    fecha_fin timestamp with time zone NOT NULL,
    estado text NOT NULL DEFAULT 'Programada'::text,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.procedimientos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    categoria text NOT NULL DEFAULT 'General'::text,
    precio numeric NOT NULL DEFAULT 0,
    duracion_min integer NOT NULL DEFAULT 30,
    recurrente boolean NOT NULL DEFAULT false,
    frecuencia_dias integer,
    descripcion text,
    activo boolean NOT NULL DEFAULT true,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.procedimientos_mascota (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    procedimiento_id uuid,
    procedimiento_nombre text NOT NULL,
    fecha date NOT NULL DEFAULT CURRENT_DATE,
    responsable text,
    estado text NOT NULL DEFAULT 'Realizado'::text,
    precio numeric NOT NULL DEFAULT 0,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.hospitalizaciones (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    mascota_id uuid NOT NULL,
    mascota_nombre text,
    motivo text NOT NULL,
    diagnostico text,
    fecha_ingreso timestamp with time zone NOT NULL DEFAULT now(),
    fecha_alta timestamp with time zone,
    medico_responsable text,
    jaula text,
    estado text NOT NULL DEFAULT 'Hospitalizado'::text,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.kardex_hospitalizacion (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    hospitalizacion_id uuid NOT NULL,
    tipo text NOT NULL DEFAULT 'Medicamento'::text,
    descripcion text NOT NULL,
    dosis text,
    frecuencia text,
    via text,
    hora_programada text,
    administrado boolean NOT NULL DEFAULT false,
    hora_administracion timestamp with time zone,
    responsable text,
    signos_vitales text,
    observaciones text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.productos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    codigo text,
    sku text,
    codigo_barras text,
    categoria text NOT NULL DEFAULT 'Farmacia'::text,
    descripcion text,
    precio_compra numeric NOT NULL DEFAULT 0,
    precio_venta numeric NOT NULL DEFAULT 0,
    existencias integer NOT NULL DEFAULT 0,
    stock_minimo integer NOT NULL DEFAULT 5,
    proveedor text,
    fecha_vencimiento date,
    activo boolean NOT NULL DEFAULT true,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.movimientos_inventario (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    producto_id uuid NOT NULL,
    producto_nombre text,
    tipo text NOT NULL DEFAULT 'Entrada'::text,
    cantidad integer NOT NULL,
    motivo text,
    usuario_nombre text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.ventas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    numero_venta text NOT NULL,
    propietario_id uuid,
    cliente_nombre text NOT NULL DEFAULT 'Consumidor Final'::text,
    cliente_identificacion text,
    items jsonb NOT NULL DEFAULT '[]'::jsonb,
    subtotal numeric NOT NULL DEFAULT 0,
    descuento numeric NOT NULL DEFAULT 0,
    impuesto numeric NOT NULL DEFAULT 0,
    total numeric NOT NULL DEFAULT 0,
    metodo_pago text NOT NULL DEFAULT 'Efectivo'::text,
    estado_pago text NOT NULL DEFAULT 'Pagada'::text,
    notas text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.notificaciones (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    tipo text NOT NULL DEFAULT 'Recordatorio'::text,
    destinatario text,
    mascota_nombre text,
    canal text NOT NULL DEFAULT 'WhatsApp'::text,
    mensaje text NOT NULL,
    estado text NOT NULL DEFAULT 'Enviado'::text,
    fecha_programada timestamp with time zone DEFAULT now(),
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.campanas_marketing (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    segmento text NOT NULL DEFAULT 'Todos'::text,
    especie_objetivo text,
    canal text NOT NULL DEFAULT 'WhatsApp'::text,
    mensaje text NOT NULL,
    enviados integer NOT NULL DEFAULT 0,
    respuestas integer NOT NULL DEFAULT 0,
    estado text NOT NULL DEFAULT 'Enviada'::text,
    creado_en timestamp with time zone NOT NULL DEFAULT now(),
    clinica_id uuid
);

CREATE TABLE IF NOT EXISTS public.configuracion_clinica (
    id integer NOT NULL DEFAULT 1,
    nombre_clinica text NOT NULL DEFAULT 'VEXAVET Clínica Veterinaria'::text,
    nit_ruc text DEFAULT '0990000000001'::text,
    pais text DEFAULT 'Ecuador'::text,
    moneda text DEFAULT '$'::text,
    impuesto_nombre text DEFAULT 'IVA'::text,
    impuesto_porcentaje numeric DEFAULT 15,
    telefono text DEFAULT '+593 99 000 0000'::text,
    email text DEFAULT 'contacto@vexavet.com'::text,
    direccion text DEFAULT 'Av. Principal y Calle Secundaria'::text,
    ciudad text DEFAULT 'Guayaquil'::text,
    horario text DEFAULT 'Lun - Sáb: 08:00 - 20:00'::text,
    sedes text DEFAULT 'Matriz Central'::text,
    metodos_pago text DEFAULT 'Efectivo, Tarjeta, Transferencia'::text,
    actualizado_en timestamp with time zone NOT NULL DEFAULT now(),
    logo_url text,
    favicon_url text,
    custom_bg text,
    login_bg text
);

CREATE TABLE IF NOT EXISTS public.plataforma_config (
    id integer NOT NULL DEFAULT 1,
    nombre_saas text NOT NULL DEFAULT 'Vexavet'::text,
    logo_saas_url text DEFAULT ''::text,
    favicon_url text DEFAULT ''::text,
    fondo_login_url text DEFAULT ''::text,
    color_primario text DEFAULT '#4F46E5'::text,
    soporte_whatsapp text DEFAULT ''::text,
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.clinicas (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    nombre text NOT NULL,
    ruc_nit text,
    telefono text,
    email text,
    direccion text,
    ciudad text,
    pais text DEFAULT 'Ecuador'::text,
    moneda text DEFAULT 'USD'::text,
    impuesto_porcentaje numeric(5,2) DEFAULT 15.00,
    logo_clinica_url text DEFAULT ''::text,
    plan_nombre text NOT NULL DEFAULT 'Vexavet Pro'::text,
    plan_estado text NOT NULL DEFAULT 'Activa'::text,
    fecha_inicio date DEFAULT CURRENT_DATE,
    fecha_fin date DEFAULT (CURRENT_DATE + '30 days'::interval),
    cuota_sms integer DEFAULT 50,
    cuota_whatsapp integer DEFAULT 50,
    cuota_emails integer DEFAULT 3000,
    cuota_agendamientos integer DEFAULT 3000,
    cuota_recibos integer DEFAULT 300,
    cuota_tokens_ia integer DEFAULT 150000,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.usuarios_sistema (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid,
    nombre_completo text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    rol text NOT NULL,
    especialidad text DEFAULT 'Medicina General'::text,
    registro_profesional text,
    telefono text,
    activo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consultorios (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    nombre text NOT NULL,
    tipo text DEFAULT 'Consulta General'::text,
    activo boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.historia_clinica (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    mascota_id uuid NOT NULL,
    veterinario_id uuid,
    tipo_registro text NOT NULL DEFAULT 'Consulta'::text,
    fecha timestamp with time zone DEFAULT now(),
    motivo_consulta text,
    anamnesis text,
    temperatura numeric(4,1),
    frecuencia_cardiaca integer,
    frecuencia_respiratoria integer,
    peso_actual numeric(6,2),
    diagnostico text,
    tratamiento_formula text,
    proxima_cita date,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.solicitudes_tareas (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    mascota_id uuid,
    tipo text NOT NULL,
    titulo text NOT NULL,
    detalle text,
    prioridad text DEFAULT 'Media'::text,
    estado text DEFAULT 'Pendiente'::text,
    fecha_limite date,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.proveedores (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    nombre text NOT NULL,
    ruc_nit text,
    contacto text,
    telefono text,
    email text,
    categoria text,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventario_items (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    codigo_sku text,
    nombre text NOT NULL,
    tipo text NOT NULL DEFAULT 'Producto'::text,
    categoria text DEFAULT 'General'::text,
    precio_compra numeric(12,2) DEFAULT 0,
    precio_venta numeric(12,2) NOT NULL DEFAULT 0,
    stock_actual integer DEFAULT 0,
    stock_minimo integer DEFAULT 5,
    fecha_vencimiento date,
    lote text,
    duracion_dias integer DEFAULT 365,
    activo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.documentos_venta (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    propietario_id uuid,
    cliente_nombre text NOT NULL,
    tipo_documento text NOT NULL DEFAULT 'Factura/Recibo'::text,
    numero_correlativo text NOT NULL,
    items jsonb NOT NULL DEFAULT '[]'::jsonb,
    subtotal numeric(12,2) DEFAULT 0,
    impuesto numeric(12,2) DEFAULT 0,
    total numeric(12,2) NOT NULL DEFAULT 0,
    metodo_pago text DEFAULT 'Efectivo'::text,
    estado text DEFAULT 'Pagado'::text,
    usuario_emisor text,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.movimientos_caja (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    tipo text NOT NULL,
    concepto text NOT NULL,
    categoria text DEFAULT 'Operativo'::text,
    monto numeric(12,2) NOT NULL,
    metodo_pago text DEFAULT 'Efectivo'::text,
    referencia text,
    fecha timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.planes_afiliados (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    clinica_id uuid NOT NULL,
    mascota_id uuid,
    plan_id uuid,
    plan_nombre text NOT NULL,
    mascota_nombre text NOT NULL,
    propietario_nombre text,
    fecha_inicio date DEFAULT CURRENT_DATE,
    fecha_vencimiento date NOT NULL,
    estado text DEFAULT 'Vigente'::text
);

ALTER TABLE ONLY public.mascotas ADD CONSTRAINT mascotas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.perfiles ADD CONSTRAINT perfiles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.registro_actividad ADD CONSTRAINT registro_actividad_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.vacunas ADD CONSTRAINT vacunas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.desparasitaciones ADD CONSTRAINT desparasitaciones_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.consultas ADD CONSTRAINT consultas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cirugias ADD CONSTRAINT cirugias_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.medicacion ADD CONSTRAINT medicacion_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.examenes ADD CONSTRAINT examenes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.propietarios ADD CONSTRAINT propietarios_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.documentos_clinicos ADD CONSTRAINT documentos_clinicos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.citas ADD CONSTRAINT citas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.procedimientos ADD CONSTRAINT procedimientos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.procedimientos_mascota ADD CONSTRAINT procedimientos_mascota_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hospitalizaciones ADD CONSTRAINT hospitalizaciones_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.kardex_hospitalizacion ADD CONSTRAINT kardex_hospitalizacion_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.productos ADD CONSTRAINT productos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.movimientos_inventario ADD CONSTRAINT movimientos_inventario_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.ventas ADD CONSTRAINT ventas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.notificaciones ADD CONSTRAINT notificaciones_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.campanas_marketing ADD CONSTRAINT campanas_marketing_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.configuracion_clinica ADD CONSTRAINT configuracion_clinica_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.plataforma_config ADD CONSTRAINT plataforma_config_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.clinicas ADD CONSTRAINT clinicas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usuarios_sistema ADD CONSTRAINT usuarios_sistema_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.usuarios_sistema ADD CONSTRAINT usuarios_sistema_email_key UNIQUE (email);

ALTER TABLE ONLY public.consultorios ADD CONSTRAINT consultorios_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.historia_clinica ADD CONSTRAINT historia_clinica_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.solicitudes_tareas ADD CONSTRAINT solicitudes_tareas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.proveedores ADD CONSTRAINT proveedores_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.inventario_items ADD CONSTRAINT inventario_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.documentos_venta ADD CONSTRAINT documentos_venta_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.movimientos_caja ADD CONSTRAINT movimientos_caja_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.planes_afiliados ADD CONSTRAINT planes_afiliados_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.perfiles ADD CONSTRAINT perfiles_usuario_formato CHECK (usuario ~ '^[a-z0-9._-]{3,30}$'::text);

ALTER TABLE ONLY public.plataforma_config ADD CONSTRAINT plataforma_config_id_check CHECK (id = 1);

ALTER TABLE ONLY public.clinicas ADD CONSTRAINT clinicas_plan_estado_check CHECK (plan_estado = ANY (ARRAY['Activa'::text, 'Prueba'::text, 'Vencida'::text, 'Suspendida'::text]));

ALTER TABLE ONLY public.usuarios_sistema ADD CONSTRAINT usuarios_sistema_rol_check CHECK (rol = ANY (ARRAY['super_admin'::text, 'admin_clinica'::text, 'veterinario'::text, 'recepcion'::text]));

ALTER TABLE ONLY public.perfiles ADD CONSTRAINT perfiles_rol_check CHECK (rol = ANY (ARRAY['super_admin'::text, 'administrador'::text, 'veterinario'::text]));

ALTER TABLE ONLY public.usuarios_sistema ADD CONSTRAINT chk_usuarios_no_superadmin CHECK (rol <> 'super_admin'::text OR clinica_id IS NULL OR clinica_id = '11111111-1111-1111-1111-111111111111'::uuid);

ALTER TABLE ONLY public.perfiles ADD CONSTRAINT perfiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.vacunas ADD CONSTRAINT vacunas_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.desparasitaciones ADD CONSTRAINT desparasitaciones_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.consultas ADD CONSTRAINT consultas_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.cirugias ADD CONSTRAINT cirugias_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.medicacion ADD CONSTRAINT medicacion_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.examenes ADD CONSTRAINT examenes_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.documentos_clinicos ADD CONSTRAINT documentos_clinicos_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.citas ADD CONSTRAINT citas_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.citas ADD CONSTRAINT citas_propietario_id_fkey FOREIGN KEY (propietario_id) REFERENCES propietarios(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.citas ADD CONSTRAINT citas_veterinario_id_fkey FOREIGN KEY (veterinario_id) REFERENCES perfiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.procedimientos_mascota ADD CONSTRAINT procedimientos_mascota_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.procedimientos_mascota ADD CONSTRAINT procedimientos_mascota_procedimiento_id_fkey FOREIGN KEY (procedimiento_id) REFERENCES procedimientos(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.hospitalizaciones ADD CONSTRAINT hospitalizaciones_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.kardex_hospitalizacion ADD CONSTRAINT kardex_hospitalizacion_hospitalizacion_id_fkey FOREIGN KEY (hospitalizacion_id) REFERENCES hospitalizaciones(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.movimientos_inventario ADD CONSTRAINT movimientos_inventario_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.ventas ADD CONSTRAINT ventas_propietario_id_fkey FOREIGN KEY (propietario_id) REFERENCES propietarios(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.historia_clinica ADD CONSTRAINT historia_clinica_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.historia_clinica ADD CONSTRAINT historia_clinica_veterinario_id_fkey FOREIGN KEY (veterinario_id) REFERENCES usuarios_sistema(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.solicitudes_tareas ADD CONSTRAINT solicitudes_tareas_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.documentos_venta ADD CONSTRAINT documentos_venta_propietario_id_fkey FOREIGN KEY (propietario_id) REFERENCES propietarios(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.planes_afiliados ADD CONSTRAINT planes_afiliados_mascota_id_fkey FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.planes_afiliados ADD CONSTRAINT planes_afiliados_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES inventario_items(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.campanas_marketing ADD CONSTRAINT campanas_marketing_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.consultas ADD CONSTRAINT consultas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.vacunas ADD CONSTRAINT vacunas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.desparasitaciones ADD CONSTRAINT desparasitaciones_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.cirugias ADD CONSTRAINT cirugias_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.medicacion ADD CONSTRAINT medicacion_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.registro_actividad ADD CONSTRAINT registro_actividad_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.perfiles ADD CONSTRAINT perfiles_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.examenes ADD CONSTRAINT examenes_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.mascotas ADD CONSTRAINT mascotas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.usuarios_sistema ADD CONSTRAINT usuarios_sistema_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.historia_clinica ADD CONSTRAINT historia_clinica_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.inventario_items ADD CONSTRAINT inventario_items_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.documentos_venta ADD CONSTRAINT documentos_venta_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.hospitalizaciones ADD CONSTRAINT hospitalizaciones_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.consultorios ADD CONSTRAINT consultorios_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.solicitudes_tareas ADD CONSTRAINT solicitudes_tareas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.proveedores ADD CONSTRAINT proveedores_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.movimientos_caja ADD CONSTRAINT movimientos_caja_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.propietarios ADD CONSTRAINT propietarios_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.documentos_clinicos ADD CONSTRAINT documentos_clinicos_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.citas ADD CONSTRAINT citas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.procedimientos ADD CONSTRAINT procedimientos_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.procedimientos_mascota ADD CONSTRAINT procedimientos_mascota_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.kardex_hospitalizacion ADD CONSTRAINT kardex_hospitalizacion_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.productos ADD CONSTRAINT productos_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.movimientos_inventario ADD CONSTRAINT movimientos_inventario_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.ventas ADD CONSTRAINT ventas_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.notificaciones ADD CONSTRAINT notificaciones_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.planes_afiliados ADD CONSTRAINT planes_afiliados_clinica_id_fkey FOREIGN KEY (clinica_id) REFERENCES clinicas(id) ON DELETE CASCADE;

CREATE INDEX idx_registro_fecha ON public.registro_actividad USING btree (creado_en DESC);

CREATE INDEX idx_vacunas_mascota ON public.vacunas USING btree (mascota_id);

CREATE INDEX idx_desparasitaciones_mascota ON public.desparasitaciones USING btree (mascota_id);

CREATE INDEX idx_consultas_mascota ON public.consultas USING btree (mascota_id);

CREATE INDEX idx_cirugias_mascota ON public.cirugias USING btree (mascota_id);

CREATE INDEX idx_medicacion_mascota ON public.medicacion USING btree (mascota_id);

CREATE INDEX idx_examenes_mascota ON public.examenes USING btree (mascota_id);

CREATE UNIQUE INDEX perfiles_usuario_key ON public.perfiles USING btree (lower(usuario));

CREATE UNIQUE INDEX mascotas_nfc_uid_unico ON public.mascotas USING btree (upper(nfc_uid)) WHERE ((nfc_uid IS NOT NULL) AND (nfc_uid <> ''::text));

CREATE INDEX idx_mascotas_nfc_uid ON public.mascotas USING btree (nfc_uid);

CREATE OR REPLACE FUNCTION public.set_actualizado_en()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin new.actualizado_en = now(); return new; end $function$
;

CREATE OR REPLACE FUNCTION public.crear_perfil()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  insert into public.perfiles (id, email, nombre, rol, activo)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email,'@',1)),
          'veterinario', false)
  on conflict (id) do nothing;
  return new;
end $function$
;

CREATE OR REPLACE FUNCTION public.es_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.perfiles
                 where id = auth.uid() and activo and rol in ('veterinario','administrador'));
$function$
;

CREATE OR REPLACE FUNCTION public.es_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.perfiles
                 where id = auth.uid() and activo and rol = 'administrador');
$function$
;

CREATE OR REPLACE FUNCTION public.registrar_actividad(p_accion text, p_detalle text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or p_accion not in ('LOGIN','LOGOUT','VER_FICHA') then return; end if;
  insert into public.registro_actividad (usuario_id, usuario_email, accion, entidad, detalle)
  select id, email, p_accion, case when p_accion = 'VER_FICHA' then 'mascotas' else 'sesion' end, left(p_detalle, 300)
  from public.perfiles where id = auth.uid() and activo;
  if p_accion = 'LOGIN' then
    update public.perfiles set ultimo_acceso = now() where id = auth.uid();
  end if;
end $function$
;

CREATE OR REPLACE FUNCTION public.log_cambio()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r jsonb; nom text;
begin
  if pg_trigger_depth() > 1 then return coalesce(new, old); end if;  -- ignora borrados en cascada
  r := to_jsonb(coalesce(new, old));
  if tg_table_name = 'mascotas' then
    nom := r->>'nombre';
  else
    select m.nombre into nom from public.mascotas m where m.id = (r->>'mascota_id')::uuid;
  end if;
  insert into public.registro_actividad (usuario_id, usuario_email, accion, entidad, detalle)
  values (auth.uid(), (select p.email from public.perfiles p where p.id = auth.uid()),
          tg_op, tg_table_name, coalesce(nom, ''));
  return coalesce(new, old);
end $function$
;

CREATE OR REPLACE FUNCTION public.perfil_publico(p_id uuid)
 RETURNS TABLE(id uuid, nombre text, especie text, raza text, sexo text, fecha_nacimiento date, color text, microchip text, esterilizado boolean, vacunas_al_dia boolean, alergias text, foto_url text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select m.id, m.nombre, m.especie, m.raza, m.sexo, m.fecha_nacimiento,
         m.color, m.microchip, m.esterilizado, m.vacunas_al_dia, m.alergias, m.foto_url
  from public.mascotas m where m.id = p_id;
$function$
;

CREATE OR REPLACE FUNCTION public.mascota_publica(p_id uuid)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select json_build_object(
    'mascota', json_build_object(
      'nombre', m.nombre, 'especie', m.especie, 'raza', m.raza, 'sexo', m.sexo,
      'fecha_nacimiento', m.fecha_nacimiento, 'peso_kg', m.peso_kg, 'color', m.color,
      'microchip', m.microchip, 'esterilizado', m.esterilizado,
      'vacunas_al_dia', m.vacunas_al_dia, 'foto_url', m.foto_url),
    'vacunas', coalesce((
      select json_agg(json_build_object('vacuna', v.vacuna, 'fecha', v.fecha, 'proxima_dosis', v.proxima_dosis)
                      order by v.fecha desc)
      from vacunas v where v.mascota_id = m.id), '[]'::json))
  from mascotas m where m.id = p_id;
$function$
;

CREATE OR REPLACE FUNCTION public.email_por_usuario(p_usuario text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select email from perfiles where lower(usuario) = lower(trim(p_usuario)) limit 1;
$function$
;

CREATE OR REPLACE FUNCTION public.actualizar_mi_nombre(p_nombre text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  update perfiles set nombre = trim(p_nombre) where id = auth.uid() and trim(p_nombre) <> '';
$function$
;

CREATE OR REPLACE FUNCTION public.mascota_por_nfc(p_uid text)
 RETURNS uuid
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
    SELECT id FROM public.mascotas WHERE UPPER(REPLACE(COALESCE(nfc_uid,''), ':', '')) = UPPER(REPLACE(COALESCE(p_uid,''), ':', '')) LIMIT 1;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_crear_usuario(p_usuario text, p_clave text, p_nombre text, p_rol text, p_clinica_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    v_uid UUID;
    v_email TEXT;
    v_cid UUID;
BEGIN
    v_email := LOWER(TRIM(p_usuario)) || '@vexavet.local';
    SELECT COALESCE(p_clinica_id, clinica_id, '11111111-1111-1111-1111-111111111111')
    INTO v_cid FROM public.perfiles WHERE id = auth.uid();

    IF p_rol = 'super_admin' THEN
        v_cid := NULL;
    END IF;

    INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        uuid_generate_v4(),
        'authenticated',
        'authenticated',
        v_email,
        crypt(p_clave, gen_salt('bf')),
        NOW(),
        '{""provider"":""email"",""providers"":[""email""]}',
        jsonb_build_object('nombre', p_nombre),
        NOW(),
        NOW()
    ) RETURNING id INTO v_uid;

    INSERT INTO public.perfiles (id, usuario, email, nombre, rol, activo, clinica_id)
    VALUES (v_uid, LOWER(TRIM(p_usuario)), v_email, p_nombre, p_rol, TRUE, v_cid)
    ON CONFLICT (id) DO UPDATE SET
        usuario    = EXCLUDED.usuario,
        email      = EXCLUDED.email,
        nombre     = EXCLUDED.nombre,
        rol        = EXCLUDED.rol,
        activo     = TRUE,
        clinica_id = EXCLUDED.clinica_id;

    RETURN v_uid;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.eliminar_usuarios_de_clinica()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
BEGIN
  -- 1. Eliminar de auth.users a los usuarios asociados en 'perfiles' o 'usuarios_sistema'
  DELETE FROM auth.users
  WHERE (
    id IN (
      SELECT id FROM public.perfiles WHERE clinica_id = OLD.id
    )
    OR lower(email) IN (
      SELECT lower(email) FROM public.perfiles WHERE clinica_id = OLD.id AND email IS NOT NULL
      UNION
      SELECT lower(email) FROM public.usuarios_sistema WHERE clinica_id = OLD.id AND email IS NOT NULL
    )
  )
  -- Protección de seguridad: nunca borrar al Super Admin
  AND lower(email) <> 'superadmin@vexavet.local'
  AND id NOT IN (
    SELECT id FROM public.perfiles WHERE rol = 'super_admin'
  );

  -- 2. Limpiar explícitamente en usuarios_sistema y perfiles por si alguna no tenía FK en cascada
  DELETE FROM public.usuarios_sistema
  WHERE clinica_id = OLD.id
    AND COALESCE(rol, '') <> 'super_admin';

  DELETE FROM public.perfiles
  WHERE clinica_id = OLD.id
    AND COALESCE(rol, '') <> 'super_admin';

  RETURN OLD;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.crear_usuario_clinica(p_clinica_id uuid, p_email text, p_password text, p_nombre text, p_rol text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth', 'extensions'
AS $function$
DECLARE
  v_user_id uuid := gen_random_uuid();
  v_rol_limpio text := lower(trim(p_rol));
  v_email_limpio text := lower(trim(p_email));
BEGIN
  -- Rechazar siempre super_admin al crear usuarios dentro de una clínica
  IF v_rol_limpio = 'super_admin' OR p_clinica_id IS NULL THEN
    RAISE EXCEPTION 'No se permite crear usuarios super_admin dentro de una veterinaria.';
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    v_email_limpio,
    crypt(p_password, gen_salt('bf')),
    now(),
    '{""provider"":""email"",""providers"":[""email""]}'::jsonb,
    jsonb_build_object('nombre', p_nombre, 'clinica_id', p_clinica_id, 'rol', v_rol_limpio),
    now(),
    now(),
    '',
    ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  )
  VALUES (
    gen_random_uuid(),
    v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', v_email_limpio),
    'email',
    v_email_limpio,
    now(),
    now(),
    now()
  );

  INSERT INTO public.perfiles (id, clinica_id, nombre, email, rol, activo)
  VALUES (v_user_id, p_clinica_id, p_nombre, v_email_limpio, v_rol_limpio, true);

  INSERT INTO public.usuarios_sistema (id, clinica_id, nombre_completo, email, password_hash, rol, activo)
  VALUES (v_user_id, p_clinica_id, p_nombre, v_email_limpio, crypt(p_password, gen_salt('bf')), v_rol_limpio, true);

  RETURN v_user_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.crear_usuario_admin(p_usuario text, p_password text, p_nombre text, p_rol text, p_clinica_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth', 'extensions'
AS $function$
DECLARE
    v_caller_rol text;
    v_caller_clinica uuid;
    v_target_clinica uuid;
    v_user_id uuid := gen_random_uuid();
    v_usuario_limpio text := lower(trim(p_usuario));
    v_email text := v_usuario_limpio || '@vexavet.local';
    v_encrypted_pw text := crypt(p_password, gen_salt('bf', 10));
    v_rol_perfiles text;
    v_rol_sistema text;
BEGIN
    SELECT rol, clinica_id INTO v_caller_rol, v_caller_clinica
    FROM public.perfiles
    WHERE id = auth.uid() AND activo = true;

    IF v_caller_rol IS NULL OR v_caller_rol NOT IN ('super_admin', 'administrador') THEN
        RAISE EXCEPTION 'No tienes permisos para crear usuarios.';
    END IF;

    IF v_usuario_limpio !~ '^[a-z0-9._-]{3,30}$' THEN
        RAISE EXCEPTION 'El usuario debe tener entre 3 y 30 caracteres (solo letras minúsculas, números, punto, guion o guion bajo).';
    END IF;

    IF length(coalesce(p_password, '')) < 6 THEN
        RAISE EXCEPTION 'La contraseña debe tener al menos 6 caracteres.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.perfiles WHERE lower(usuario) = v_usuario_limpio) THEN
        RAISE EXCEPTION 'El usuario ""%"" ya está registrado.', v_usuario_limpio;
    END IF;

    CASE lower(trim(p_rol))
        WHEN 'super_admin' THEN
            v_rol_perfiles := 'super_admin';
            v_rol_sistema  := 'super_admin';
        WHEN 'administrador', 'admin_clinica', 'administrador de clínica', 'administrador de clinica' THEN
            v_rol_perfiles := 'administrador';
            v_rol_sistema  := 'admin_clinica';
        ELSE
            v_rol_perfiles := 'veterinario';
            v_rol_sistema  := 'veterinario';
    END CASE;

    IF v_rol_perfiles = 'super_admin' THEN
        IF v_caller_rol <> 'super_admin' THEN
            RAISE EXCEPTION 'Solo una cuenta Super Admin puede crear otros usuarios Super Admin.';
        END IF;
        v_target_clinica := NULL;
    ELSE
        IF v_caller_rol = 'super_admin' THEN
            v_target_clinica := COALESCE(p_clinica_id, '11111111-1111-1111-1111-111111111111'::uuid);
        ELSE
            v_target_clinica := v_caller_clinica;
        END IF;

        IF v_target_clinica IS NULL THEN
            RAISE EXCEPTION 'Debes seleccionar una clínica veterinaria válida para este usuario.';
        END IF;
    END IF;

    INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at,
        confirmation_token, recovery_token,
        email_change, email_change_token_new, email_change_token_current,
        reauthentication_token, phone_change, phone_change_token,
        is_sso_user, is_anonymous
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        v_email,
        v_encrypted_pw,
        now(),
        '{""provider"":""email"",""providers"":[""email""]}'::jsonb,
        jsonb_build_object('nombre', trim(p_nombre), 'usuario', v_usuario_limpio, 'rol', v_rol_perfiles, 'clinica_id', v_target_clinica),
        now(), now(),
        '', '', '', '', '', '', '', '',
        false, false
    );

    INSERT INTO auth.identities (
        id, user_id, provider_id, identity_data, provider,
        last_sign_in_at, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        v_user_id,
        v_user_id::text,
        jsonb_build_object('sub', v_user_id::text, 'email', v_email),
        'email',
        now(), now(), now()
    );

    INSERT INTO public.perfiles (id, email, nombre, rol, activo, creado_en, usuario, clinica_id)
    VALUES (v_user_id, v_email, trim(p_nombre), v_rol_perfiles, true, now(), v_usuario_limpio, v_target_clinica)
    ON CONFLICT (id) DO UPDATE SET
        email      = EXCLUDED.email,
        nombre     = EXCLUDED.nombre,
        rol        = EXCLUDED.rol,
        activo     = true,
        usuario    = EXCLUDED.usuario,
        clinica_id = EXCLUDED.clinica_id;

    INSERT INTO public.usuarios_sistema (id, clinica_id, nombre_completo, email, password_hash, rol, activo)
    VALUES (v_user_id, v_target_clinica, trim(p_nombre), v_email, v_encrypted_pw, v_rol_sistema, true)
    ON CONFLICT (id) DO UPDATE SET
        clinica_id      = EXCLUDED.clinica_id,
        nombre_completo = EXCLUDED.nombre_completo,
        password_hash   = EXCLUDED.password_hash,
        rol             = EXCLUDED.rol,
        activo          = true;

    RETURN v_user_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.editar_usuario_admin(p_id uuid, p_usuario text, p_nombre text, p_rol text, p_password text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth', 'extensions'
AS $function$
DECLARE
    v_caller_rol text;
    v_caller_clinica uuid;
    v_target_rol text;
    v_target_clinica uuid;
    v_usuario_limpio text := lower(trim(p_usuario));
    v_email text := v_usuario_limpio || '@vexavet.local';
    v_rol_perfiles text;
    v_rol_sistema text;
    v_new_hash text;
BEGIN
    SELECT rol, clinica_id INTO v_caller_rol, v_caller_clinica
    FROM public.perfiles WHERE id = auth.uid() AND activo = true;

    IF v_caller_rol IS NULL OR v_caller_rol NOT IN ('super_admin', 'administrador') THEN
        RAISE EXCEPTION 'No tienes permisos para editar usuarios.';
    END IF;

    SELECT rol, clinica_id INTO v_target_rol, v_target_clinica
    FROM public.perfiles WHERE id = p_id;

    IF v_target_rol IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado.';
    END IF;

    IF v_caller_rol <> 'super_admin' THEN
        IF v_target_rol = 'super_admin' OR v_target_clinica IS DISTINCT FROM v_caller_clinica THEN
            RAISE EXCEPTION 'No tienes permisos para modificar este usuario.';
        END IF;
        IF lower(trim(p_rol)) = 'super_admin' THEN
            RAISE EXCEPTION 'Solo un Super Admin puede asignar el rol Super Admin.';
        END IF;
    END IF;

    IF v_usuario_limpio !~ '^[a-z0-9._-]{3,30}$' THEN
        RAISE EXCEPTION 'Formato de usuario inválido (3-30 caracteres en minúscula).';
    END IF;

    IF EXISTS (SELECT 1 FROM public.perfiles WHERE lower(usuario) = v_usuario_limpio AND id <> p_id) THEN
        RAISE EXCEPTION 'El nombre de usuario ""%"" ya está en uso.', v_usuario_limpio;
    END IF;

    CASE lower(trim(p_rol))
        WHEN 'super_admin' THEN
            v_rol_perfiles := 'super_admin';
            v_rol_sistema  := 'super_admin';
        WHEN 'administrador', 'admin_clinica', 'administrador de clínica', 'administrador de clinica' THEN
            v_rol_perfiles := 'administrador';
            v_rol_sistema  := 'admin_clinica';
        ELSE
            v_rol_perfiles := 'veterinario';
            v_rol_sistema  := 'veterinario';
    END CASE;

    IF p_password IS NOT NULL AND length(trim(p_password)) >= 6 THEN
        v_new_hash := crypt(p_password, gen_salt('bf', 10));
    END IF;

    UPDATE public.perfiles SET
        usuario    = v_usuario_limpio,
        email      = v_email,
        nombre     = trim(p_nombre),
        rol        = v_rol_perfiles,
        clinica_id = CASE WHEN v_rol_perfiles = 'super_admin' THEN NULL ELSE clinica_id END
    WHERE id = p_id;

    UPDATE public.usuarios_sistema SET
        email           = v_email,
        nombre_completo = trim(p_nombre),
        password_hash   = COALESCE(v_new_hash, password_hash),
        rol             = v_rol_sistema,
        clinica_id      = CASE WHEN v_rol_perfiles = 'super_admin' THEN NULL ELSE clinica_id END
    WHERE id = p_id;

    UPDATE auth.users SET
        email              = v_email,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('nombre', trim(p_nombre), 'usuario', v_usuario_limpio, 'rol', v_rol_perfiles),
        encrypted_password = COALESCE(v_new_hash, encrypted_password),
        updated_at         = now()
    WHERE id = p_id;

    UPDATE auth.identities SET
        identity_data = identity_data || jsonb_build_object('email', v_email),
        updated_at    = now()
    WHERE user_id = p_id AND provider = 'email';
END;
$function$
;

CREATE OR REPLACE FUNCTION public.eliminar_usuario_admin(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
DECLARE
    v_caller_rol text;
    v_caller_clinica uuid;
    v_target_rol text;
    v_target_clinica uuid;
    v_target_email text;
BEGIN
    IF p_id = auth.uid() THEN
        RAISE EXCEPTION 'No puedes eliminar tu propia cuenta activa.';
    END IF;

    SELECT rol, clinica_id INTO v_caller_rol, v_caller_clinica
    FROM public.perfiles WHERE id = auth.uid() AND activo = true;

    IF v_caller_rol IS NULL OR v_caller_rol NOT IN ('super_admin', 'administrador') THEN
        RAISE EXCEPTION 'No tienes permisos para eliminar usuarios.';
    END IF;

    SELECT rol, clinica_id, email INTO v_target_rol, v_target_clinica, v_target_email
    FROM public.perfiles WHERE id = p_id;

    IF v_target_rol IS NULL THEN
        RAISE EXCEPTION 'Usuario no encontrado.';
    END IF;

    -- Solo un super_admin puede eliminar a otro super_admin o usuarios de otras clínicas
    IF v_caller_rol <> 'super_admin' THEN
        IF v_target_rol = 'super_admin' OR v_target_clinica IS DISTINCT FROM v_caller_clinica THEN
            RAISE EXCEPTION 'No tienes permisos para eliminar este usuario.';
        END IF;
    END IF;

    -- Evitar dejar el sistema sin ningún super_admin
    IF v_target_rol = 'super_admin' AND (SELECT count(*) FROM public.perfiles WHERE rol = 'super_admin') <= 1 THEN
        RAISE EXCEPTION 'No puedes eliminar el único Super Admin del sistema.';
    END IF;

    DELETE FROM public.usuarios_sistema WHERE id = p_id OR lower(email) = lower(v_target_email);
    DELETE FROM public.perfiles WHERE id = p_id;
    DELETE FROM auth.users WHERE id = p_id;
END;
$function$
;

CREATE TRIGGER trg_mascotas_actualizado BEFORE UPDATE ON mascotas FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION crear_perfil();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON mascotas FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON vacunas FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON desparasitaciones FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON consultas FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON cirugias FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON medicacion FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_log AFTER INSERT OR DELETE OR UPDATE ON examenes FOR EACH ROW EXECUTE FUNCTION log_cambio();

CREATE TRIGGER trg_eliminar_usuarios_clinica BEFORE DELETE ON clinicas FOR EACH ROW EXECUTE FUNCTION eliminar_usuarios_de_clinica();

ALTER TABLE public.mascotas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.registro_actividad ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.vacunas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.desparasitaciones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.consultas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cirugias ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.medicacion ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.examenes ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.propietarios ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.documentos_clinicos ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.citas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.procedimientos ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.procedimientos_mascota ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.hospitalizaciones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.kardex_hospitalizacion ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.movimientos_inventario ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ventas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notificaciones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.campanas_marketing ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.configuracion_clinica ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.plataforma_config ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.clinicas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.usuarios_sistema ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.consultorios ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.historia_clinica ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.solicitudes_tareas ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.proveedores ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.inventario_items ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.documentos_venta ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.movimientos_caja ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.planes_afiliados ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS mascotas_select ON public.mascotas;
CREATE POLICY mascotas_select ON public.mascotas AS PERMISSIVE FOR SELECT TO authenticated USING (es_staff());

DROP POLICY IF EXISTS mascotas_insert ON public.mascotas;
CREATE POLICY mascotas_insert ON public.mascotas AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (es_staff());

DROP POLICY IF EXISTS mascotas_update ON public.mascotas;
CREATE POLICY mascotas_update ON public.mascotas AS PERMISSIVE FOR UPDATE TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS mascotas_delete ON public.mascotas;
CREATE POLICY mascotas_delete ON public.mascotas AS PERMISSIVE FOR DELETE TO authenticated USING (es_admin());

DROP POLICY IF EXISTS staff_todo ON public.vacunas;
CREATE POLICY staff_todo ON public.vacunas AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_todo ON public.desparasitaciones;
CREATE POLICY staff_todo ON public.desparasitaciones AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_todo ON public.consultas;
CREATE POLICY staff_todo ON public.consultas AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_todo ON public.cirugias;
CREATE POLICY staff_todo ON public.cirugias AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_todo ON public.medicacion;
CREATE POLICY staff_todo ON public.medicacion AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_todo ON public.examenes;
CREATE POLICY staff_todo ON public.examenes AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS perfiles_select ON public.perfiles;
CREATE POLICY perfiles_select ON public.perfiles AS PERMISSIVE FOR SELECT TO authenticated USING (((id = auth.uid()) OR es_admin()));

DROP POLICY IF EXISTS log_select ON public.registro_actividad;
CREATE POLICY log_select ON public.registro_actividad AS PERMISSIVE FOR SELECT TO authenticated USING (es_admin());

DROP POLICY IF EXISTS fotos_staff_select ON storage.objects;
CREATE POLICY fotos_staff_select ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = 'fotos-mascotas'::text) AND es_staff()));

DROP POLICY IF EXISTS fotos_staff_insert ON storage.objects;
CREATE POLICY fotos_staff_insert ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'fotos-mascotas'::text) AND es_staff()));

DROP POLICY IF EXISTS fotos_staff_update ON storage.objects;
CREATE POLICY fotos_staff_update ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = 'fotos-mascotas'::text) AND es_staff())) WITH CHECK (((bucket_id = 'fotos-mascotas'::text) AND es_staff()));

DROP POLICY IF EXISTS fotos_staff_delete ON storage.objects;
CREATE POLICY fotos_staff_delete ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'fotos-mascotas'::text) AND es_staff()));

DROP POLICY IF EXISTS perfiles_admin_insert ON public.perfiles;
CREATE POLICY perfiles_admin_insert ON public.perfiles AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (es_admin());

DROP POLICY IF EXISTS perfiles_admin_update ON public.perfiles;
CREATE POLICY perfiles_admin_update ON public.perfiles AS PERMISSIVE FOR UPDATE TO authenticated USING (es_admin()) WITH CHECK (es_admin());

DROP POLICY IF EXISTS perfiles_admin_delete ON public.perfiles;
CREATE POLICY perfiles_admin_delete ON public.perfiles AS PERMISSIVE FOR DELETE TO authenticated USING (es_admin());

DROP POLICY IF EXISTS log_insert ON public.registro_actividad;
CREATE POLICY log_insert ON public.registro_actividad AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((usuario_id = auth.uid()));

DROP POLICY IF EXISTS staff_all_propietarios ON public.propietarios;
CREATE POLICY staff_all_propietarios ON public.propietarios AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_documentos_clinicos ON public.documentos_clinicos;
CREATE POLICY staff_all_documentos_clinicos ON public.documentos_clinicos AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_citas ON public.citas;
CREATE POLICY staff_all_citas ON public.citas AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_procedimientos ON public.procedimientos;
CREATE POLICY staff_all_procedimientos ON public.procedimientos AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_procedimientos_mascota ON public.procedimientos_mascota;
CREATE POLICY staff_all_procedimientos_mascota ON public.procedimientos_mascota AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_hospitalizaciones ON public.hospitalizaciones;
CREATE POLICY staff_all_hospitalizaciones ON public.hospitalizaciones AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_kardex_hospitalizacion ON public.kardex_hospitalizacion;
CREATE POLICY staff_all_kardex_hospitalizacion ON public.kardex_hospitalizacion AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_productos ON public.productos;
CREATE POLICY staff_all_productos ON public.productos AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_movimientos_inventario ON public.movimientos_inventario;
CREATE POLICY staff_all_movimientos_inventario ON public.movimientos_inventario AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_ventas ON public.ventas;
CREATE POLICY staff_all_ventas ON public.ventas AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_notificaciones ON public.notificaciones;
CREATE POLICY staff_all_notificaciones ON public.notificaciones AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_campanas_marketing ON public.campanas_marketing;
CREATE POLICY staff_all_campanas_marketing ON public.campanas_marketing AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS staff_all_configuracion_clinica ON public.configuracion_clinica;
CREATE POLICY staff_all_configuracion_clinica ON public.configuracion_clinica AS PERMISSIVE FOR ALL TO authenticated USING (es_staff()) WITH CHECK (es_staff());

DROP POLICY IF EXISTS ""Lectura publica configuracion"" ON public.configuracion_clinica;
CREATE POLICY ""Lectura publica configuracion"" ON public.configuracion_clinica AS PERMISSIVE FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS ""Edicion configuracion autenticados"" ON public.configuracion_clinica;
CREATE POLICY ""Edicion configuracion autenticados"" ON public.configuracion_clinica AS PERMISSIVE FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_plataforma_config"" ON public.plataforma_config;
CREATE POLICY ""Acceso_Vexavet_plataforma_config"" ON public.plataforma_config AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_usuarios_sistema"" ON public.usuarios_sistema;
CREATE POLICY ""Acceso_Vexavet_usuarios_sistema"" ON public.usuarios_sistema AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_historia_clinica"" ON public.historia_clinica;
CREATE POLICY ""Acceso_Vexavet_historia_clinica"" ON public.historia_clinica AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_inventario_items"" ON public.inventario_items;
CREATE POLICY ""Acceso_Vexavet_inventario_items"" ON public.inventario_items AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_documentos_venta"" ON public.documentos_venta;
CREATE POLICY ""Acceso_Vexavet_documentos_venta"" ON public.documentos_venta AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_clinicas"" ON public.clinicas;
CREATE POLICY ""Acceso_Vexavet_clinicas"" ON public.clinicas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_perfiles"" ON public.perfiles;
CREATE POLICY ""Acceso_Vexavet_perfiles"" ON public.perfiles AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_mascotas"" ON public.mascotas;
CREATE POLICY ""Acceso_Vexavet_mascotas"" ON public.mascotas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_propietarios"" ON public.propietarios;
CREATE POLICY ""Acceso_Vexavet_propietarios"" ON public.propietarios AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_consultas"" ON public.consultas;
CREATE POLICY ""Acceso_Vexavet_consultas"" ON public.consultas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_vacunas"" ON public.vacunas;
CREATE POLICY ""Acceso_Vexavet_vacunas"" ON public.vacunas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_desparasitaciones"" ON public.desparasitaciones;
CREATE POLICY ""Acceso_Vexavet_desparasitaciones"" ON public.desparasitaciones AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_cirugias"" ON public.cirugias;
CREATE POLICY ""Acceso_Vexavet_cirugias"" ON public.cirugias AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_examenes"" ON public.examenes;
CREATE POLICY ""Acceso_Vexavet_examenes"" ON public.examenes AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_medicacion"" ON public.medicacion;
CREATE POLICY ""Acceso_Vexavet_medicacion"" ON public.medicacion AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_documentos_clinicos"" ON public.documentos_clinicos;
CREATE POLICY ""Acceso_Vexavet_documentos_clinicos"" ON public.documentos_clinicos AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_citas"" ON public.citas;
CREATE POLICY ""Acceso_Vexavet_citas"" ON public.citas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_procedimientos"" ON public.procedimientos;
CREATE POLICY ""Acceso_Vexavet_procedimientos"" ON public.procedimientos AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_procedimientos_mascota"" ON public.procedimientos_mascota;
CREATE POLICY ""Acceso_Vexavet_procedimientos_mascota"" ON public.procedimientos_mascota AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_hospitalizaciones"" ON public.hospitalizaciones;
CREATE POLICY ""Acceso_Vexavet_hospitalizaciones"" ON public.hospitalizaciones AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_kardex_hospitalizacion"" ON public.kardex_hospitalizacion;
CREATE POLICY ""Acceso_Vexavet_kardex_hospitalizacion"" ON public.kardex_hospitalizacion AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_productos"" ON public.productos;
CREATE POLICY ""Acceso_Vexavet_productos"" ON public.productos AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_movimientos_inventario"" ON public.movimientos_inventario;
CREATE POLICY ""Acceso_Vexavet_movimientos_inventario"" ON public.movimientos_inventario AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_ventas"" ON public.ventas;
CREATE POLICY ""Acceso_Vexavet_ventas"" ON public.ventas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_notificaciones"" ON public.notificaciones;
CREATE POLICY ""Acceso_Vexavet_notificaciones"" ON public.notificaciones AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_campanas_marketing"" ON public.campanas_marketing;
CREATE POLICY ""Acceso_Vexavet_campanas_marketing"" ON public.campanas_marketing AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_registro_actividad"" ON public.registro_actividad;
CREATE POLICY ""Acceso_Vexavet_registro_actividad"" ON public.registro_actividad AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_configuracion_clinica"" ON public.configuracion_clinica;
CREATE POLICY ""Acceso_Vexavet_configuracion_clinica"" ON public.configuracion_clinica AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_consultorios"" ON public.consultorios;
CREATE POLICY ""Acceso_Vexavet_consultorios"" ON public.consultorios AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_solicitudes_tareas"" ON public.solicitudes_tareas;
CREATE POLICY ""Acceso_Vexavet_solicitudes_tareas"" ON public.solicitudes_tareas AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_proveedores"" ON public.proveedores;
CREATE POLICY ""Acceso_Vexavet_proveedores"" ON public.proveedores AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_movimientos_caja"" ON public.movimientos_caja;
CREATE POLICY ""Acceso_Vexavet_movimientos_caja"" ON public.movimientos_caja AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS ""Acceso_Vexavet_planes_afiliados"" ON public.planes_afiliados;
CREATE POLICY ""Acceso_Vexavet_planes_afiliados"" ON public.planes_afiliados AS PERMISSIVE FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS super_admin_metadata_clinicas ON public.clinicas;
CREATE POLICY super_admin_metadata_clinicas ON public.clinicas AS PERMISSIVE FOR ALL TO authenticated USING (((((auth.jwt() -> 'user_metadata'::text) ->> 'rol'::text) = 'super_admin'::text) OR (((auth.jwt() -> 'app_metadata'::text) ->> 'rol'::text) = 'super_admin'::text))) WITH CHECK (((((auth.jwt() -> 'user_metadata'::text) ->> 'rol'::text) = 'super_admin'::text) OR (((auth.jwt() -> 'app_metadata'::text) ->> 'rol'::text) = 'super_admin'::text)));

DROP POLICY IF EXISTS autenticados_acceso_clinicas ON public.clinicas;
CREATE POLICY autenticados_acceso_clinicas ON public.clinicas AS PERMISSIVE FOR ALL TO authenticated USING (true) WITH CHECK (true);

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;

NOTIFY pgrst, 'reload schema';"