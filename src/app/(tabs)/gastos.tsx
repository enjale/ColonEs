import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Aviso,
  Boton,
  Campo,
  ContadorAnimado,
  FilaMovimiento,
  Opciones,
  Separador,
  Tarjeta,
  styles as ui,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { categorias } from '@/data/maqueta';
import { Gasto, pagarGasto, suscribirseAGastos } from '@/services/gastoService';
import { GastoRecurrente, suscribirseARecurrentes } from '@/services/recurrenteService';
import { espacio, useColores } from '@/theme/colores';
import { textoAFecha } from '@/utils/fechas';
import { formatoMonto } from '@/utils/formato';
import { calcularPeriodoEnCurso } from '@/utils/periodo';
import { enRango } from '@/utils/resumen';
import { parsearMonto } from '@/utils/validacion';

const FILTROS = [{ titulo: 'Todos' }, { titulo: 'Pagados' }, { titulo: 'Pendientes' }];

// Ocurrencias de cada frecuencia en un mes, para el total mensual de recurrentes
const VECES_AL_MES: Record<string, number> = { Semanal: 52 / 12, Quincenal: 2, Mensual: 1 };

const cantidad = (n: number) => `${n} ${n === 1 ? 'gasto' : 'gastos'}`;

export default function Gastos() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [recurrentes, setRecurrentes] = useState<GastoRecurrente[]>([]);
  const [cargando, setCargando] = useState(!!usuario);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [filtro, setFiltro] = useState(0);

  // Pago en curso: gasto elegido y monto editable
  const [aPagar, setAPagar] = useState<Gasto | null>(null);
  const [montoPago, setMontoPago] = useState('');
  const [pagando, setPagando] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;

    const desGastos = suscribirseAGastos(
      usuario.uid,
      (lista) => {
        setGastos(lista);
        setErrorCarga(null);
        setCargando(false);
      },
      () => {
        setErrorCarga('No se pudieron cargar tus gastos. Revisa tu conexión a internet.');
        setCargando(false);
      },
    );
    const desRecurrentes = suscribirseARecurrentes(usuario.uid, setRecurrentes);

    return () => {
      desGastos();
      desRecurrentes();
    };
  }, [usuario]);

  const periodo = calcularPeriodoEnCurso(perfil?.modalidad);
  const delPeriodo = gastos.filter((g) => enRango(g.fecha, periodo.inicio, periodo.fin));
  const pagados = delPeriodo.filter((g) => g.estado === 'pagado');
  const pendientes = delPeriodo.filter((g) => g.estado === 'pendiente');
  // Los pendientes de períodos anteriores siguen en la lista hasta que se paguen
  const vencidos = gastos.filter((g) => {
    const fecha = textoAFecha(g.fecha);
    return g.estado === 'pendiente' && fecha !== null && fecha < periodo.inicio;
  });

  const lista = [...delPeriodo, ...vencidos]
    .filter((g) => filtro === 0 || g.estado === (filtro === 1 ? 'pagado' : 'pendiente'))
    .sort((a, b) => (textoAFecha(b.fecha)?.getTime() ?? 0) - (textoAFecha(a.fecha)?.getTime() ?? 0));

  const suma = (l: Gasto[]) => l.reduce((total, g) => total + g.monto, 0);
  const activos = recurrentes.filter((r) => r.activo);
  const recurrenteMensual = activos.reduce((total, r) => total + r.monto * (VECES_AL_MES[r.frecuencia ?? 'Mensual'] ?? 1), 0);

  const abrirPago = (g: Gasto) => {
    setAPagar(g);
    setMontoPago(g.monto.toFixed(2));
    setErrorPago(null);
  };

  const cerrarPago = () => {
    if (!pagando) setAPagar(null);
  };

  const confirmarPago = async () => {
    if (!usuario || !aPagar) return;
    const monto = parsearMonto(montoPago);
    if (monto === null) {
      setErrorPago('Ingresa un monto válido mayor a cero.');
      return;
    }
    setPagando(true);
    const { error } = await pagarGasto(usuario.uid, aPagar.id, monto);
    setPagando(false);
    if (error) {
      setErrorPago(error);
    } else {
      setAPagar(null);
    }
  };

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>
        {periodo.nombre} · {periodo.rango}
      </Text>

      <View style={ui.fila}>
        <Pressable
          onPress={() => router.push('/calendario')}
          style={[ui.chip, ui.fila, { borderColor: c.borde, backgroundColor: c.superficie, gap: 6 }]}
        >
          <Ionicons name="calendar-outline" size={16} color={c.primario} />
          <Text style={{ color: c.primario, fontWeight: '600' }}>Calendario</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/exportar')}
          style={[ui.chip, ui.fila, { borderColor: c.borde, backgroundColor: c.superficie, gap: 6 }]}
        >
          <Ionicons name="download-outline" size={16} color={c.primario} />
          <Text style={{ color: c.primario, fontWeight: '600' }}>Exportar</Text>
        </Pressable>
      </View>

      {errorCarga && <Aviso tipo="peligro" titulo={errorCarga} />}

      {/* stretch: ambas tarjetas toman la altura de la más alta */}
      <View style={[ui.fila, { alignItems: 'stretch' }]}>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.exitoSuave }}>
          <Text style={{ color: c.exito, fontSize: 12, fontWeight: '600' }}>Pagado</Text>
          {cargando ? (
            <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>—</Text>
          ) : (
            <ContadorAnimado
              valor={suma(pagados)}
              estilo={{ color: c.texto, fontSize: 20, fontWeight: '800' }}
            />
          )}
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>{cantidad(pagados.length)}</Text>
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.pendienteSuave }}>
          <Text style={{ color: c.pendiente, fontSize: 12, fontWeight: '600' }}>Pendiente</Text>
          {cargando ? (
            <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>—</Text>
          ) : (
            <ContadorAnimado
              valor={suma(pendientes)}
              estilo={{ color: c.texto, fontSize: 20, fontWeight: '800' }}
            />
          )}
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>{cantidad(pendientes.length)} · no restan del saldo</Text>
        </Tarjeta>
      </View>

      {vencidos.length > 0 && (
        <Aviso
          tipo="alerta"
          titulo={`${cantidad(vencidos.length)} pendientes de períodos anteriores`}
          detalle={`${formatoMonto(suma(vencidos))} sin pagar · aparecen en la lista como vencidos`}
        />
      )}

      <Pressable onPress={() => router.push('/recurrentes')}>
        <Tarjeta estilo={ui.filaEntre}>
          <Ionicons name="repeat" size={22} color={c.primario} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.texto, fontWeight: '700' }}>Gastos recurrentes</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>
              {activos.length === 0
                ? 'Ninguno activo'
                : `${activos.length} ${activos.length === 1 ? 'activo' : 'activos'} · ${formatoMonto(recurrenteMensual)} al mes`}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textoSuave} />
        </Tarjeta>
      </Pressable>

      <Opciones columnas seleccionada={filtro} alElegir={setFiltro} opciones={FILTROS} />

      {pendientes.length + vencidos.length > 0 && (
        <View style={[ui.fila, { gap: espacio.xs }]}>
          <Ionicons name="hand-left-outline" size={14} color={c.textoSuave} />
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Mantén presionado un pendiente para pagarlo.</Text>
        </View>
      )}

      <Tarjeta>
        {cargando ? (
          <ActivityIndicator color={c.primario} style={{ paddingVertical: espacio.md }} />
        ) : lista.length === 0 ? (
          <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
            {filtro === 0
              ? 'No tienes gastos en este período.'
              : filtro === 1
              ? 'No tienes gastos pagados en este período.'
              : 'No tienes gastos pendientes.'}
          </Text>
        ) : (
          lista.map((g, i) => {
            const vencido = vencidos.includes(g);
            return (
              <View key={g.id}>
                {i > 0 && <Separador />}
                {/* Mantener presionado un pendiente abre la confirmación de pago */}
                <Pressable
                  disabled={g.estado !== 'pendiente'}
                  onLongPress={() => abrirPago(g)}
                  delayLongPress={350}
                  accessibilityRole={g.estado === 'pendiente' ? 'button' : undefined}
                  accessibilityHint={g.estado === 'pendiente' ? 'Mantén presionado para marcarlo como pagado' : undefined}
                  style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                >
                  <FilaMovimiento
                    categoria={g.categoria}
                    nombre={g.nombre}
                    detalle={[
                      categorias[g.categoria]?.nombre ?? 'Otros',
                      vencido ? `Vencido · ${g.fecha}` : g.fecha,
                      g.recurrente,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    monto={g.monto}
                    estado={g.estado}
                  />
                </Pressable>
              </View>
            );
          })
        )}
      </Tarjeta>
      <View style={{ height: espacio.sm }} />

      <Modal transparent visible={!!aPagar} animationType="fade" onRequestClose={cerrarPago}>
        <View style={ui.modalFondo}>
          <View style={[ui.modalTarjeta, { backgroundColor: c.superficie, borderColor: c.borde, alignItems: 'stretch' }]}>
            <View style={[ui.modalIcono, { backgroundColor: c.exitoSuave, alignSelf: 'center' }]}>
              <Ionicons name="checkmark-circle-outline" size={28} color={c.exito} />
            </View>
            <Text style={[ui.modalTitulo, { color: c.texto }]}>¿Deseas pagar este gasto?</Text>
            <Text style={[ui.modalMensaje, { color: c.textoSuave }]}>
              {aPagar ? `${aPagar.nombre} · ${aPagar.fecha}` : ''}
            </Text>
            <Campo
              etiqueta="Monto pagado"
              prefijo="$"
              tipo="numero"
              texto={montoPago}
              alCambiar={(t) => {
                setMontoPago(t);
                setErrorPago(null);
              }}
              ayuda="Ajústalo si el monto real fue distinto (ej. recibo de luz)."
            />
            {errorPago && (
              <View style={{ marginTop: espacio.sm }}>
                <Aviso tipo="peligro" titulo={errorPago} />
              </View>
            )}
            <View style={[ui.modalAcciones, { marginTop: espacio.md }]}>
              <View style={{ flex: 1 }}>
                <Boton titulo="Cancelar" variante="secundario" onPress={cerrarPago} />
              </View>
              <View style={{ flex: 1 }}>
                <Boton titulo="Pagar" variante="exito" onPress={confirmarPago} cargando={pagando} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </Pantalla>
  );
}
