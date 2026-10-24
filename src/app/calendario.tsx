import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { ContadorAnimado, FilaMovimiento, Separador, Tarjeta, TituloSeccion, styles as ui } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import { IngresoExtra, suscribirseAIngresos } from '@/services/ingresoService';
import { Colores, espacio, useColores } from '@/theme/colores';
import { calcularDesglose } from '@/utils/descuentos';
import { desglosarFecha, NOMBRES_DIAS, NOMBRES_MESES } from '@/utils/fechas';
import { formatoMonto } from '@/utils/formato';

const DIAS_SEMANA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

type TipoMarca = 'pagado' | 'pendiente' | 'programado' | 'ingreso';

function colorMarca(c: Colores, marca: TipoMarca) {
  return { pagado: c.exito, pendiente: c.pendiente, programado: c.primario, ingreso: c.celeste }[marca];
}

export default function Calendario() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ingresos, setIngresos] = useState<IngresoExtra[]>([]);
  const hoy = new Date();

  const [mesVisualizado, setMesVisualizado] = useState(() => ({
    mes: hoy.getMonth(),
    anio: hoy.getFullYear(),
  }));

  const [diaSeleccionado, setDiaSeleccionado] = useState(hoy.getDate());

  useEffect(() => {
    if (!usuario) return;

    const desG = suscribirseAGastos(usuario.uid, setGastos);
    const desI = suscribirseAIngresos(usuario.uid, setIngresos);

    return () => {
      desG();
      desI();
    };
  }, [usuario]);

  const mesAnterior = () => {
    setMesVisualizado((prev) => {
      const nuevoMes = prev.mes === 0 ? 11 : prev.mes - 1;
      const nuevoAnio = prev.mes === 0 ? prev.anio - 1 : prev.anio;
      return { mes: nuevoMes, anio: nuevoAnio };
    });
    setDiaSeleccionado(1);
  };

  const mesSiguiente = () => {
    setMesVisualizado((prev) => {
      const nuevoMes = prev.mes === 11 ? 0 : prev.mes + 1;
      const nuevoAnio = prev.mes === 11 ? prev.anio + 1 : prev.anio;
      return { mes: nuevoMes, anio: nuevoAnio };
    });
    setDiaSeleccionado(1);
  };

  // Gastos que corresponden al mes visualizado
  const gastosMes = gastos.filter((g) => {
    const d = desglosarFecha(g.fecha);
    return d && d.mes === mesVisualizado.mes && d.anio === mesVisualizado.anio;
  });

  const totalPagadoMes = gastosMes
    .filter((g) => g.estado === 'pagado')
    .reduce((sum, g) => sum + g.monto, 0);

  const totalPorPagarMes = gastosMes
    .filter((g) => g.estado === 'pendiente')
    .reduce((sum, g) => sum + g.monto, 0);

  // Construcción de la rejilla del calendario
  const primerDiaSemana = new Date(mesVisualizado.anio, mesVisualizado.mes, 1).getDay();
  const diasEnMes = new Date(mesVisualizado.anio, mesVisualizado.mes + 1, 0).getDate();
  const celdas: (number | null)[] = [
    ...Array(primerDiaSemana).fill(null),
    ...Array.from({ length: diasEnMes }, (_, i) => i + 1),
  ];

  // Marcas por día según gastos e ingresos reales
  const marcasPorDia: Record<number, TipoMarca[]> = {};
  gastosMes.forEach((g) => {
    const d = desglosarFecha(g.fecha);
    if (!d) return;
    const dia = d.dia;
    if (!marcasPorDia[dia]) marcasPorDia[dia] = [];
    if (g.estado === 'pagado' && !marcasPorDia[dia].includes('pagado')) {
      marcasPorDia[dia].push('pagado');
    }
    if (g.estado === 'pendiente' && !marcasPorDia[dia].includes('pendiente')) {
      marcasPorDia[dia].push('pendiente');
    }
    if (g.recurrente && !marcasPorDia[dia].includes('programado')) {
      marcasPorDia[dia].push('programado');
    }
  });

  ingresos.forEach((i) => {
    const d = desglosarFecha(i.fecha);
    if (!d || d.mes !== mesVisualizado.mes || d.anio !== mesVisualizado.anio) return;
    const dia = d.dia;
    if (!marcasPorDia[dia]) marcasPorDia[dia] = [];
    if (!marcasPorDia[dia].includes('ingreso')) {
      marcasPorDia[dia].push('ingreso');
    }
  });

  // Salario neto y día de pago calculado desde el perfil financiero
  const desglose = perfil ? calcularDesglose(perfil.salarioBruto, perfil.modalidad, perfil.descuentos) : null;
  const salarioNeto = desglose ? desglose.neto : 0;

  const anioHoy = hoy.getFullYear();
  const mesHoy = hoy.getMonth();
  const diaHoy = hoy.getDate();
  const ultimoDiaMesActual = new Date(anioHoy, mesHoy + 1, 0).getDate();

  let proximoPagoTexto = 'Día de pago';
  let proximoPagoNombre = 'Salario';

  if (perfil?.modalidad === 'quincenal') {
    if (diaHoy <= 15) {
      const f15 = new Date(anioHoy, mesHoy, 15);
      proximoPagoTexto = `${NOMBRES_DIAS[f15.getDay()]} 15 de ${NOMBRES_MESES[mesHoy].toLowerCase()} · día de pago`;
      proximoPagoNombre = 'Salario · Quincena 1';
    } else {
      const fFin = new Date(anioHoy, mesHoy, ultimoDiaMesActual);
      proximoPagoTexto = `${NOMBRES_DIAS[fFin.getDay()]} ${ultimoDiaMesActual} de ${NOMBRES_MESES[mesHoy].toLowerCase()} · día de pago`;
      proximoPagoNombre = 'Salario · Quincena 2';
    }
  } else if (perfil?.modalidad === 'mensual') {
    const fFin = new Date(anioHoy, mesHoy, ultimoDiaMesActual);
    proximoPagoTexto = `${NOMBRES_DIAS[fFin.getDay()]} ${ultimoDiaMesActual} de ${NOMBRES_MESES[mesHoy].toLowerCase()} · día de pago`;
    proximoPagoNombre = 'Salario mensual';
  } else if (perfil?.modalidad === 'semanal') {
    const diasHastaViernes = (5 - hoy.getDay() + 7) % 7 || 7;
    const fViernes = new Date(anioHoy, mesHoy, diaHoy + diasHastaViernes);
    proximoPagoTexto = `Viernes ${fViernes.getDate()} de ${NOMBRES_MESES[fViernes.getMonth()].toLowerCase()} · día de pago`;
    proximoPagoNombre = 'Salario semanal';
  }

  // Pendientes y próximos calculados con datos reales
  const hoySinHora = new Date(anioHoy, mesHoy, diaHoy).getTime();
  const proximosPagos = gastos
    .filter((g) => g.estado === 'pendiente')
    .map((g) => {
      const d = desglosarFecha(g.fecha);
      let detalle = g.fecha;
      let vencido = false;
      let fechaOrden = Infinity;

      if (d) {
        const fechaObj = new Date(d.anio, d.mes, d.dia);
        fechaOrden = fechaObj.getTime();
        const difDias = Math.round((fechaObj.getTime() - hoySinHora) / (1000 * 60 * 60 * 24));

        if (difDias < 0) {
          detalle = `Vencido · ${g.fecha}`;
          vencido = true;
        } else if (difDias === 0) {
          detalle = `Vence hoy · ${g.fecha}`;
        } else if (difDias === 1) {
          detalle = `Mañana · ${g.fecha}`;
        } else {
          detalle = `En ${difDias} días · ${g.fecha}`;
        }
      }

      return {
        id: g.id,
        nombre: g.nombre,
        monto: g.monto,
        detalle,
        vencido,
        fechaOrden,
      };
    })
    .sort((a, b) => a.fechaOrden - b.fechaOrden);

  // Pagos correspondientes al día seleccionado en el calendario
  const pagosDiaSeleccionado = gastosMes.filter((g) => {
    const d = desglosarFecha(g.fecha);
    return d && d.dia === diaSeleccionado;
  });

  const fechaDiaSel = new Date(mesVisualizado.anio, mesVisualizado.mes, diaSeleccionado);
  const esDiaHoy =
    diaSeleccionado === hoy.getDate() &&
    mesVisualizado.mes === hoy.getMonth() &&
    mesVisualizado.anio === hoy.getFullYear();

  const textoEncabezadoDia = esDiaHoy
    ? `Hoy · ${NOMBRES_DIAS[fechaDiaSel.getDay()]} ${diaSeleccionado} de ${NOMBRES_MESES[mesVisualizado.mes].toLowerCase()}`
    : `${NOMBRES_DIAS[fechaDiaSel.getDay()]} ${diaSeleccionado} de ${NOMBRES_MESES[mesVisualizado.mes].toLowerCase()}`;

  return (
    <Pantalla>
      {/* Resumen superior de pagos */}
      <View style={ui.fila}>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Pagado</Text>
          <ContadorAnimado
            valor={totalPagadoMes}
            estilo={{ color: c.exito, fontSize: 20, fontWeight: '800' }}
          />
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Por pagar este mes</Text>
          <ContadorAnimado
            valor={totalPorPagarMes}
            estilo={{ color: c.pendiente, fontSize: 20, fontWeight: '800' }}
          />
        </Tarjeta>
      </View>

      {/* Calendario interactivo del mes */}
      <Tarjeta estilo={{ gap: espacio.md }}>
        <View style={ui.filaEntre}>
          <Pressable onPress={mesAnterior} hitSlop={12} accessibilityLabel="Mes anterior">
            <Ionicons name="chevron-back" size={22} color={c.primario} />
          </Pressable>
          <Text style={{ color: c.texto, fontWeight: '700', fontSize: 16 }}>
            {NOMBRES_MESES[mesVisualizado.mes]} {mesVisualizado.anio}
          </Text>
          <Pressable onPress={mesSiguiente} hitSlop={12} accessibilityLabel="Mes siguiente">
            <Ionicons name="chevron-forward" size={22} color={c.primario} />
          </Pressable>
        </View>

        <View style={styles.rejilla}>
          {DIAS_SEMANA.map((d, i) => (
            <Text key={i} style={[styles.celda, { color: c.textoSuave, fontWeight: '700', fontSize: 12 }]}>
              {d}
            </Text>
          ))}
          {celdas.map((dia, i) => {
            if (!dia) return <View key={i} style={styles.celda} />;

            const esElDiaHoy =
              dia === hoy.getDate() &&
              mesVisualizado.mes === hoy.getMonth() &&
              mesVisualizado.anio === hoy.getFullYear();

            const esSeleccionado = dia === diaSeleccionado;

            return (
              <View key={i} style={styles.celda}>
                <Pressable
                  onPress={() => setDiaSeleccionado(dia)}
                  style={[
                    styles.dia,
                    esSeleccionado && !esElDiaHoy && {
                      backgroundColor: c.primarioSuave,
                      borderColor: c.primario,
                      borderWidth: 1,
                    },
                    esElDiaHoy && { backgroundColor: c.primario },
                  ]}
                >
                  <Text
                    style={{
                      color: esElDiaHoy ? c.sobrePrimario : esSeleccionado ? c.primario : c.texto,
                      fontWeight: esElDiaHoy || esSeleccionado ? '800' : '500',
                    }}
                  >
                    {dia}
                  </Text>
                  <View style={styles.puntos}>
                    {(marcasPorDia[dia] ?? []).map((m) => (
                      <View
                        key={m}
                        style={[styles.punto, { backgroundColor: esElDiaHoy ? c.sobrePrimario : colorMarca(c, m) }]}
                      />
                    ))}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Leyenda de marcas */}
        <View style={[ui.filaEnvuelta, { justifyContent: 'center' }]}>
          {(['pagado', 'pendiente', 'programado', 'ingreso'] as TipoMarca[]).map((m) => (
            <View key={m} style={[ui.fila, { gap: 4 }]}>
              <View style={[styles.punto, { backgroundColor: colorMarca(c, m) }]} />
              <Text style={{ color: c.textoSuave, fontSize: 12, textTransform: 'capitalize' }}>{m}</Text>
            </View>
          ))}
        </View>
      </Tarjeta>

      {/* Pagos del día seleccionado */}
      <Tarjeta>
        <Text style={{ color: c.texto, fontWeight: '700', textTransform: 'capitalize' }}>
          {textoEncabezadoDia}
        </Text>
        {pagosDiaSeleccionado.length === 0 ? (
          <Text style={{ color: c.textoSuave, marginTop: espacio.xs }}>
            {esDiaHoy ? 'No tienes pagos para hoy.' : 'No tienes pagos registrados en este día.'}
          </Text>
        ) : (
          <View style={{ marginTop: espacio.sm, gap: espacio.sm }}>
            {pagosDiaSeleccionado.map((p, index) => (
              <View key={p.id}>
                {index > 0 && <Separador />}
                <View style={ui.filaEntre}>
                  <View>
                    <Text style={{ color: c.texto, fontWeight: '600' }}>{p.nombre}</Text>
                    <Text style={{ color: p.estado === 'pagado' ? c.exito : c.pendiente, fontSize: 12 }}>
                      {p.estado === 'pagado' ? 'Pagado' : 'Pendiente'}
                    </Text>
                  </View>
                  <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(p.monto)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Tarjeta>

      {/* Día de pago */}
      {salarioNeto > 0 ? (
        <Tarjeta>
          <Text style={{ color: c.texto, fontWeight: '700', marginBottom: espacio.sm, textTransform: 'capitalize' }}>
            {proximoPagoTexto}
          </Text>
          <FilaMovimiento
            nombre={proximoPagoNombre}
            detalle="Neto después de descuentos de ley"
            monto={salarioNeto}
            esIngreso
          />
        </Tarjeta>
      ) : (
        <Tarjeta estilo={{ gap: espacio.xs }}>
          <Text style={{ color: c.texto, fontWeight: '700' }}>Día de pago</Text>
          <Text style={{ color: c.textoSuave, fontSize: 13 }}>
            Configura tu salario en Perfil financiero para visualizar tus fechas y montos de pago estimados.
          </Text>
        </Tarjeta>
      )}

      {/* Pendientes y próximos */}
      <TituloSeccion
        accion={
          <Text style={{ color: c.textoSuave }}>
            {proximosPagos.length} {proximosPagos.length === 1 ? 'pendiente' : 'pendientes'}
          </Text>
        }
      >
        Pendientes y próximos
      </TituloSeccion>

      {proximosPagos.length === 0 ? (
        <Tarjeta>
          <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
            No tienes pagos pendientes o próximos.
          </Text>
        </Tarjeta>
      ) : (
        <Tarjeta>
          {proximosPagos.map((p, i) => (
            <View key={p.id}>
              {i > 0 && <Separador />}
              <View style={ui.filaEntre}>
                <View>
                  <Text style={{ color: c.texto, fontWeight: '600' }}>{p.nombre}</Text>
                  <Text style={{ color: p.vencido ? c.peligro : c.textoSuave, fontSize: 12 }}>
                    {p.detalle}
                  </Text>
                </View>
                <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(p.monto)}</Text>
              </View>
            </View>
          ))}
        </Tarjeta>
      )}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  rejilla: { flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  dia: { width: 38, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
  puntos: { flexDirection: 'row', gap: 2, height: 5 },
  punto: { width: 5, height: 5, borderRadius: 3 },
});
