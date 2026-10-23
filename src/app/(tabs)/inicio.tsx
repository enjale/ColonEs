import { Ionicons, IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Href, Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aviso, FilaMovimiento, Separador, Tarjeta, TituloSeccion } from '@/components/ui';
import { categorias, gastos, ingresosExtra, periodo, resumen } from '@/data/maqueta';
import { useSesion } from '@/context/sesion';
import { degradado, espacio, radio, sobreDegradado, useColores } from '@/theme/colores';
import { formatoMonto, saludoSegunHora } from '@/utils/formato';

const indicadores: { etiqueta: string; valor: number; icono: IoniconsIconName; ruta: Href }[] = [
  { etiqueta: 'Ingresos', valor: resumen.ingresos, icono: 'arrow-down-circle-outline', ruta: '/ingresos' },
  { etiqueta: 'Gastado', valor: resumen.gastado, icono: 'arrow-up-circle-outline', ruta: '/gastos' },
  { etiqueta: 'Pendientes', valor: resumen.pendientes, icono: 'time-outline', ruta: '/gastos' },
  { etiqueta: 'Ahorro', valor: resumen.ahorro, icono: 'wallet-outline', ruta: '/ahorro' },
];

const accesos: { etiqueta: string; icono: IoniconsIconName; ruta: Href }[] = [
  { etiqueta: 'Gasto', icono: 'remove-circle-outline', ruta: '/nuevo-gasto' },
  { etiqueta: 'Ingreso', icono: 'add-circle-outline', ruta: '/nuevo-ingreso' },
  { etiqueta: 'Reporte', icono: 'document-text-outline', ruta: '/reporte' },
  { etiqueta: 'Calendario', icono: 'calendar-outline', ruta: '/calendario' },
];

export default function Inicio() {
  const c = useColores();
  const insets = useSafeAreaInsets();
  const { usuario } = useSesion();
  const saludo = saludoSegunHora(new Date().getHours());
  const [internet, gasolina, cine] = gastos;
  const comision = ingresosExtra[0];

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
            accessibilityLabel="2 alertas de presupuesto"
            style={styles.campana}
          >
            <Ionicons name="notifications-outline" size={22} color={sobreDegradado.texto} />
            <View style={[styles.contador, { backgroundColor: c.peligro }]}>
              <Text style={styles.contadorTexto}>2</Text>
            </View>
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

        <View style={styles.saldo}>
          <Text style={styles.textoClaro}>Saldo disponible</Text>
          <Text style={styles.saldoMonto}>{formatoMonto(resumen.saldo)}</Text>
          <Text style={styles.textoClaro}>Ingresos − gastos pagados − ahorro de la quincena</Text>
        </View>
      </LinearGradient>

      <View style={styles.cuerpo}>
        <View style={styles.rejilla}>
          {indicadores.map((i) => (
            <Pressable
              key={i.etiqueta}
              onPress={() => router.push(i.ruta)}
              style={[styles.indicador, { backgroundColor: c.superficie, borderColor: c.borde }]}
            >
              <Ionicons name={i.icono} size={20} color={c.primario} />
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>{i.etiqueta}</Text>
              <Text style={{ color: c.texto, fontSize: 18, fontWeight: '800' }}>{formatoMonto(i.valor)}</Text>
            </Pressable>
          ))}
        </View>

        <TituloSeccion>Alertas</TituloSeccion>
        <Aviso
          tipo="peligro"
          titulo="Entretenimiento superó su límite"
          detalle="Gastaste 120% del presupuesto · $2.00 por encima"
        />
        <Aviso tipo="alerta" titulo="Alimentación al 80%" detalle="Te quedan $45.50 de $230.00" />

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
          <FilaMovimiento
            categoria={internet.categoria}
            nombre={internet.nombre}
            detalle={`${categorias[internet.categoria].nombre} · 11 oct`}
            monto={internet.monto}
            estado={internet.estado}
          />
          <Separador />
          <FilaMovimiento nombre={comision.nombre} detalle="Ingreso extra · 10 oct" monto={comision.monto} esIngreso />
          <Separador />
          <FilaMovimiento
            categoria={gasolina.categoria}
            nombre={gasolina.nombre}
            detalle={`${categorias[gasolina.categoria].nombre} · 10 oct`}
            monto={gasolina.monto}
            estado={gasolina.estado}
          />
          <Separador />
          <FilaMovimiento
            categoria={cine.categoria}
            nombre={cine.nombre}
            detalle={`${categorias[cine.categoria].nombre} · 9 oct`}
            monto={cine.monto}
            estado={cine.estado}
          />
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
