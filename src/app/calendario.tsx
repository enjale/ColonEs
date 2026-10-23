import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { FilaMovimiento, Separador, Tarjeta, TituloSeccion, styles as ui } from '@/components/ui';
import { MarcaDia, marcasOctubre, proximosPagos } from '@/data/maqueta';
import { Colores, espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

const DIAS_SEMANA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const HOY = 12;
// Octubre 2026: 1 cae jueves → 4 celdas vacías antes
const celdas: (number | null)[] = [...Array(4).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];

function colorMarca(c: Colores, marca: MarcaDia) {
  return { pagado: c.exito, pendiente: c.pendiente, programado: c.primario, ingreso: c.celeste }[marca];
}

export default function Calendario() {
  const c = useColores();

  return (
    <Pantalla>
      <View style={ui.fila}>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Pagado</Text>
          <Text style={{ color: c.exito, fontSize: 20, fontWeight: '800' }}>$318.65</Text>
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Por pagar este mes</Text>
          <Text style={{ color: c.pendiente, fontSize: 20, fontWeight: '800' }}>$150.00</Text>
        </Tarjeta>
      </View>

      <Tarjeta estilo={{ gap: espacio.md }}>
        <View style={ui.filaEntre}>
          <Ionicons name="chevron-back" size={22} color={c.primario} />
          <Text style={{ color: c.texto, fontWeight: '700', fontSize: 16 }}>Octubre 2026</Text>
          <Ionicons name="chevron-forward" size={22} color={c.primario} />
        </View>

        <View style={styles.rejilla}>
          {DIAS_SEMANA.map((d, i) => (
            <Text key={i} style={[styles.celda, { color: c.textoSuave, fontWeight: '700', fontSize: 12 }]}>
              {d}
            </Text>
          ))}
          {celdas.map((dia, i) => {
            const esHoy = dia === HOY;
            return (
              <View key={i} style={styles.celda}>
                {dia && (
                  <View style={[styles.dia, esHoy && { backgroundColor: c.primario }]}>
                    <Text style={{ color: esHoy ? c.sobrePrimario : c.texto, fontWeight: esHoy ? '800' : '500' }}>{dia}</Text>
                    <View style={styles.puntos}>
                      {(marcasOctubre[dia] ?? []).map((m) => (
                        <View key={m} style={[styles.punto, { backgroundColor: esHoy ? c.sobrePrimario : colorMarca(c, m) }]} />
                      ))}
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <View style={[ui.filaEnvuelta, { justifyContent: 'center' }]}>
          {(['pagado', 'pendiente', 'programado', 'ingreso'] as MarcaDia[]).map((m) => (
            <View key={m} style={[ui.fila, { gap: 4 }]}>
              <View style={[styles.punto, { backgroundColor: colorMarca(c, m) }]} />
              <Text style={{ color: c.textoSuave, fontSize: 12, textTransform: 'capitalize' }}>{m}</Text>
            </View>
          ))}
        </View>
      </Tarjeta>

      <Tarjeta>
        <Text style={{ color: c.texto, fontWeight: '700' }}>Hoy · lunes 12 de octubre</Text>
        <Text style={{ color: c.textoSuave, marginTop: espacio.xs }}>No tienes pagos para hoy.</Text>
      </Tarjeta>

      <Tarjeta>
        <Text style={{ color: c.texto, fontWeight: '700', marginBottom: espacio.sm }}>Jueves 15 de octubre · día de pago</Text>
        <FilaMovimiento nombre="Salario · Quincena 1" detalle="Neto después de descuentos" monto={492.72} esIngreso />
      </Tarjeta>

      <TituloSeccion>Pendientes y próximos</TituloSeccion>
      <Tarjeta>
        {proximosPagos.map((p, i) => (
          <View key={p.nombre}>
            {i > 0 && <Separador />}
            <View style={ui.filaEntre}>
              <View>
                <Text style={{ color: c.texto, fontWeight: '600' }}>{p.nombre}</Text>
                <Text style={{ color: p.vencido ? c.peligro : c.textoSuave, fontSize: 12 }}>{p.detalle}</Text>
              </View>
              <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(p.monto)}</Text>
            </View>
          </View>
        ))}
      </Tarjeta>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  rejilla: { flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: `${100 / 7}%`, alignItems: 'center', textAlign: 'center', paddingVertical: 2 },
  dia: { width: 38, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
  puntos: { flexDirection: 'row', gap: 2, height: 5 },
  punto: { width: 5, height: 5, borderRadius: 3 },
});
