import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Aviso,
  Avatar,
  Boton,
  ContadorAnimado,
  ModalConfirmacion,
  Separador,
  Tarjeta,
  styles as ui,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import {
  alternarActivoRecurrente,
  eliminarRecurrente,
  GastoRecurrente,
  suscribirseARecurrentes,
} from '@/services/recurrenteService';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Recurrentes() {
  const c = useColores();
  const { usuario } = useSesion();

  const [recurrentes, setRecurrentes] = useState<GastoRecurrente[]>([]);
  const [cargando, setCargando] = useState(usuario ? true : false);
  const [recurrenteAEliminar, setRecurrenteAEliminar] = useState<GastoRecurrente | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;

    const des = suscribirseARecurrentes(
      usuario.uid,
      (lista) => {
        setRecurrentes(lista);
        setCargando(false);
      },
      () => setCargando(false),
    );

    return () => des();
  }, [usuario]);

  // Solo los gastos activos suman al total comprometido
  const activos = recurrentes.filter((r) => r.activo);
  const totalComprometido = activos.reduce((sum, r) => sum + r.monto, 0);
  const totalActivos = activos.length;

  const alternarActivo = async (id: string, nuevoEstado: boolean) => {
    if (!usuario) return;
    setError(null);

    // Actualización optimista de estado local
    setRecurrentes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, activo: nuevoEstado } : r)),
    );

    const { error: fallo } = await alternarActivoRecurrente(usuario.uid, id, nuevoEstado);
    if (fallo) {
      setError(fallo);
    }
  };

  const handleEliminar = async () => {
    if (!usuario || !recurrenteAEliminar) return;
    setEliminando(true);
    setError(null);

    const { exito, error: fallo } = await eliminarRecurrente(usuario.uid, recurrenteAEliminar.id);
    setEliminando(false);

    if (exito) {
      setRecurrenteAEliminar(null);
    } else {
      setError(fallo ?? 'No se pudo eliminar el gasto recurrente.');
    }
  };

  return (
    <Pantalla>
      {/* Tarjeta superior con contador animado */}
      <Tarjeta estilo={{ backgroundColor: c.primarioSuave, borderColor: c.primarioSuave }}>
        <Text style={{ color: c.primario, fontSize: 12, fontWeight: '600' }}>Comprometido cada mes</Text>
        <ContadorAnimado
          valor={totalComprometido}
          estilo={{ color: c.texto, fontSize: 28, fontWeight: '800' }}
        />
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          {totalActivos} {totalActivos === 1 ? 'gasto activo' : 'gastos activos'} · se crean como pendientes en su fecha
        </Text>
      </Tarjeta>

      {error && <Aviso tipo="peligro" titulo={error} />}

      {/* Lista de gastos recurrentes */}
      {cargando ? (
        <Tarjeta>
          <ActivityIndicator color={c.primario} style={{ paddingVertical: espacio.md }} />
        </Tarjeta>
      ) : recurrentes.length === 0 ? (
        <Tarjeta>
          <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
            No tienes gastos recurrentes configurados.
          </Text>
        </Tarjeta>
      ) : (
        <Tarjeta>
          {recurrentes.map((r, i) => (
            <View key={r.id}>
              {i > 0 && <Separador />}
              <View style={ui.fila}>
                <Avatar categoria={r.categoria} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.texto, fontWeight: '600' }}>{r.nombre}</Text>
                  <Text style={{ color: c.textoSuave, fontSize: 12 }}>{r.detalle}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: espacio.xs }}>
                  <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(r.monto)}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: espacio.xs }}>
                    <Switch
                      value={r.activo}
                      onValueChange={(val) => alternarActivo(r.id, val)}
                      trackColor={{ true: c.exito, false: c.borde }}
                      thumbColor={c.sobrePrimario}
                    />
                    <Pressable
                      onPress={() => {
                        setError(null);
                        setRecurrenteAEliminar(r);
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Eliminar ${r.nombre}`}
                      style={({ pressed }) => [
                        {
                          width: 32,
                          height: 32,
                          borderRadius: 16,
                          backgroundColor: pressed ? c.peligroSuave : c.superficieAlt,
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginLeft: 2,
                        },
                      ]}
                    >
                      <Ionicons name="trash-outline" size={16} color={c.peligro} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </Tarjeta>
      )}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Desactiva el interruptor para pausar un gasto sin borrarlo. Los gastos ya creados no cambian.
      </Text>

      <Boton
        titulo="Nuevo gasto recurrente"
        icono="add"
        onPress={() => router.push({ pathname: '/nuevo-gasto', params: { recurrente: '1' } })}
      />

      {/* Modal de confirmación para eliminar */}
      <ModalConfirmacion
        visible={!!recurrenteAEliminar}
        titulo="¿Eliminar gasto recurrente?"
        mensaje={
          recurrenteAEliminar
            ? `¿Estás seguro de que deseas eliminar "${recurrenteAEliminar.nombre}" por ${formatoMonto(recurrenteAEliminar.monto)}? Esta acción no se puede deshacer.`
            : ''
        }
        textoConfirmar="Eliminar"
        textoCancelar="Cancelar"
        variante="peligro"
        icono="trash-outline"
        cargando={eliminando}
        alCancelar={() => {
          if (!eliminando) setRecurrenteAEliminar(null);
        }}
        alConfirmar={handleEliminar}
      />
    </Pantalla>
  );
}
