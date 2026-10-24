import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Aviso,
  Boton,
  ContadorAnimado,
  FilaMovimiento,
  ModalConfirmacion,
  Separador,
  Tarjeta,
  TituloSeccion,
  styles as ui,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { eliminarIngreso, IngresoExtra, suscribirseAIngresos } from '@/services/ingresoService';
import { espacio, sobreDegradado, useColores } from '@/theme/colores';
import { calcularDesglose } from '@/utils/descuentos';
import { formatoMonto } from '@/utils/formato';
import { obtenerPeriodoActual } from '@/utils/periodo';

export default function Ingresos() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [ingresos, setIngresos] = useState<IngresoExtra[]>([]);
  const [cargando, setCargando] = useState(usuario ? true : false);
  const [ingresoAEliminar, setIngresoAEliminar] = useState<IngresoExtra | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;

    const desuscribir = suscribirseAIngresos(
      usuario.uid,
      (lista) => {
        setIngresos(lista);
        setCargando(false);
      },
      () => setCargando(false),
    );

    return () => desuscribir();
  }, [usuario]);

  // Cálculo del salario neto según el perfil financiero
  const desglose = perfil ? calcularDesglose(perfil.salarioBruto, perfil.modalidad, perfil.descuentos) : null;
  const salarioNeto = desglose ? desglose.neto : 0;

  // Suma de los ingresos extra reales registrados por el usuario
  const totalExtra = ingresos.reduce((total, i) => total + i.monto, 0);
  const totalPeriodo = salarioNeto + totalExtra;

  const infoPeriodo = obtenerPeriodoActual(perfil?.modalidad);

  const handleEliminar = async () => {
    if (!usuario || !ingresoAEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    const { exito, error } = await eliminarIngreso(usuario.uid, ingresoAEliminar.id);
    setEliminando(false);
    if (exito) {
      setIngresoAEliminar(null);
    } else {
      setErrorEliminar(error ?? 'No se pudo eliminar el ingreso.');
    }
  };

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>{infoPeriodo.etiquetaPeriodo}</Text>

      <Tarjeta estilo={{ backgroundColor: c.primario, borderColor: c.primario }}>
        <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>{infoPeriodo.textoIngresos}</Text>
        <ContadorAnimado
          valor={totalPeriodo}
          estilo={{ color: sobreDegradado.texto, fontSize: 32, fontWeight: '800' }}
        />
        <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>Salario neto + ingresos extra</Text>
      </Tarjeta>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <View style={ui.filaEntre}>
          <View>
            <Text style={{ color: c.texto, fontWeight: '700' }}>Salario neto</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>
              {infoPeriodo.subtituloNeto}
            </Text>
          </View>
          <Text style={{ color: c.exito, fontWeight: '800' }}>{formatoMonto(salarioNeto)}</Text>
        </View>
        <Link href="/perfil" style={{ color: c.primario, fontWeight: '600' }}>
          Ver desglose de descuentos
        </Link>
      </Tarjeta>

      <TituloSeccion
        accion={
          <Text style={{ color: c.textoSuave }}>
            {cargando ? 'Cargando…' : `${ingresos.length} ${ingresos.length === 1 ? 'registro' : 'registros'}`}
          </Text>
        }
      >
        Ingresos extra
      </TituloSeccion>

      {errorEliminar && <Aviso tipo="peligro" titulo={errorEliminar} />}

      {cargando ? (
        <Tarjeta>
          <ActivityIndicator color={c.primario} style={{ paddingVertical: espacio.md }} />
        </Tarjeta>
      ) : ingresos.length === 0 ? (
        <Tarjeta>
          <Text style={{ color: c.textoSuave, textAlign: 'center', paddingVertical: espacio.md }}>
            No tienes ingresos extra registrados.
          </Text>
        </Tarjeta>
      ) : (
        <Tarjeta>
          {ingresos.map((i, index) => (
            <View key={i.id}>
              {index > 0 && <Separador />}
              <View style={[ui.fila, { justifyContent: 'space-between' }]}>
                <View style={{ flex: 1 }}>
                  <FilaMovimiento nombre={i.nombre} detalle={i.fecha} monto={i.monto} esIngreso />
                </View>
                <Pressable
                  onPress={() => {
                    setErrorEliminar(null);
                    setIngresoAEliminar(i);
                  }}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Eliminar ${i.nombre}`}
                  style={({ pressed }) => [
                    {
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: pressed ? c.peligroSuave : c.superficieAlt,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: espacio.sm,
                    },
                  ]}
                >
                  <Ionicons name="trash-outline" size={18} color={c.peligro} />
                </Pressable>
              </View>
            </View>
          ))}
        </Tarjeta>
      )}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Bonos y aguinaldo también se registran aquí con su nombre y monto.
      </Text>

      <Boton
        titulo="Agregar ingreso extra"
        variante="exito"
        icono="add"
        onPress={() => router.push('/nuevo-ingreso')}
      />

      <ModalConfirmacion
        visible={!!ingresoAEliminar}
        titulo="¿Eliminar ingreso extra?"
        mensaje={
          ingresoAEliminar
            ? `¿Estás seguro de que deseas eliminar "${ingresoAEliminar.nombre}" por ${formatoMonto(ingresoAEliminar.monto)}? Esta acción recalculará los ingresos de tu período.`
            : ''
        }
        textoConfirmar="Eliminar"
        textoCancelar="Cancelar"
        variante="peligro"
        icono="trash-outline"
        cargando={eliminando}
        alCancelar={() => {
          if (!eliminando) setIngresoAEliminar(null);
        }}
        alConfirmar={handleEliminar}
      />
    </Pantalla>
  );
}
