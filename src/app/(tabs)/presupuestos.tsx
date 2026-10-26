import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, Aviso, BarraProgreso, Boton, Campo, Tarjeta, styles as ui } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { Categoria, categorias } from '@/data/maqueta';
import { Gasto, suscribirseAGastos } from '@/services/gastoService';
import {
  eliminarPresupuesto,
  guardarPresupuesto,
  LimitesPresupuesto,
  suscribirseAPresupuestos,
} from '@/services/presupuestoService';
import { espacio, useColores } from '@/theme/colores';
import { NOMBRES_MESES } from '@/utils/fechas';
import { formatoMonto } from '@/utils/formato';
import { gastadoPorCategoria } from '@/utils/resumen';
import { parsearMonto } from '@/utils/validacion';

const CATEGORIAS = Object.keys(categorias) as Categoria[];

// Presupuesto mensual por categoría: asignar, editar o quitar el límite y ver lo consumido (HU06, HU07)
export default function Presupuestos() {
  const c = useColores();
  const { usuario } = useSesion();

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [limites, setLimites] = useState<LimitesPresupuesto>({});
  const [cargadas, setCargadas] = useState(0);
  const [error, setError] = useState<string | null>(null);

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
      setError('No se pudo cargar tu presupuesto. Revisa tu conexión a internet.');
    };

    const desGastos = suscribirseAGastos(
      usuario.uid,
      (lista) => {
        setGastos(lista);
        marcar('gastos');
      },
      fallo('gastos'),
    );
    const desPresupuestos = suscribirseAPresupuestos(
      usuario.uid,
      (lista) => {
        setLimites(lista);
        marcar('presupuestos');
      },
      fallo('presupuestos'),
    );
    return () => {
      desGastos();
      desPresupuestos();
    };
  }, [usuario]);

  // Edición del límite de una categoría
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [montoLimite, setMontoLimite] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState<string | null>(null);

  const abrirEdicion = (categoria: Categoria) => {
    const actual = limites[categoria];
    setEditando(categoria);
    setMontoLimite(actual ? actual.toFixed(2) : '');
    setErrorEdicion(null);
  };

  const cerrarEdicion = () => {
    if (!guardando) setEditando(null);
  };

  const guardar = async () => {
    if (!usuario || !editando) return;
    // Solo valores positivos (HU06 CA01)
    const limite = parsearMonto(montoLimite);
    if (limite === null) {
      setErrorEdicion('Ingresa un monto válido mayor a cero.');
      return;
    }
    setGuardando(true);
    const { error: fallo } = await guardarPresupuesto(usuario.uid, editando, limite);
    setGuardando(false);
    if (fallo) setErrorEdicion(fallo);
    else setEditando(null);
  };

  const quitar = async () => {
    if (!usuario || !editando) return;
    setGuardando(true);
    const { error: fallo } = await eliminarPresupuesto(usuario.uid, editando);
    setGuardando(false);
    if (fallo) setErrorEdicion(fallo);
    else setEditando(null);
  };

  const cargando = !!usuario && cargadas < 2;
  const hoy = new Date();
  const gastado = gastadoPorCategoria(gastos, hoy.getMonth(), hoy.getFullYear());

  const filas = CATEGORIAS.map((categoria) => {
    const limite = limites[categoria] ?? null;
    const monto = gastado[categoria] ?? 0;
    const porcentaje = limite ? Math.round((monto / limite) * 100) : 0;
    return { categoria, limite, gastado: monto, porcentaje, superado: !!limite && monto > limite };
  })
    // Primero las que tienen presupuesto, de la más consumida a la menos; luego las demás
    .sort((a, b) => Number(!!b.limite) - Number(!!a.limite) || b.porcentaje - a.porcentaje || b.gastado - a.gastado);

  const conLimite = filas.filter((f) => f.limite);
  const totalLimite = conLimite.reduce((total, f) => total + (f.limite ?? 0), 0);
  const totalGastado = conLimite.reduce((total, f) => total + f.gastado, 0);
  const porcentajeTotal = totalLimite ? Math.round((totalGastado / totalLimite) * 100) : 0;

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>
        {NOMBRES_MESES[hoy.getMonth()]} {hoy.getFullYear()} · alerta al 80%
      </Text>

      {error && <Aviso tipo="peligro" titulo={error} detalle="Se muestran los últimos datos sincronizados." />}

      {cargando ? (
        <ActivityIndicator size="large" color={c.primario} style={{ marginTop: espacio.xl }} />
      ) : (
        <>
          {conLimite.length > 0 ? (
            <Tarjeta estilo={{ gap: espacio.sm }}>
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>Gastado de lo presupuestado</Text>
              <View style={ui.filaEntre}>
                <Text style={{ color: c.texto, fontSize: 22, fontWeight: '800' }}>
                  {formatoMonto(totalGastado)} / {formatoMonto(totalLimite)}
                </Text>
                <Text style={{ color: porcentajeTotal > 100 ? c.peligro : c.primario, fontWeight: '700' }}>
                  {porcentajeTotal}%
                </Text>
              </View>
              <BarraProgreso porcentaje={porcentajeTotal} />
            </Tarjeta>
          ) : (
            <Aviso
              tipo="info"
              titulo="Aún no tienes presupuestos asignados"
              detalle="Toca Asignar en una categoría para ponerle un límite mensual."
            />
          )}

          {filas.map((p) => {
            const cat = categorias[p.categoria];
            const alerta = !p.superado && !!p.limite && p.porcentaje >= 80;

            return (
              <Tarjeta
                key={p.categoria}
                estilo={{
                  gap: espacio.sm,
                  borderColor: p.superado ? c.peligro : alerta ? c.peligroMedio : c.borde,
                  borderWidth: p.superado || alerta ? 1 : undefined,
                }}
              >
                <View style={ui.fila}>
                  <Avatar categoria={p.categoria} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.texto, fontWeight: '700' }}>{cat.nombre}</Text>
                    <Text style={{ color: c.textoSuave, fontSize: 12 }}>
                      {p.limite
                        ? `${formatoMonto(p.gastado)} de ${formatoMonto(p.limite)}${p.superado || alerta ? '' : ` · ${p.porcentaje}%`}`
                        : p.gastado > 0
                        ? `${formatoMonto(p.gastado)} gastado · sin presupuesto`
                        : 'Sin presupuesto · no genera alertas'}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => abrirEdicion(p.categoria)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.limite ? 'Editar' : 'Asignar'} presupuesto de ${cat.nombre}`}
                  >
                    <Text style={{ color: c.primario, fontWeight: '600' }}>{p.limite ? 'Editar' : 'Asignar'}</Text>
                  </Pressable>
                </View>
                {!!p.limite && <BarraProgreso porcentaje={p.porcentaje} />}
                {p.superado && p.limite && (
                  <Text style={{ color: c.peligro, fontWeight: '700', fontSize: 12 }}>
                    Límite superado · {p.porcentaje}% · {formatoMonto(p.gastado - p.limite)} por encima
                  </Text>
                )}
                {alerta && p.limite && (
                  <Text style={{ color: c.peligro, fontSize: 12 }}>
                    {p.porcentaje}% consumido · quedan {formatoMonto(p.limite - p.gastado)}
                  </Text>
                )}
              </Tarjeta>
            );
          })}

          <Text style={{ color: c.textoSuave, fontSize: 12 }}>
            Solo los gastos pagados de este mes consumen el presupuesto; los pendientes no cuentan hasta pagarse.
          </Text>
        </>
      )}

      <Modal transparent visible={!!editando} animationType="fade" onRequestClose={cerrarEdicion}>
        <View style={ui.modalFondo}>
          <View style={[ui.modalTarjeta, { backgroundColor: c.superficie, borderColor: c.borde, alignItems: 'stretch' }]}>
            {editando && (
              <View style={{ alignSelf: 'center' }}>
                <Avatar categoria={editando} />
              </View>
            )}
            <Text style={[ui.modalTitulo, { color: c.texto }]}>
              {editando ? `Presupuesto de ${categorias[editando].nombre}` : ''}
            </Text>
            <Text style={[ui.modalMensaje, { color: c.textoSuave }]}>
              {editando && (gastado[editando] ?? 0) > 0
                ? `Llevas ${formatoMonto(gastado[editando] ?? 0)} pagado este mes.`
                : 'Límite mensual; recibirás una alerta al llegar al 80%.'}
            </Text>
            <Campo
              etiqueta="Límite mensual"
              prefijo="$"
              placeholder="0.00"
              tipo="numero"
              texto={montoLimite}
              alCambiar={(t) => {
                setMontoLimite(t);
                setErrorEdicion(null);
              }}
            />
            {errorEdicion && (
              <View style={{ marginTop: espacio.sm }}>
                <Aviso tipo="peligro" titulo={errorEdicion} />
              </View>
            )}
            <View style={[ui.modalAcciones, { marginTop: espacio.md }]}>
              <View style={{ flex: 1 }}>
                <Boton titulo="Cancelar" variante="secundario" onPress={cerrarEdicion} />
              </View>
              <View style={{ flex: 1 }}>
                <Boton titulo="Guardar" variante="exito" onPress={guardar} cargando={guardando} />
              </View>
            </View>
            {editando && limites[editando] && (
              <Pressable
                onPress={quitar}
                disabled={guardando}
                accessibilityRole="button"
                style={{ alignSelf: 'center', marginTop: espacio.md, padding: espacio.xs }}
              >
                <Text style={{ color: c.peligro, fontWeight: '600' }}>Quitar presupuesto</Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </Pantalla>
  );
}
