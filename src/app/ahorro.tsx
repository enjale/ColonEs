import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Aviso,
  Boton,
  Campo,
  ContadorAnimado,
  FilaMovimiento,
  Interruptor,
  ModalConfirmacion,
  Opciones,
  Separador,
  Tarjeta,
  TituloSeccion,
  styles as ui,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import {
  agregarMovimientoAhorro,
  ConfiguracionAhorro,
  eliminarMovimientoAhorro,
  guardarConfiguracionAhorro,
  MovimientoAhorro,
  suscribirseAConfiguracionAhorro,
  suscribirseAMovimientosAhorro,
} from '@/services/ahorroService';
import { espacio, useColores } from '@/theme/colores';
import { MODALIDADES, Modalidad } from '@/utils/descuentos';
import { formatearFechaHoy, formatoMonto } from '@/utils/formato';
import { calcularProximoAporte } from '@/utils/periodo';
import { parsearMonto } from '@/utils/validacion';

const OPCIONES_FRECUENCIA = [{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }];

export default function Ahorro() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [activo, setActivo] = useState(false);
  const [monto, setMonto] = useState('');
  const [frecuencia, setFrecuencia] = useState<Modalidad>(perfil?.modalidad ?? 'quincenal');

  const [movimientos, setMovimientos] = useState<MovimientoAhorro[]>([]);
  const [cargando, setCargando] = useState(usuario ? true : false);
  const [guardando, setGuardando] = useState(false);
  const [registrandoAporte, setRegistrandoAporte] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const [movimientoAEliminar, setMovimientoAEliminar] = useState<MovimientoAhorro | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Bandera para no sobreescribir inputs locales mientras el usuario edita
  const configuracionInicializada = useRef(false);

  useEffect(() => {
    if (!usuario) return;

    const desConfig = suscribirseAConfiguracionAhorro(usuario.uid, (config: ConfiguracionAhorro | null) => {
      if (config && !configuracionInicializada.current) {
        configuracionInicializada.current = true;
        setActivo(config.activo);
        setMonto(config.monto > 0 ? String(config.monto) : '');
        setFrecuencia(config.frecuencia);
      }
      setCargando(false);
    });

    const desMovs = suscribirseAMovimientosAhorro(usuario.uid, (lista) => {
      setMovimientos(lista);
    });

    return () => {
      desConfig();
      desMovs();
    };
  }, [usuario]);

  const manejarCambioMonto = (textoNuevo: string) => {
    const limpio = textoNuevo.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const partes = limpio.split('.');
    if (partes.length > 2) return;
    if (partes[1] && partes[1].length > 2) return;
    setMonto(limpio);
    setError(null);
    setExito(null);
  };

  const montoNum = parsearMonto(monto) ?? 0;

  // Si el ahorro está activo, el monto de este período es el configurado; si no, es 0
  const ahorroEstePeriodo = activo && montoNum > 0 ? montoNum : 0;

  // Total acumulado es la suma de todos los movimientos de ahorro registrados
  const totalAcumulado = movimientos.reduce((sum, m) => sum + m.monto, 0);

  const indiceFrecuencia = MODALIDADES.indexOf(frecuencia);
  const proximoAporte = calcularProximoAporte(frecuencia);

  const guardar = async () => {
    setError(null);
    setExito(null);

    if (!usuario) {
      setError('Tu sesión expiró. Vuelve a iniciar sesión.');
      return;
    }

    const parsed = parsearMonto(monto);
    if (activo && (parsed === null || parsed <= 0)) {
      setError('Ingresa un monto de aporte válido mayor a cero.');
      return;
    }

    setGuardando(true);
    const { exito: guardadoOk, error: fallo } = await guardarConfiguracionAhorro(usuario.uid, {
      activo,
      monto: parsed ?? 0,
      frecuencia,
    });
    setGuardando(false);

    if (fallo || !guardadoOk) {
      setError(fallo ?? 'No se pudo guardar la configuración.');
    } else {
      setExito('Configuración de ahorro guardada correctamente.');
    }
  };

  const registrarAporteManual = async () => {
    if (!usuario) return;
    setError(null);
    setExito(null);

    const parsed = parsearMonto(monto);
    if (parsed === null || parsed <= 0) {
      setError('Ingresa un monto válido para registrar el aporte.');
      return;
    }

    setRegistrandoAporte(true);
    const nombreAporte =
      frecuencia === 'quincenal'
        ? 'Aporte quincenal'
        : frecuencia === 'semanal'
        ? 'Aporte semanal'
        : 'Aporte mensual';

    const { error: fallo } = await agregarMovimientoAhorro(usuario.uid, {
      nombre: nombreAporte,
      fecha: formatearFechaHoy(),
      monto: parsed,
      estado: 'aplicado',
    });
    setRegistrandoAporte(false);

    if (fallo) {
      setError(fallo);
    } else {
      setExito('Aporte registrado y sumado al total acumulado.');
    }
  };

  const handleEliminarMovimiento = async () => {
    if (!usuario || !movimientoAEliminar) return;
    setEliminando(true);
    setError(null);
    const { exito: ok, error: fallo } = await eliminarMovimientoAhorro(usuario.uid, movimientoAEliminar.id);
    setEliminando(false);
    if (ok) {
      setMovimientoAEliminar(null);
    } else {
      setError(fallo ?? 'No se pudo eliminar el movimiento.');
    }
  };

  return (
    <Pantalla>
      {/* Resumen superior con contadores animados */}
      <View style={ui.fila}>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.menta, borderColor: c.menta }}>
          <Text style={{ color: c.texto, fontSize: 12 }}>Ahorrado este período</Text>
          <ContadorAnimado
            valor={ahorroEstePeriodo}
            estilo={{ color: c.texto, fontSize: 22, fontWeight: '800' }}
          />
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Total acumulado</Text>
          <ContadorAnimado
            valor={totalAcumulado}
            estilo={{ color: c.texto, fontSize: 22, fontWeight: '800' }}
          />
        </Tarjeta>
      </View>

      {/* Tarjeta de configuración de ahorro */}
      <Tarjeta estilo={{ gap: espacio.lg }}>
        <Interruptor
          titulo="Ahorro automático"
          detalle="Se descuenta del saldo disponible"
          activo={activo}
          alCambiar={(v) => {
            setActivo(v);
            setError(null);
            setExito(null);
          }}
        />

        <Campo
          etiqueta="Monto por aporte"
          prefijo="$"
          placeholder="0.00"
          tipo="numero"
          texto={monto}
          alCambiar={manejarCambioMonto}
        />

        <View style={{ gap: espacio.sm }}>
          <Text style={{ color: c.texto, fontWeight: '600' }}>Frecuencia</Text>
          <Opciones
            columnas
            seleccionada={indiceFrecuencia >= 0 ? indiceFrecuencia : 1}
            alElegir={(i) => {
              setFrecuencia(MODALIDADES[i]);
              setError(null);
              setExito(null);
            }}
            opciones={OPCIONES_FRECUENCIA}
          />
        </View>

        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Próximo aporte: {proximoAporte}. Se aplica al abrir la app ese día o después. Los cambios rigen desde el siguiente aporte.
        </Text>

        <Boton
          titulo="Guardar configuración"
          onPress={guardar}
          cargando={guardando}
        />

        {activo && (
          <Boton
            titulo="Registrar aporte ahora"
            variante="secundario"
            onPress={registrarAporteManual}
            cargando={registrandoAporte}
          />
        )}
      </Tarjeta>

      {error && <Aviso tipo="peligro" titulo={error} />}
      {exito && <Aviso tipo="exito" titulo={exito} />}

      {/* Movimientos de ahorro */}
      <TituloSeccion
        accion={
          <Text style={{ color: c.textoSuave }}>
            {cargando ? 'Cargando…' : `${movimientos.length} ${movimientos.length === 1 ? 'registro' : 'registros'}`}
          </Text>
        }
      >
        Movimientos de ahorro
      </TituloSeccion>

      {cargando ? (
        <Tarjeta>
          <ActivityIndicator color={c.primario} style={{ paddingVertical: espacio.md }} />
        </Tarjeta>
      ) : movimientos.length === 0 ? (
        <Tarjeta>
          <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
            No tienes movimientos de ahorro registrados.
          </Text>
        </Tarjeta>
      ) : (
        <Tarjeta>
          {movimientos.map((a, i) => (
            <View key={a.id}>
              {i > 0 && <Separador />}
              <View style={[ui.fila, { justifyContent: 'space-between' }]}>
                <View style={{ flex: 1 }}>
                  <FilaMovimiento
                    nombre={a.nombre}
                    detalle={a.fecha}
                    monto={a.monto}
                    estado={a.estado ?? 'aplicado'}
                    esIngreso
                  />
                </View>
                <Pressable
                  onPress={() => setMovimientoAEliminar(a)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Eliminar ${a.nombre}`}
                  style={({ pressed }) => [
                    {
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: pressed ? c.peligroSuave : c.superficieAlt,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: espacio.xs,
                    },
                  ]}
                >
                  <Ionicons name="trash-outline" size={16} color={c.peligro} />
                </Pressable>
              </View>
            </View>
          ))}
        </Tarjeta>
      )}

      {/* Modal de confirmación para eliminar movimiento */}
      <ModalConfirmacion
        visible={!!movimientoAEliminar}
        titulo="¿Eliminar movimiento de ahorro?"
        mensaje={
          movimientoAEliminar
            ? `¿Estás seguro de que deseas eliminar este ${movimientoAEliminar.nombre.toLowerCase()} por ${formatoMonto(movimientoAEliminar.monto)}? Se restará del total acumulado.`
            : ''
        }
        textoConfirmar="Eliminar"
        textoCancelar="Cancelar"
        variante="peligro"
        icono="trash-outline"
        cargando={eliminando}
        alCancelar={() => {
          if (!eliminando) setMovimientoAEliminar(null);
        }}
        alConfirmar={handleEliminarMovimiento}
      />
    </Pantalla>
  );
}
