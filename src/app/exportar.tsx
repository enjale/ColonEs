import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Opciones, Tarjeta, styles as ui } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { guardarExcel } from '@/services/archivoService';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import { espacio, useColores } from '@/theme/colores';
import { NOMBRES_MESES, textoAFecha } from '@/utils/fechas';
import { formatearFechaCorta, formatoMonto } from '@/utils/formato';
import { hojaGastosDelMes } from '@/utils/reporte';
import { Celda } from '@/utils/xlsx';

const FILAS_VISTA_PREVIA = 4;

// Cómo se ve cada celda del Excel en la vista previa
function textoCelda(valor: Celda): string {
  if (valor === null) return '';
  if (valor instanceof Date) return formatearFechaCorta(valor);
  if (typeof valor === 'number') return formatoMonto(valor);
  if (typeof valor === 'object') return formatoMonto(valor.valor);
  return valor;
}

// Meses con al menos un gasto, del más reciente al más antiguo (HU12)
function mesesConGastos(gastos: Gasto[]): { mes: number; anio: number }[] {
  const claves = new Set<number>();
  for (const g of gastos) {
    const d = textoAFecha(g.fecha);
    if (d) claves.add(d.getFullYear() * 12 + d.getMonth());
  }
  return [...claves].sort((a, b) => b - a).map((clave) => ({ mes: clave % 12, anio: Math.floor(clave / 12) }));
}

export default function Exportar() {
  const c = useColores();
  const { usuario } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [cargando, setCargando] = useState(!!usuario);
  const [seleccionado, setSeleccionado] = useState(0);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;
    return suscribirseAGastos(
      usuario.uid,
      (lista) => {
        setGastos(lista);
        setCargando(false);
      },
      () => {
        setError('No se pudieron cargar tus gastos. Revisa tu conexión a internet.');
        setCargando(false);
      },
    );
  }, [usuario]);

  const meses = mesesConGastos(gastos);
  const periodo = meses[Math.min(seleccionado, meses.length - 1)];
  const hoja = periodo ? hojaGastosDelMes(gastos, periodo.mes, periodo.anio) : null;
  const titulo = periodo ? `${NOMBRES_MESES[periodo.mes]} ${periodo.anio}` : '';
  const nombreArchivo = `Gastos-${titulo.replace(' ', '-')}.xlsx`;
  const pagados = hoja?.filas.filter((f) => f[4] === 'Pagado').length ?? 0;
  const total = hoja?.filas.length ?? 0;

  const generar = async () => {
    setError(null);
    // Sin gastos se avisa y no se crea un archivo vacío (CA04)
    if (!hoja) {
      setError('No hay gastos registrados en el período seleccionado.');
      return;
    }
    setGenerando(true);
    const { error: fallo } = await guardarExcel(hoja, nombreArchivo);
    setGenerando(false);
    if (fallo) setError(fallo);
  };

  return (
    <Pantalla
      pie={
        <Boton
          titulo="Generar archivo .xlsx"
          variante="exito"
          icono="download-outline"
          onPress={generar}
          cargando={generando}
        />
      }
    >
      {cargando ? (
        <ActivityIndicator size="large" color={c.primario} style={{ marginTop: espacio.xl }} />
      ) : meses.length === 0 ? (
        <Tarjeta estilo={{ alignItems: 'center', gap: espacio.sm, paddingVertical: espacio.xl }}>
          <Ionicons name="document-outline" size={32} color={c.textoSuave} />
          <Text style={{ color: c.texto, fontWeight: '700' }}>Aún no hay gastos para exportar</Text>
          <Text style={{ color: c.textoSuave, fontSize: 12, textAlign: 'center' }}>
            Cuando registres gastos, aquí podrás descargarlos en Excel por mes.
          </Text>
        </Tarjeta>
      ) : (
        <>
          <View style={{ gap: espacio.sm }}>
            <Text style={{ color: c.texto, fontWeight: '600' }}>Período a exportar</Text>
            <Opciones
              columnas
              seleccionada={Math.min(seleccionado, meses.length - 1)}
              alElegir={(i) => {
                setSeleccionado(i);
                setError(null);
              }}
              opciones={meses.map((m) => ({ titulo: `${NOMBRES_MESES[m.mes]} ${m.anio}` }))}
            />
          </View>

          <Tarjeta estilo={[ui.fila, { gap: espacio.md }]}>
            <View style={[ui.avatar, { backgroundColor: c.exitoSuave, borderRadius: 10 }]}>
              <Ionicons name="document-outline" size={22} color={c.exito} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.texto, fontWeight: '700' }}>{nombreArchivo}</Text>
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>
                {total} {total === 1 ? 'gasto' : 'gastos'} · {pagados} {pagados === 1 ? 'pagado' : 'pagados'} ·{' '}
                {total - pagados} {total - pagados === 1 ? 'pendiente' : 'pendientes'}
              </Text>
            </View>
          </Tarjeta>

          {hoja && (
            <>
              <Text style={{ color: c.texto, fontWeight: '700' }}>Vista previa</Text>
              <Tarjeta estilo={{ padding: 0, overflow: 'hidden' }}>
                <View style={[styles.fila, { backgroundColor: c.superficieAlt }]}>
                  {hoja.encabezados.map((col) => (
                    <Text key={col} style={[styles.celda, { color: c.textoSuave, fontWeight: '700' }]} numberOfLines={1}>
                      {col}
                    </Text>
                  ))}
                </View>
                {hoja.filas.slice(0, FILAS_VISTA_PREVIA).map((fila, f) => (
                  <View key={f} style={[styles.fila, { borderTopColor: c.borde, borderTopWidth: StyleSheet.hairlineWidth }]}>
                    {fila.map((valor, i) => (
                      <Text key={i} style={[styles.celda, { color: c.texto }]} numberOfLines={1}>
                        {textoCelda(valor)}
                      </Text>
                    ))}
                  </View>
                ))}
                {total > FILAS_VISTA_PREVIA && (
                  <Text style={{ color: c.textoSuave, fontSize: 12, padding: espacio.md }}>
                    … {total - FILAS_VISTA_PREVIA} {total - FILAS_VISTA_PREVIA === 1 ? 'fila más' : 'filas más'}
                  </Text>
                )}
                {/* Totales: la etiqueta ocupa Nombre y Categoría; el monto queda bajo Monto */}
                {hoja.totales?.map((fila, f) => (
                  <View
                    key={`total-${f}`}
                    style={[styles.fila, { borderTopColor: c.borde, borderTopWidth: f === 0 ? 1 : StyleSheet.hairlineWidth }]}
                  >
                    <Text style={[styles.celda, { flex: 2, color: c.texto, fontWeight: '700' }]} numberOfLines={1}>
                      {textoCelda(fila[0])}
                    </Text>
                    <Text style={[styles.celda, { color: c.texto, fontWeight: '700' }]} numberOfLines={1}>
                      {textoCelda(fila[2])}
                    </Text>
                    <View style={{ flex: 2 }} />
                  </View>
                ))}
              </Tarjeta>
            </>
          )}

          <Text style={{ color: c.textoSuave, fontSize: 12 }}>
            Al generarlo, elige dónde guardarlo (Archivos, Descargas, Drive) o envíalo desde el mismo menú.
          </Text>
        </>
      )}

      {error && <Aviso tipo="peligro" titulo={error} />}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', paddingHorizontal: espacio.sm, paddingVertical: espacio.sm },
  celda: { flex: 1, fontSize: 11, paddingHorizontal: 2 },
});
