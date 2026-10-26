import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Avatar,
  ContadorAnimado,
  FilaDato,
  Opciones,
  Separador,
  Tarjeta,
  TituloSeccion,
  styles as ui,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { Categoria, categorias } from '@/data/maqueta';
import { MovimientoAhorro, suscribirseAMovimientosAhorro } from '@/services/ahorroService';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import { IngresoExtra, suscribirseAIngresos } from '@/services/ingresoService';
import { ReporteGuardado, suscribirseAReportes } from '@/services/reporteService';
import { espacio, sobreDegradado, useColores } from '@/theme/colores';
import { calcularDesglose } from '@/utils/descuentos';
import { extraerMesYAnio, NOMBRES_MESES } from '@/utils/fechas';
import { formatearFecha, formatoMonto } from '@/utils/formato';
import { claveReporte } from '@/utils/reporte';

export default function Historial() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [ingresos, setIngresos] = useState<IngresoExtra[]>([]);
  const [ahorros, setAhorros] = useState<MovimientoAhorro[]>([]);
  const [reportes, setReportes] = useState<Record<string, ReporteGuardado>>({});
  const [cargando, setCargando] = useState(usuario ? true : false);
  const [mesSeleccionado, setMesSeleccionado] = useState(0);

  useEffect(() => {
    if (!usuario) return;

    let cargados = 0;
    const verificarCarga = () => {
      cargados++;
      if (cargados >= 1) {
        setCargando(false);
      }
    };

    const desGastos = suscribirseAGastos(usuario.uid, (lista) => {
      setGastos(lista);
      verificarCarga();
    });

    const desIngresos = suscribirseAIngresos(usuario.uid, (lista) => {
      setIngresos(lista);
      verificarCarga();
    });

    const desAhorros = suscribirseAMovimientosAhorro(usuario.uid, (lista) => {
      setAhorros(lista);
      verificarCarga();
    });

    const desReportes = suscribirseAReportes(usuario.uid, setReportes);

    return () => {
      desGastos();
      desIngresos();
      desAhorros();
      desReportes();
    };
  }, [usuario]);

  // Extraer todos los meses únicos en los que el usuario tiene movimientos
  const mesesDisponibles = useMemo(() => {
    const mapa = new Map<string, { clave: string; titulo: string; mes: number; anio: number }>();

    const registrar = (fecha?: string, creado?: any) => {
      const ma = extraerMesYAnio(fecha, creado);
      if (!ma) return;
      const clave = `${ma.anio}-${String(ma.mes).padStart(2, '0')}`;
      if (!mapa.has(clave)) {
        mapa.set(clave, {
          clave,
          titulo: `${NOMBRES_MESES[ma.mes]} ${ma.anio}`,
          mes: ma.mes,
          anio: ma.anio,
        });
      }
    };

    for (const g of gastos) registrar(g.fecha, g.creado);
    for (const i of ingresos) registrar(i.fecha, i.creado);
    for (const a of ahorros) registrar(a.fecha, a.creado);

    // Ordenar de forma descendente (el mes más reciente primero)
    return Array.from(mapa.values()).sort((a, b) => b.clave.localeCompare(a.clave));
  }, [gastos, ingresos, ahorros]);

  const indiceValido = mesSeleccionado < mesesDisponibles.length ? mesSeleccionado : 0;
  const mesActual = mesesDisponibles[indiceValido];

  // Cálculo de totales para el mes seleccionado
  const datosMes = useMemo(() => {
    if (!mesActual) {
      return {
        saldoFinal: 0,
        totalIngresos: 0,
        totalGastosPagados: 0,
        totalPendientes: 0,
        totalAhorro: 0,
        porCategoria: [] as { categoria: Categoria; monto: number }[],
      };
    }

    const gastosMes = gastos.filter((g) => {
      const ma = extraerMesYAnio(g.fecha, g.creado);
      return ma && ma.mes === mesActual.mes && ma.anio === mesActual.anio;
    });

    const ingresosMes = ingresos.filter((i) => {
      const ma = extraerMesYAnio(i.fecha, i.creado);
      return ma && ma.mes === mesActual.mes && ma.anio === mesActual.anio;
    });

    const ahorrosMes = ahorros.filter((a) => {
      const ma = extraerMesYAnio(a.fecha, a.creado);
      return ma && ma.mes === mesActual.mes && ma.anio === mesActual.anio;
    });

    // Salario neto mensual configurado en el perfil
    const salarioNeto = perfil?.salarioBruto
      ? calcularDesglose(perfil.salarioBruto, 'mensual', perfil.descuentos).neto
      : 0;

    const ingresosExtraMes = ingresosMes.reduce((acc, i) => acc + i.monto, 0);
    const totalIngresos = salarioNeto + ingresosExtraMes;

    // Gastos pagados y pendientes
    const totalGastosPagados = gastosMes
      .filter((g) => g.estado === 'pagado')
      .reduce((acc, g) => acc + g.monto, 0);

    const totalPendientes = gastosMes
      .filter((g) => g.estado === 'pendiente')
      .reduce((acc, g) => acc + g.monto, 0);

    // Total de aportes de ahorro en este mes
    const totalAhorro = ahorrosMes.reduce((acc, a) => acc + a.monto, 0);

    // Saldo final = Ingresos - Gastos pagados - Ahorro (pendientes no restan aún)
    const saldoFinal = totalIngresos - totalGastosPagados - totalAhorro;

    // Agrupación de gastos por categoría (se toman los pagados del mes)
    const agrupado: Partial<Record<Categoria, number>> = {};
    for (const g of gastosMes) {
      if (g.estado === 'pagado') {
        agrupado[g.categoria] = (agrupado[g.categoria] ?? 0) + g.monto;
      }
    }

    const porCategoria = (Object.entries(agrupado) as [Categoria, number][])
      .filter(([_, monto]) => monto > 0)
      .map(([cat, monto]) => ({ categoria: cat, monto }))
      .sort((a, b) => b.monto - a.monto);

    return {
      saldoFinal,
      totalIngresos,
      totalGastosPagados,
      totalPendientes,
      totalAhorro,
      porCategoria,
    };
  }, [mesActual, gastos, ingresos, ahorros, perfil]);

  const hoy = new Date();
  const esMesEnCurso =
    mesActual && hoy.getFullYear() === mesActual.anio && hoy.getMonth() === mesActual.mes;
  const reporteMes = mesActual ? reportes[claveReporte(mesActual.mes, mesActual.anio)] : undefined;
  const generadoEl: Date | undefined = reporteMes?.generado?.toDate?.();

  return (
    <Pantalla>
      <View style={ui.filaEntre}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Selecciona mes y año</Text>
        <View style={[ui.fila, { gap: 4 }]}>
          <Ionicons name="lock-closed-outline" size={14} color={c.textoSuave} />
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Solo lectura</Text>
        </View>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color={c.primario} style={{ marginTop: espacio.xl }} />
      ) : mesesDisponibles.length === 0 ? (
        /* Estado vacío cuando no hay historial registrado */
        <Tarjeta estilo={{ alignItems: 'center', paddingVertical: espacio.xl * 1.5, gap: espacio.sm }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: c.superficieAlt,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: espacio.xs,
            }}
          >
            <Ionicons name="time-outline" size={28} color={c.textoSuave} />
          </View>
          <Text style={{ color: c.texto, fontSize: 16, fontWeight: '700' }}>
            Sin historial todavía
          </Text>
          <Text style={{ color: c.textoSuave, fontSize: 13, textAlign: 'center', maxWidth: 280, lineHeight: 18 }}>
            A medida que registres gastos, ingresos o ahorros, aparecerán aquí organizados por mes con el desglose de tu saldo y gastos por categoría.
          </Text>
        </Tarjeta>
      ) : (
        <>
          {/* Selector de meses con actividad */}
          <Opciones
            columnas
            seleccionada={indiceValido}
            alElegir={(i) => setMesSeleccionado(i)}
            opciones={mesesDisponibles.map((m) => ({ titulo: m.titulo }))}
          />

          {/* Tarjeta de Saldo Final con contador animado */}
          <Tarjeta estilo={{ backgroundColor: c.primario, borderColor: c.primario }}>
            <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>
              Saldo final · {mesActual.titulo.toLowerCase()}
            </Text>
            <ContadorAnimado
              valor={datosMes.saldoFinal}
              estilo={{ color: sobreDegradado.texto, fontSize: 32, fontWeight: '800' }}
            />
          </Tarjeta>

          {/* Desglose de ingresos, gastos, pendientes y ahorro */}
          <Tarjeta>
            <FilaDato etiqueta="Ingresos" valor={formatoMonto(datosMes.totalIngresos)} color={c.exito} />
            <FilaDato etiqueta="Gastos" valor={formatoMonto(datosMes.totalGastosPagados)} />
            <FilaDato etiqueta="Pendientes" valor={formatoMonto(datosMes.totalPendientes)} />
            <FilaDato etiqueta="Ahorro" valor={formatoMonto(datosMes.totalAhorro)} />
          </Tarjeta>

          {/* Gastos por categoría */}
          <TituloSeccion>Gastos por categoría</TituloSeccion>
          <Tarjeta>
            {datosMes.porCategoria.length > 0 ? (
              datosMes.porCategoria.map((g, i) => {
                const cat = categorias[g.categoria] ?? categorias.otros;
                return (
                  <View key={g.categoria}>
                    {i > 0 && <Separador />}
                    <View style={ui.fila}>
                      <Avatar categoria={g.categoria} />
                      <Text style={{ color: c.texto, flex: 1 }}>{cat.nombre}</Text>
                      <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(g.monto)}</Text>
                    </View>
                  </View>
                );
              })
            ) : (
              <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.sm }}>
                No hay gastos pagados en este mes.
              </Text>
            )}
          </Tarjeta>

          {/* Estado del reporte */}
          <Tarjeta estilo={[ui.fila, { gap: espacio.md }]}>
            <Ionicons
              name={reporteMes ? 'document-text-outline' : esMesEnCurso ? 'flash-outline' : 'time-outline'}
              size={22}
              color={c.primario}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.texto, fontWeight: '600' }}>
                {reporteMes
                  ? 'Reporte de cierre guardado'
                  : esMesEnCurso
                  ? 'Período en curso'
                  : 'Sin reporte de cierre'}
              </Text>
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>
                {reporteMes
                  ? `${reporteMes.automatico ? 'Generado al cerrar el mes' : 'Generado manualmente'}${generadoEl ? ` el ${formatearFecha(generadoEl)}` : ''} · saldo final ${formatoMonto(reporteMes.saldoFinal)}`
                  : esMesEnCurso
                  ? 'Los totales se actualizan en tiempo real con cada movimiento.'
                  : 'Este mes no tiene un reporte de cierre generado.'}
              </Text>
            </View>
          </Tarjeta>
        </>
      )}
    </Pantalla>
  );
}
