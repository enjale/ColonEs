// Piezas básicas de la interfaz. Solo presentación: sin validaciones.
import { Ionicons, IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleProp, StyleSheet, Switch, Text, TextInput, TextStyle, View, ViewStyle } from 'react-native';

import { Categoria, categorias, EstadoGasto } from '@/data/maqueta';
import { espacio, radio, useColores } from '@/theme/colores';
import { TipoRenta, TIPOS_RENTA } from '@/utils/descuentos';
import { NOMBRES_DIAS, NOMBRES_MESES } from '@/utils/fechas';
import { formatoMonto } from '@/utils/formato';

export function Tarjeta({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  const c = useColores();
  return (
    <View style={[styles.tarjeta, { backgroundColor: c.superficie, borderColor: c.borde }, estilo]}>{children}</View>
  );
}

export function TituloSeccion({ children, accion }: { children: string; accion?: ReactNode }) {
  const c = useColores();
  return (
    <View style={styles.filaEntre}>
      <Text style={[styles.tituloSeccion, { color: c.texto }]}>{children}</Text>
      {accion}
    </View>
  );
}

export function Texto({ children, suave, estilo }: { children: ReactNode; suave?: boolean; estilo?: object }) {
  const c = useColores();
  return <Text style={[{ color: suave ? c.textoSuave : c.texto, fontSize: 14 }, estilo]}>{children}</Text>;
}

type VarianteBoton = 'primario' | 'exito' | 'secundario' | 'peligro';

export function Boton({
  titulo,
  variante = 'primario',
  icono,
  onPress,
  cargando,
}: {
  titulo: string;
  variante?: VarianteBoton;
  icono?: IoniconsIconName;
  onPress?: () => void;
  // Muestra un indicador y bloquea el botón mientras termina una operación
  cargando?: boolean;
}) {
  const c = useColores();
  const fondo = { primario: c.primario, exito: c.exito, secundario: c.superficie, peligro: c.peligroSuave }[variante];
  const texto = { primario: c.sobrePrimario, exito: c.sobrePrimario, secundario: c.primario, peligro: c.peligro }[variante];

  return (
    <Pressable
      onPress={onPress}
      disabled={cargando}
      accessibilityRole="button"
      accessibilityState={{ busy: cargando, disabled: cargando }}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: fondo, opacity: cargando ? 0.7 : pressed ? 0.85 : 1 },
        variante === 'secundario' && { borderWidth: 1, borderColor: c.borde },
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={texto} />
      ) : (
        icono && <Ionicons name={icono} size={18} color={texto} />
      )}
      <Text style={[styles.botonTexto, { color: texto }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Campo({
  etiqueta,
  placeholder,
  valor,
  prefijo,
  tipo = 'texto',
  ayuda,
  texto,
  alCambiar,
  linea,
}: {
  etiqueta: string;
  placeholder?: string;
  valor?: string;
  prefijo?: string;
  tipo?: 'texto' | 'usuario' | 'correo' | 'clave' | 'numero';
  ayuda?: string;
  // Para campos controlados (ej. login); si se omiten, el campo es libre
  texto?: string;
  alCambiar?: (texto: string) => void;
  // Estilo de solo línea inferior, sin caja (login)
  linea?: boolean;
}) {
  const c = useColores();
  // En contraseñas, el ojo alterna entre ocultar y mostrar lo escrito
  const [claveVisible, setClaveVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);

  const manejarCambioTexto = (textoNuevo: string) => {
    if (!alCambiar) return;
    if (tipo === 'numero') {
      // Permitir solo números y como máximo un punto decimal con hasta 2 decimales
      const limpio = textoNuevo.replace(/,/g, '.').replace(/[^\d.]/g, '');
      const partes = limpio.split('.');
      if (partes.length > 2) return;
      if (partes[1] && partes[1].length > 2) return;
      alCambiar(limpio);
      return;
    }
    alCambiar(textoNuevo);
  };

  return (
    <View style={{ gap: linea ? 2 : espacio.xs }}>
      <Text style={linea ? [styles.etiquetaLinea, { color: c.textoSuave }] : [styles.etiqueta, { color: c.texto }]}>
        {etiqueta}
      </Text>
      <View
        style={
          linea
            ? [styles.campoLinea, { borderBottomColor: enfocado ? c.primario : c.borde }]
            : [styles.campo, { backgroundColor: c.superficie, borderColor: c.borde }]
        }
      >
        {prefijo && <Text style={[styles.prefijo, { color: c.textoSuave }]}>{prefijo}</Text>}
        <TextInput
          defaultValue={valor}
          value={texto}
          onChangeText={manejarCambioTexto}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          placeholder={placeholder}
          placeholderTextColor={c.textoSuave}
          secureTextEntry={tipo === 'clave' && !claveVisible}
          keyboardType={tipo === 'numero' ? 'decimal-pad' : tipo === 'correo' ? 'email-address' : 'default'}
          inputMode={tipo === 'numero' ? 'decimal' : tipo === 'correo' ? 'email' : 'text'}
          autoCapitalize={tipo === 'texto' ? 'sentences' : 'none'}
          autoCorrect={tipo === 'texto'}
          style={[styles.entrada, { color: c.texto }, linea && { outlineWidth: 0 }]}
        />
        {tipo === 'clave' && (
          <Pressable
            onPress={() => setClaveVisible(!claveVisible)}
            accessibilityRole="button"
            accessibilityLabel={claveVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            hitSlop={8}
          >
            <Ionicons name={claveVisible ? 'eye-off-outline' : 'eye-outline'} size={22} color={c.textoSuave} />
          </Pressable>
        )}
      </View>
      {ayuda && <Text style={{ color: c.textoSuave, fontSize: 12 }}>{ayuda}</Text>}
    </View>
  );
}

const DIAS_SEMANA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

// Campo de fecha: al tocarlo abre un calendario mensual para elegir el día
export function CampoFecha({
  etiqueta,
  fecha,
  alCambiar,
}: {
  etiqueta: string;
  fecha: Date;
  alCambiar: (fecha: Date) => void;
}) {
  const c = useColores();
  const [abierto, setAbierto] = useState(false);
  const [visible, setVisible] = useState({ mes: fecha.getMonth(), anio: fecha.getFullYear() });

  const abrir = () => {
    setVisible({ mes: fecha.getMonth(), anio: fecha.getFullYear() });
    setAbierto(true);
  };
  const moverMes = (cambio: number) =>
    setVisible((v) => {
      const d = new Date(v.anio, v.mes + cambio, 1);
      return { mes: d.getMonth(), anio: d.getFullYear() };
    });
  const elegir = (nueva: Date) => {
    alCambiar(nueva);
    setAbierto(false);
  };

  // Huecos antes del día 1 para que caiga en su día de la semana (semana D–S)
  const huecos = new Date(visible.anio, visible.mes, 1).getDay();
  const diasDelMes = new Date(visible.anio, visible.mes + 1, 0).getDate();
  const celdas = [...Array<null>(huecos).fill(null), ...Array.from({ length: diasDelMes }, (_, i) => i + 1)];
  const hoy = new Date();
  const diaSemana = NOMBRES_DIAS[fecha.getDay()];
  const esDia = (d: Date, dia: number) =>
    d.getFullYear() === visible.anio && d.getMonth() === visible.mes && d.getDate() === dia;

  return (
    <View style={{ gap: espacio.xs }}>
      <Text style={[styles.etiqueta, { color: c.texto }]}>{etiqueta}</Text>
      <Pressable
        onPress={abrir}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${fecha.getDate()} de ${NOMBRES_MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`}
        style={[styles.campo, { backgroundColor: c.superficie, borderColor: c.borde, gap: espacio.sm }]}
      >
        <Ionicons name="calendar-outline" size={20} color={c.primario} />
        <Text style={{ flex: 1, color: c.texto, fontSize: 16 }}>
          {`${diaSemana[0].toUpperCase()}${diaSemana.slice(1)}, ${fecha.getDate()} de ${NOMBRES_MESES[fecha.getMonth()].toLowerCase()} de ${fecha.getFullYear()}`}
        </Text>
        <Ionicons name="chevron-down" size={18} color={c.textoSuave} />
      </Pressable>

      <Modal transparent visible={abierto} animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable style={styles.modalFondo} onPress={() => setAbierto(false)}>
          {/* Pressable interno para que tocar el calendario no lo cierre */}
          <Pressable style={[styles.modalTarjeta, { backgroundColor: c.superficie, borderColor: c.borde }]}>
            <View style={[styles.filaEntre, { width: '100%' }]}>
              <Pressable onPress={() => moverMes(-1)} hitSlop={8} accessibilityLabel="Mes anterior">
                <Ionicons name="chevron-back" size={22} color={c.primario} />
              </Pressable>
              <Text style={[styles.modalTitulo, { color: c.texto }]}>
                {NOMBRES_MESES[visible.mes]} {visible.anio}
              </Text>
              <Pressable onPress={() => moverMes(1)} hitSlop={8} accessibilityLabel="Mes siguiente">
                <Ionicons name="chevron-forward" size={22} color={c.primario} />
              </Pressable>
            </View>

            <View style={styles.calendarioRejilla}>
              {DIAS_SEMANA.map((d, i) => (
                <View key={`encabezado-${i}`} style={styles.calendarioCelda}>
                  <Text style={{ color: c.textoSuave, fontSize: 12, fontWeight: '600' }}>{d}</Text>
                </View>
              ))}
              {celdas.map((dia, i) => {
                if (dia === null) return <View key={`hueco-${i}`} style={styles.calendarioCelda} />;
                const elegido = esDia(fecha, dia);
                const esHoy = esDia(hoy, dia);
                return (
                  <Pressable
                    key={dia}
                    onPress={() => elegir(new Date(visible.anio, visible.mes, dia))}
                    accessibilityRole="button"
                    accessibilityState={{ selected: elegido }}
                    accessibilityLabel={`${dia} de ${NOMBRES_MESES[visible.mes]}`}
                    style={styles.calendarioCelda}
                  >
                    <View
                      style={[
                        styles.calendarioDia,
                        elegido && { backgroundColor: c.primario },
                        esHoy && !elegido && { borderWidth: 1, borderColor: c.primario },
                      ]}
                    >
                      <Text
                        style={{ color: elegido ? c.sobrePrimario : c.texto, fontWeight: elegido || esHoy ? '700' : '400' }}
                      >
                        {dia}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.modalAcciones}>
              <View style={{ flex: 1 }}>
                <Boton titulo="Cancelar" variante="secundario" onPress={() => setAbierto(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <Boton titulo="Hoy" onPress={() => elegir(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()))} />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// Grupo de opciones tipo radio; sin alElegir la opción marcada es fija (maqueta). -1 = ninguna
export function Opciones({
  opciones,
  seleccionada,
  columnas = false,
  alElegir,
}: {
  opciones: { titulo: string; detalle?: string }[];
  seleccionada: number;
  columnas?: boolean;
  alElegir?: (indice: number) => void;
}) {
  const c = useColores();
  return (
    <View style={columnas ? styles.filaEnvuelta : { gap: espacio.sm }}>
      {opciones.map((o, i) => {
        const activa = i === seleccionada;
        return (
          <Pressable
            key={o.titulo}
            onPress={alElegir && (() => alElegir(i))}
            accessibilityRole="radio"
            accessibilityState={{ checked: activa }}
            style={[
              columnas ? styles.chip : styles.opcion,
              {
                backgroundColor: activa ? c.primarioSuave : c.superficie,
                borderColor: activa ? c.primario : c.borde,
              },
            ]}
          >
            {!columnas && (
              <Ionicons name={activa ? 'radio-button-on' : 'radio-button-off'} size={20} color={activa ? c.primario : c.textoSuave} />
            )}
            <View style={{ flexShrink: 1 }}>
              <Text style={{ color: activa ? c.primario : c.texto, fontWeight: '600' }}>{o.titulo}</Text>
              {o.detalle && <Text style={{ color: c.textoSuave, fontSize: 12 }}>{o.detalle}</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const OPCIONES_TIPO_RENTA = [
  { titulo: 'Por tramos', detalle: 'Asalariado · tabla de Hacienda sobre salario menos ISSS y AFP' },
  { titulo: '10% fijo', detalle: 'Servicios profesionales o independiente · 10% del monto bruto' },
];

// Se muestra debajo de la casilla de renta cuando está marcada (HU02)
export function SelectorTipoRenta({ tipo, alCambiar }: { tipo: TipoRenta; alCambiar: (tipo: TipoRenta) => void }) {
  const c = useColores();
  return (
    <View style={{ gap: espacio.sm, paddingLeft: espacio.lg }}>
      <Text style={{ color: c.textoSuave, fontSize: 12, fontWeight: '600' }}>¿Cómo te retienen la renta?</Text>
      <Opciones
        seleccionada={TIPOS_RENTA.indexOf(tipo)}
        alElegir={(i) => alCambiar(TIPOS_RENTA[i])}
        opciones={OPCIONES_TIPO_RENTA}
      />
    </View>
  );
}

export function Casilla({
  titulo,
  detalle,
  marcada,
  alCambiar,
}: {
  titulo: string;
  detalle?: string;
  marcada: boolean;
  alCambiar?: (marcada: boolean) => void;
}) {
  const c = useColores();
  return (
    <Pressable
      onPress={alCambiar && (() => alCambiar(!marcada))}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marcada }}
      style={[styles.opcion, { backgroundColor: c.superficie, borderColor: marcada ? c.primario : c.borde }]}
    >
      <Ionicons name={marcada ? 'checkbox' : 'square-outline'} size={22} color={marcada ? c.primario : c.textoSuave} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>{titulo}</Text>
        {detalle && <Text style={{ color: c.textoSuave, fontSize: 12 }}>{detalle}</Text>}
      </View>
    </Pressable>
  );
}

export function Interruptor({
  titulo,
  detalle,
  activo,
  alCambiar,
}: {
  titulo: string;
  detalle?: string;
  activo: boolean;
  alCambiar?: (activo: boolean) => void;
}) {
  const c = useColores();
  return (
    <View style={styles.filaEntre}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>{titulo}</Text>
        {detalle && <Text style={{ color: c.textoSuave, fontSize: 12 }}>{detalle}</Text>}
      </View>
      <Switch
        value={activo}
        onValueChange={alCambiar}
        trackColor={{ true: c.exito, false: c.borde }}
        thumbColor={c.sobrePrimario}
      />
    </View>
  );
}

export function Avatar({ categoria }: { categoria: Categoria }) {
  // Una categoría desconocida (dato viejo o mal escrito) se muestra como "Otros"
  const cat = categorias[categoria] ?? categorias.otros;
  return (
    <View
      style={[styles.avatar, { backgroundColor: cat.fondo }]}
      accessible
      accessibilityLabel={cat.nombre}
    >
      <Ionicons name={cat.icono} size={20} color={cat.texto} />
    </View>
  );
}

export function Insignia({ estado }: { estado: EstadoGasto | 'programado' | 'aplicado' }) {
  const c = useColores();
  const estilos = {
    pagado: { fondo: c.exitoSuave, texto: c.exito, etiqueta: 'Pagado' },
    aplicado: { fondo: c.exitoSuave, texto: c.exito, etiqueta: 'Aplicado' },
    pendiente: { fondo: c.pendienteSuave, texto: c.pendiente, etiqueta: 'Pendiente' },
    programado: { fondo: c.primarioSuave, texto: c.primario, etiqueta: 'Programado' },
  }[estado];
  return (
    <View style={[styles.insignia, { backgroundColor: estilos.fondo }]}>
      <Text style={{ color: estilos.texto, fontSize: 11, fontWeight: '700' }}>{estilos.etiqueta}</Text>
    </View>
  );
}

export function FilaMovimiento({
  categoria,
  nombre,
  detalle,
  monto,
  estado,
  esIngreso,
  pie,
}: {
  categoria?: Categoria;
  nombre: string;
  detalle: string;
  monto: number;
  estado?: EstadoGasto | 'programado' | 'aplicado';
  esIngreso?: boolean;
  pie?: ReactNode;
}) {
  const c = useColores();
  return (
    <View style={{ gap: espacio.sm }}>
      <View style={styles.fila}>
        {categoria ? (
          <Avatar categoria={categoria} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: c.exitoSuave }]}>
            <Ionicons name="add" size={20} color={c.exito} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.texto, fontWeight: '600' }} numberOfLines={1}>
            {nombre}
          </Text>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>{detalle}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={{ color: esIngreso ? c.exito : c.texto, fontWeight: '700' }}>
            {esIngreso ? '+' : ''}
            {formatoMonto(monto)}
          </Text>
          {estado && <Insignia estado={estado} />}
        </View>
      </View>
      {pie}
    </View>
  );
}

export function Separador() {
  const c = useColores();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.borde, marginVertical: espacio.md }} />;
}

export function BarraProgreso({ porcentaje }: { porcentaje: number }) {
  const c = useColores();
  const color = porcentaje > 100 ? c.peligro : porcentaje >= 80 ? c.peligroMedio : c.primario;
  return (
    <View style={[styles.barra, { backgroundColor: c.superficieAlt }]}>
      <View style={{ width: `${Math.min(porcentaje, 100)}%`, backgroundColor: color, height: '100%', borderRadius: 99 }} />
    </View>
  );
}

export function FilaDato({ etiqueta, valor, fuerte, color }: { etiqueta: string; valor: string; fuerte?: boolean; color?: string }) {
  const c = useColores();
  return (
    <View style={[styles.filaEntre, { paddingVertical: 6 }]}>
      <Text style={{ color: fuerte ? c.texto : c.textoSuave, fontWeight: fuerte ? '700' : '400' }}>{etiqueta}</Text>
      <Text style={{ color: color ?? c.texto, fontWeight: fuerte ? '800' : '600' }}>{valor}</Text>
    </View>
  );
}

export function Aviso({
  tipo,
  titulo,
  detalle,
}: {
  tipo: 'peligro' | 'alerta' | 'info' | 'exito';
  titulo: string;
  detalle?: string;
}) {
  const c = useColores();
  const fondo = { peligro: c.peligro, alerta: c.peligroSuave, info: c.primarioSuave, exito: c.exitoSuave }[tipo];
  const texto = { peligro: c.sobrePrimario, alerta: c.peligro, info: c.primario, exito: c.exito }[tipo];
  const icono: IoniconsIconName =
    tipo === 'info'
      ? 'information-circle'
      : tipo === 'peligro'
      ? 'alert-circle'
      : tipo === 'exito'
      ? 'checkmark-circle'
      : 'warning';
  return (
    <View style={[styles.aviso, { backgroundColor: fondo }]}>
      <Ionicons name={icono} size={22} color={texto} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: texto, fontWeight: '700' }}>{titulo}</Text>
        {detalle && <Text style={{ color: texto, fontSize: 12, opacity: 0.9 }}>{detalle}</Text>}
      </View>
    </View>
  );
}

export function ModalConfirmacion({
  visible,
  titulo,
  mensaje,
  textoConfirmar = 'Eliminar',
  textoCancelar = 'Cancelar',
  variante = 'peligro',
  icono = 'trash-outline',
  cargando = false,
  alConfirmar,
  alCancelar,
}: {
  visible: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  variante?: VarianteBoton;
  icono?: IoniconsIconName;
  cargando?: boolean;
  alConfirmar: () => void;
  alCancelar: () => void;
}) {
  const c = useColores();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={alCancelar}
    >
      <View style={styles.modalFondo}>
        <View style={[styles.modalTarjeta, { backgroundColor: c.superficie, borderColor: c.borde }]}>
          <View style={[styles.modalIcono, { backgroundColor: c.peligroSuave }]}>
            <Ionicons name={icono} size={28} color={c.peligro} />
          </View>
          <Text style={[styles.modalTitulo, { color: c.texto }]}>{titulo}</Text>
          <Text style={[styles.modalMensaje, { color: c.textoSuave }]}>{mensaje}</Text>
          <View style={styles.modalAcciones}>
            <View style={{ flex: 1 }}>
              <Boton
                titulo={textoCancelar}
                variante="secundario"
                onPress={alCancelar}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Boton
                titulo={textoConfirmar}
                variante={variante}
                onPress={alConfirmar}
                cargando={cargando}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Contador numérico animado para montos de dinero (cuenta suavemente de 0 al valor)
export function ContadorAnimado({
  valor,
  duracion = 850,
  estilo,
  formatear = formatoMonto,
}: {
  valor: number;
  duracion?: number;
  estilo?: StyleProp<TextStyle>;
  formatear?: (monto: number) => string;
}) {
  const [actual, setActual] = useState(0);
  const anteriorRef = useRef(0);

  useEffect(() => {
    let frameId: number;
    const inicio = Date.now();
    const valorInicio = anteriorRef.current;
    const dif = valor - valorInicio;

    if (dif === 0) {
      setActual(valor);
      return;
    }

    const tick = () => {
      const transcurrido = Date.now() - inicio;
      const progreso = Math.min(transcurrido / duracion, 1);
      // Easing cúbico hacia afuera: inicio rápido y desaceleración suave
      const ease = 1 - Math.pow(1 - progreso, 3);
      const nuevo = valorInicio + dif * ease;
      setActual(nuevo);

      if (progreso < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        anteriorRef.current = valor;
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [valor, duracion]);

  return <Text style={estilo}>{formatear(actual)}</Text>;
}

export const styles = StyleSheet.create({
  tarjeta: { borderRadius: radio.lg, borderWidth: StyleSheet.hairlineWidth, padding: espacio.lg },
  tituloSeccion: { fontSize: 16, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.md },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.md },
  filaEnvuelta: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.sm },
  boton: {
    height: 48,
    borderRadius: radio.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacio.sm,
    paddingHorizontal: espacio.lg,
  },
  botonTexto: { fontSize: 16, fontWeight: '600' },
  etiqueta: { fontSize: 14, fontWeight: '600' },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radio.md,
    paddingHorizontal: espacio.md,
    height: 48,
  },
  etiquetaLinea: { fontSize: 13, fontWeight: '500' },
  campoLinea: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5, height: 48 },
  prefijo: { fontSize: 16, marginRight: espacio.xs },
  entrada: { flex: 1, fontSize: 16, height: '100%' },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.md,
    borderWidth: 1,
    borderRadius: radio.md,
    padding: espacio.md,
  },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: espacio.md, paddingVertical: espacio.sm },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  insignia: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  barra: { height: 8, borderRadius: 99, overflow: 'hidden' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espacio.md, borderRadius: radio.md, padding: espacio.md },
  modalFondo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: espacio.lg,
  },
  modalTarjeta: {
    width: '100%',
    maxWidth: 340,
    borderRadius: radio.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: espacio.xl,
    alignItems: 'center',
    gap: espacio.xs,
  },
  modalIcono: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: espacio.xs,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalMensaje: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: espacio.sm,
  },
  modalAcciones: {
    flexDirection: 'row',
    gap: espacio.md,
    width: '100%',
  },
  calendarioRejilla: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', marginVertical: espacio.sm },
  calendarioCelda: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  calendarioDia: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
