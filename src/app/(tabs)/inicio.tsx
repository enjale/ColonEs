import { Ionicons, IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Href, Link, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviso, ContadorAnimado, FilaMovimiento, Separador, Tarjeta, TituloSeccion } from '@/components/ui';
import { categorias } from '@/data/maqueta';
import { useSesion } from '@/context/sesion';
import { MovimientoAhorro, suscribirseAMovimientosAhorro } from '@/services/ahorroService';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import { IngresoExtra, suscribirseAIngresos } from '@/services/ingresoService';
import { LimitesPresupuesto, suscribirseAPresupuestos } from '@/services/presupuestoService';
import { existeReporte, guardarReporte } from '@/services/reporteService';
import { degradado, espacio, radio, sobreDegradado, useColores } from '@/theme/colores';
import { calcularDesglose } from '@/utils/descuentos';
import { textoAFecha } from '@/utils/fechas';
import { formatearFechaCorta, formatoMonto, saludoSegunHora } from '@/utils/formato';
import { calcularPeriodoEnCurso } from '@/utils/periodo';
import { calcularReporteMensual, claveReporte, tieneMovimientos } from '@/utils/reporte';
import { calcularAlertas, calcularResumen, ultimosMovimientos } from '@/utils/resumen';

const accesos: { etiqueta: string; icono: IoniconsIconName; ruta: Href }[] = [
  { etiqueta: 'Gasto', icono: 'remove-circle-outline', ruta: '/nuevo-gasto' },
  { etiqueta: 'Ingreso', icono: 'add-circle-outline', ruta: '/nuevo-ingreso' },
  { etiqueta: 'Reporte', icono: 'document-text-outline', ruta: '/reporte' },
  { etiqueta: 'Calendario', icono: 'calendar-outline', ruta: '/calendario' },
];

// Colecciones que el panel espera antes de dejar de mostrar "cargando"
const FUENTES = 4;

const fechaCorta = (fecha: string) => {
  const d = textoAFecha(fecha);
  return d ? formatearFechaCorta(d) : fecha;
};

export default function Inicio() {
  const c = useColores();
  const insets = useSafeAreaInsets();
  const { usuario, perfil } = useSesion();
  const saludo = saludoSegunHora(new Date().getHours());

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ingresos, setIngresos] = useState<IngresoExtra[]>([]);
  const [ahorros, setAhorros] = useState<MovimientoAhorro[]>([]);
  const [limites, setLimites] = useState<LimitesPresupuesto>({});
  const [cargadas, setCargadas] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;

    // Cada colección cuenta como cargada en su primer aviso (con datos o con error)
    const listos = new Set<string>();
    const marcar = (fuente: string, conExito = true) => {
      if (conExito) setError(null);
      if (listos.has(fuente)) return;
      listos.add(fuente);
      setCargadas(listos.size);
    };
    // Firestore conserva los últimos datos sincronizados si se pierde la conexión (RNF05)
    const fallo = (fuente: string) => () => {
      marcar(fuente, false);
      setError('No se pudieron actualizar tus datos. Revisa tu conexión a internet.');
    };

    const desuscribir = [
      suscribirseAGastos(
        usuario.uid,
        (lista) => {
          setGastos(lista);
          marcar('gastos');
        },
        fallo('gastos'),
      ),
      suscribirseAIngresos(
        usuario.uid,
        (lista) => {
          setIngresos(lista);
          marcar('ingresos');
        },
        fallo('ingresos'),
      ),
      suscribirseAMovimientosAhorro(
        usuario.uid,
        (lista) => {
          setAhorros(lista);
          marcar('ahorros');
        },
        fallo('ahorros'),
      ),
      suscribirseAPresupuestos(
        usuario.uid,
        (lista) => {
          setLimites(lista);
          marcar('presupuestos');
        },
        fallo('presupuestos'),
      ),
    ];
    return () => desuscribir.forEach((d) => d());
  }, [usuario]);

  const cargando = !!usuario && cargadas < FUENTES;

  // Cierre automático (HU10): al abrir la app, si el mes anterior tuvo movimientos y
  // no tiene reporte, se genera con los datos de ese mes. Sin tareas en segundo plano.
  const cierreRevisado = useRef(false);
  useEffect(() => {
    if (!usuario || !perfil || cargando || error || cierreRevisado.current) return;
    cierreRevisado.current = true;

    const anterior = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
    const reporte = calcularReporteMensual({
      salarioNetoMensual: calcularDesglose(perfil.salarioBruto, 'mensual', perfil.descuentos).neto,
      ingresosExtra: ingresos,
      gastos,
      ahorros,
      mes: anterior.getMonth(),
      anio: anterior.getFullYear(),
    });
    if (!tieneMovimientos(reporte)) return;

    existeReporte(usuario.uid, claveReporte(reporte.mes, reporte.anio)).then(({ existe, error: fallo }) => {
      if (!existe && !fallo) guardarReporte(usuario.uid, reporte, true);
    });
  }, [usuario, perfil, cargando, error, gastos, ingresos, ahorros]);

  const hoy = new Date();
  const periodo = calcularPeriodoEnCurso(perfil?.modalidad, hoy);
  const salarioNeto = perfil ? calcularDesglose(perfil.salarioBruto, perfil.modalidad, perfil.descuentos).neto : 0;
  const resumen = calcularResumen({
    salarioNeto,
    ingresosExtra: ingresos,
    gastos,
    ahorros,
    inicio: periodo.inicio,
    fin: periodo.fin,
  });
  const alertas = calcularAlertas(gastos, limites, hoy.getMonth(), hoy.getFullYear());
  const movimientos = ultimosMovimientos(gastos, ingresos, 4);
  const sinSaldo = !cargando && resumen.saldo <= 0;

  const indicadores: { etiqueta: string; valor: number; icono: IoniconsIconName; ruta: Href }[] = [
    { etiqueta: 'Ingresos', valor: resumen.ingresos, icono: 'arrow-down-circle-outline', ruta: '/ingresos' },
    { etiqueta: 'Gastado', valor: resumen.gastado, icono: 'arrow-up-circle-outline', ruta: '/gastos' },
    { etiqueta: 'Pendientes', valor: resumen.pendientes, icono: 'time-outline', ruta: '/gastos' },
    { etiqueta: 'Ahorro', valor: resumen.ahorro, icono: 'wallet-outline', ruta: '/ahorro' },
  ];

  return (
    <ScrollView style={{ backgroundColor: c.fondo }} contentContainerStyle={{ paddingBottom: espacio.xl }}>
      <LinearGradient
        colors={degradado}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.encabezado, { paddingTop: insets.top + espacio.md }]}
      >
        <View style={styles.filaEntre}>
          <Text style={styles.marca}>₡ Colón-ES</Text>
          <Pressable
            onPress={() => router.push('/presupuestos')}
            accessibilityLabel={
              alertas.length === 1 ? '1 alerta de presupuesto' : `${alertas.length} alertas de presupuesto`
            }
            style={styles.campana}
          >
            <Ionicons name="notifications-outline" size={22} color={sobreDegradado.texto} />
            {alertas.length > 0 && (
              <View style={[styles.contador, { backgroundColor: c.peligro }]}>
                <Text style={styles.contadorTexto}>{alertas.length}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <Text style={styles.saludo}>{usuario ? `${saludo}, ${usuario.nombre}` : saludo}</Text>
        <View style={styles.filaEntre}>
          <Text style={styles.periodo}>{periodo.nombre}</Text>
          <View style={styles.pastilla}>
            <Text style={styles.pastillaTexto}>{periodo.modalidad}</Text>
          </View>
        </View>
        <View style={styles.filaEntre}>
          <Text style={styles.textoClaro}>{periodo.rango}</Text>
          <Text style={styles.textoClaro}>
            Día {periodo.dia} de {periodo.diasTotales}
          </Text>
        </View>
        <View style={styles.avance}>
          <View style={[styles.avanceRelleno, { width: `${(periodo.dia / periodo.diasTotales) * 100}%` }]} />
        </View>
        <Text style={styles.textoClaro}>{periodo.proximoPago}</Text>

        <View style={[styles.saldo, sinSaldo && { backgroundColor: c.peligro }]}>
          <Text style={styles.textoClaro}>Saldo disponible</Text>
          {cargando ? (
            <ActivityIndicator color={sobreDegradado.texto} style={styles.saldoCargando} />
          ) : (
            <ContadorAnimado valor={resumen.saldo} estilo={styles.saldoMonto} />
          )}
          <Text style={styles.textoClaro}>
            {sinSaldo
              ? 'Sin saldo disponible en este período'
              : `Ingresos − gastos pagados − ahorro ${periodo.sufijo}`}
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.cuerpo}>
        {error && <Aviso tipo="peligro" titulo={error} detalle="Se muestran los últimos datos sincronizados." />}

        <View style={styles.rejilla}>
          {indicadores.map((i) => (
            <Pressable
              key={i.etiqueta}
              onPress={() => router.push(i.ruta)}
              style={[styles.indicador, { backgroundColor: c.superficie, borderColor: c.borde }]}
            >
              <Ionicons name={i.icono} size={20} color={c.primario} />
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>{i.etiqueta}</Text>
              <Text style={{ color: c.texto, fontSize: 18, fontWeight: '800' }}>
                {cargando ? '—' : formatoMonto(i.valor)}
              </Text>
            </Pressable>
          ))}
        </View>

        {alertas.length > 0 && (
          <>
            <TituloSeccion>Alertas</TituloSeccion>
            {alertas.map((a) => {
              const nombre = categorias[a.categoria].nombre;
              return a.superado ? (
                <Aviso
                  key={a.categoria}
                  tipo="peligro"
                  titulo={`${nombre} superó su límite`}
                  detalle={`Gastaste ${a.porcentaje}% del presupuesto · ${formatoMonto(a.gastado - a.limite)} por encima`}
                />
              ) : (
                <Aviso
                  key={a.categoria}
                  tipo="alerta"
                  titulo={`${nombre} al ${a.porcentaje}%`}
                  detalle={`Te quedan ${formatoMonto(a.limite - a.gastado)} de ${formatoMonto(a.limite)}`}
                />
              );
            })}
          </>
        )}

        <View style={styles.accesos}>
          {accesos.map((a) => (
            <Pressable key={a.etiqueta} onPress={() => router.push(a.ruta)} style={styles.acceso}>
              <View style={[styles.accesoIcono, { backgroundColor: c.primarioSuave }]}>
                <Ionicons name={a.icono} size={24} color={c.primario} />
              </View>
              <Text style={{ color: c.texto, fontSize: 12, fontWeight: '600' }}>{a.etiqueta}</Text>
            </Pressable>
          ))}
        </View>

        <TituloSeccion
          accion={
            <Link href="/gastos" style={{ color: c.primario, fontWeight: '600' }}>
              Ver todos
            </Link>
          }
        >
          Últimos movimientos
        </TituloSeccion>
        <Tarjeta>
          {cargando ? (
            <ActivityIndicator color={c.primario} style={{ paddingVertical: espacio.md }} />
          ) : movimientos.length === 0 ? (
            <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
              Aún no tienes movimientos registrados.
            </Text>
          ) : (
            movimientos.map((m, index) => (
              <View key={`${m.tipo}-${m.dato.id}`}>
                {index > 0 && <Separador />}
                {m.tipo === 'gasto' ? (
                  <FilaMovimiento
                    categoria={m.dato.categoria}
                    nombre={m.dato.nombre}
                    detalle={`${categorias[m.dato.categoria]?.nombre ?? 'Otros'} · ${fechaCorta(m.dato.fecha)}`}
                    monto={m.dato.monto}
                    estado={m.dato.estado}
                  />
                ) : (
                  <FilaMovimiento
                    nombre={m.dato.nombre}
                    detalle={`Ingreso extra · ${fechaCorta(m.dato.fecha)}`}
                    monto={m.dato.monto}
                    esIngreso
                  />
                )}
              </View>
            ))
          )}
        </Tarjeta>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  encabezado: {
    paddingHorizontal: espacio.lg,
    paddingBottom: espacio.xl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    gap: espacio.sm,
  },
  filaEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  marca: { color: sobreDegradado.texto, fontSize: 18, fontWeight: '800' },
  campana: { padding: espacio.xs },
  contador: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorTexto: { color: sobreDegradado.texto, fontSize: 10, fontWeight: '700' },
  saludo: { color: sobreDegradado.texto, fontSize: 24, fontWeight: '800', marginTop: espacio.sm },
  periodo: { color: sobreDegradado.texto, fontSize: 16, fontWeight: '600' },
  pastilla: { backgroundColor: sobreDegradado.velo, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 2 },
  pastillaTexto: { color: sobreDegradado.texto, fontSize: 12, fontWeight: '600' },
  textoClaro: { color: sobreDegradado.textoSuave, fontSize: 12 },
  avance: { height: 6, borderRadius: 99, backgroundColor: sobreDegradado.veloFuerte, overflow: 'hidden' },
  avanceRelleno: { height: '100%', backgroundColor: sobreDegradado.texto, borderRadius: 99 },
  saldo: {
    marginTop: espacio.md,
    backgroundColor: sobreDegradado.veloSuave,
    borderRadius: radio.lg,
    padding: espacio.lg,
    gap: 2,
  },
  saldoMonto: { color: sobreDegradado.texto, fontSize: 36, fontWeight: '800' },
  saldoCargando: { height: 44, alignSelf: 'flex-start' },
  cuerpo: { padding: espacio.lg, gap: espacio.lg },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.md },
  indicador: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: radio.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: espacio.md,
    gap: 2,
  },
  accesos: { flexDirection: 'row', justifyContent: 'space-between' },
  acceso: { alignItems: 'center', gap: espacio.xs, flex: 1 },
  accesoIcono: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
