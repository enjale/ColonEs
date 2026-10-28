import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, Aviso, Boton, FilaDato, Separador, Tarjeta, styles as ui } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { categorias } from '@/data/maqueta';
import { MovimientoAhorro, suscribirseAMovimientosAhorro } from '@/services/ahorroService';
import { guardarExcel, guardarPdf } from '@/services/archivoService';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import { IngresoExtra, suscribirseAIngresos } from '@/services/ingresoService';
import { guardarReporte, ReporteGuardado, suscribirseAReportes } from '@/services/reporteService';
import { espacio, useColores } from '@/theme/colores';
import { calcularDesglose } from '@/utils/descuentos';
import { NOMBRES_MESES } from '@/utils/fechas';
import { formatearFecha, formatoMonto } from '@/utils/formato';
import {
  calcularReporteMensual,
  claveReporte,
  hojaGastosDelMes,
  reporteAHtml,
  reporteAlDia,
} from '@/utils/reporte';

// Colecciones que el reporte espera antes de dejar de mostrar "cargando"
const FUENTES = 4;

// "25 oct 2026 · 15:40"
function fechaGenerado(r: ReporteGuardado): string {
  const d: Date | undefined = r.generado?.toDate?.();
  if (!d) return 'hace un momento';
  const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${formatearFecha(d)} · ${hora}`;
}

export default function Reporte() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ingresos, setIngresos] = useState<IngresoExtra[]>([]);
  const [ahorros, setAhorros] = useState<MovimientoAhorro[]>([]);
  const [reportes, setReportes] = useState<Record<string, ReporteGuardado>>({});
  const [cargadas, setCargadas] = useState(0);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [generando, setGenerando] = useState(false);
  const [archivoEnCurso, setArchivoEnCurso] = useState<'pdf' | 'excel' | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'peligro'; texto: string } | null>(null);

  useEffect(() => {
    if (!usuario) return;

    const listos = new Set<string>();
    const marcar = (fuente: string) => {
      if (listos.has(fuente)) return;
      listos.add(fuente);
      setCargadas(listos.size);
    };
    const fallo = (fuente: string) => () => {
      marcar(fuente);
      setErrorCarga('No se pudieron cargar tus datos. Revisa tu conexión a internet.');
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
      suscribirseAReportes(
        usuario.uid,
        (lista) => {
          setReportes(lista);
          marcar('reportes');
        },
        fallo('reportes'),
      ),
    ];
    return () => desuscribir.forEach((d) => d());
  }, [usuario]);

  const cargando = !!usuario && cargadas < FUENTES;
  const hoy = new Date();
  const mes = hoy.getMonth();
  const anio = hoy.getFullYear();
  const titulo = `${NOMBRES_MESES[mes]} ${anio}`;

  // El reporte es mensual aunque el pago sea quincenal o semanal
  const salarioMensual = perfil
    ? calcularDesglose(perfil.salarioBruto, 'mensual', perfil.descuentos)
    : { bruto: 0, neto: 0 };
  const reporte = calcularReporteMensual({ salarioMensual, ingresosExtra: ingresos, gastos, ahorros, mes, anio });
  const guardado = reportes[claveReporte(mes, anio)];
  const alDia = !!guardado && reporteAlDia(guardado, reporte);

  const generar = async () => {
    if (!usuario) return;
    setGenerando(true);
    setMensaje(null);
    const { error } = await guardarReporte(usuario.uid, reporte);
    setGenerando(false);
    // Si sale bien, la tarjeta de estado pasa sola a "al día"
    if (error) setMensaje({ tipo: 'peligro', texto: error });
  };

  const descargarPdf = async () => {
    if (!usuario) return;
    setMensaje(null);
    setArchivoEnCurso('pdf');
    const { error } = await guardarPdf(reporteAHtml(reporte, usuario.nombre, new Date()), `Reporte ${titulo}.pdf`);
    setArchivoEnCurso(null);
    if (error) setMensaje({ tipo: 'peligro', texto: error });
  };

  // Gastos del mes en .xlsx (HU12); sin gastos se avisa y no se crea un archivo vacío
  const exportarExcel = async () => {
    setMensaje(null);
    const hoja = hojaGastosDelMes(gastos, mes, anio);
    if (!hoja) {
      setMensaje({ tipo: 'peligro', texto: `No hay gastos registrados en ${titulo.toLowerCase()} para exportar.` });
      return;
    }
    setArchivoEnCurso('excel');
    const { error } = await guardarExcel(hoja, `Gastos ${titulo}.xlsx`);
    setArchivoEnCurso(null);
    if (error) setMensaje({ tipo: 'peligro', texto: error });
  };

  if (cargando) {
    return (
      <Pantalla>
        <ActivityIndicator size="large" color={c.primario} style={{ marginTop: espacio.xl }} />
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>{titulo} · mes en curso</Text>

      {errorCarga && <Aviso tipo="peligro" titulo={errorCarga} detalle="Se muestran los últimos datos sincronizados." />}

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <View style={ui.filaEntre}>
          <View>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>Colón-ES · Reporte mensual</Text>
            <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>{titulo}</Text>
          </View>
          <View style={[ui.avatar, { backgroundColor: c.primario }]}>
            <Text style={{ color: c.sobrePrimario, fontWeight: '800', fontSize: 18 }}>₡</Text>
          </View>
        </View>
        <Separador />
        {/* Se lee como una cuenta: bruto − descuentos = neto; neto + extra = ingresos totales */}
        <FilaDato etiqueta="Salario bruto" valor={formatoMonto(reporte.salarioBruto ?? 0)} />
        <FilaDato etiqueta="Descuentos de ley" valor={formatoMonto(-(reporte.descuentosLey ?? 0))} />
        <FilaDato etiqueta="Salario neto" valor={formatoMonto(reporte.salarioNeto)} />
        <FilaDato etiqueta="Ingresos extra" valor={formatoMonto(reporte.ingresosExtra)} />
        <Separador />
        <FilaDato etiqueta="Ingresos totales" valor={formatoMonto(reporte.ingresos)} color={c.exito} fuerte />
        <FilaDato etiqueta="Gastos pagados" valor={formatoMonto(-reporte.gastado)} />
        <FilaDato etiqueta="Ahorro del mes" valor={formatoMonto(-reporte.ahorro)} />
        <Separador />
        <FilaDato
          etiqueta="Saldo final"
          valor={formatoMonto(reporte.saldoFinal)}
          fuerte
          color={reporte.saldoFinal <= 0 ? c.peligro : undefined}
        />

        <Text style={{ color: c.texto, fontWeight: '700', marginTop: espacio.md }}>Gastos por categoría</Text>
        {reporte.porCategoria.length === 0 ? (
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Sin gastos pagados este mes.</Text>
        ) : (
          reporte.porCategoria.map((p) => (
            <View key={p.categoria} style={[ui.fila, { paddingVertical: 4 }]}>
              <Avatar categoria={p.categoria} />
              <Text style={{ color: c.texto, flex: 1 }}>{categorias[p.categoria]?.nombre ?? 'Otros'}</Text>
              <Text style={{ color: c.texto, fontWeight: '600' }}>{formatoMonto(p.monto)}</Text>
            </View>
          ))
        )}

        <Text style={{ color: c.pendiente, fontWeight: '700', marginTop: espacio.md }}>
          Pagos pendientes · {formatoMonto(reporte.pendientes)}
        </Text>
        {reporte.listaPendientes.length === 0 ? (
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Sin pagos pendientes.</Text>
        ) : (
          reporte.listaPendientes.map((p, i) => (
            <FilaDato key={`${p.nombre}-${i}`} etiqueta={`${p.nombre} · ${p.fecha}`} valor={formatoMonto(p.monto)} />
          ))
        )}
      </Tarjeta>

      {/* Estado de la copia guardada en el historial (HU10 CA03, CA04) */}
      {alDia ? (
        <Tarjeta estilo={[ui.fila, { gap: espacio.md, backgroundColor: c.exitoSuave }]}>
          <Ionicons name="checkmark-circle" size={22} color={c.exito} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.texto, fontWeight: '600' }}>Guardado en el historial · al día</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>Guardado el {fechaGenerado(guardado)}</Text>
          </View>
        </Tarjeta>
      ) : guardado ? (
        <Tarjeta estilo={[ui.fila, { gap: espacio.md, backgroundColor: c.pendienteSuave }]}>
          <Ionicons name="alert-circle" size={22} color={c.pendiente} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.texto, fontWeight: '600' }}>Tu reporte guardado está desactualizado</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>
              {guardado.saldoFinal !== reporte.saldoFinal
                ? `Guardado con saldo ${formatoMonto(guardado.saldoFinal)}; el actual es ${formatoMonto(reporte.saldoFinal)}.`
                : `Hubo cambios desde que lo guardaste el ${fechaGenerado(guardado)}.`}
            </Text>
          </View>
        </Tarjeta>
      ) : (
        <Tarjeta estilo={[ui.fila, { gap: espacio.md }]}>
          <Ionicons name="time-outline" size={22} color={c.primario} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.texto, fontWeight: '600' }}>Aún no está en tu historial</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>
              Se guardará solo al cerrar el mes, o puedes guardarlo ahora.
            </Text>
          </View>
        </Tarjeta>
      )}

      {mensaje && <Aviso tipo={mensaje.tipo} titulo={mensaje.texto} />}

      {!alDia && (
        <Boton titulo="Guardar en el historial" icono="archive-outline" onPress={generar} cargando={generando} />
      )}
      <Boton
        titulo="Descargar PDF"
        variante="secundario"
        icono="document-outline"
        onPress={descargarPdf}
        cargando={archivoEnCurso === 'pdf'}
      />
      <Boton
        titulo="Exportar gastos a Excel"
        variante="secundario"
        icono="grid-outline"
        onPress={exportarExcel}
        cargando={archivoEnCurso === 'excel'}
      />

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Al descargar, elige dónde guardar el archivo (Archivos, Descargas, Drive) o envíalo por correo desde el mismo
        menú. El reporte se genera solo al cerrar el mes, o antes si lo pides.
      </Text>
    </Pantalla>
  );
}
