import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { agregarIngreso } from '@/services/ingresoService';
import { useColores } from '@/theme/colores';
import { formatearFechaHoy } from '@/utils/formato';
import { parsearMonto } from '@/utils/validacion';

export default function NuevoIngreso() {
  const c = useColores();
  const { usuario } = useSesion();

  const [monto, setMonto] = useState('');
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState(formatearFechaHoy());
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manejarCambioMonto = (textoNuevo: string) => {
    const limpio = textoNuevo.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const partes = limpio.split('.');
    if (partes.length > 2) return;
    if (partes[1] && partes[1].length > 2) return;
    setMonto(limpio);
    setError(null);
  };

  const guardar = async () => {
    setError(null);

    const montoNum = parsearMonto(monto);
    if (montoNum === null) {
      setError('Ingresa un monto válido mayor a cero.');
      return;
    }

    if (!nombre.trim()) {
      setError('Ingresa un nombre o descripción para el ingreso.');
      return;
    }

    if (!fecha.trim()) {
      setError('Ingresa una fecha para el ingreso.');
      return;
    }

    if (!usuario) {
      setError('Tu sesión expiró. Vuelve a iniciar sesión.');
      return;
    }

    setGuardando(true);
    const { error: fallo } = await agregarIngreso(usuario.uid, {
      nombre: nombre.trim(),
      monto: montoNum,
      fecha: fecha.trim(),
    });
    setGuardando(false);

    if (fallo) {
      setError(fallo);
    } else {
      router.back();
    }
  };

  return (
    <Pantalla
      pie={
        <Boton
          titulo="Guardar ingreso"
          variante="exito"
          onPress={guardar}
          cargando={guardando}
        />
      }
    >
      <Campo
        etiqueta="Monto"
        prefijo="$"
        placeholder="0.00"
        tipo="numero"
        texto={monto}
        alCambiar={manejarCambioMonto}
      />
      <Campo
        etiqueta="Nombre"
        placeholder="Ej. Comisión, aguinaldo, bono"
        texto={nombre}
        alCambiar={(t) => {
          setNombre(t);
          setError(null);
        }}
      />
      <Campo
        etiqueta="Fecha"
        texto={fecha}
        alCambiar={(t) => {
          setFecha(t);
          setError(null);
        }}
      />

      {error && <Aviso tipo="peligro" titulo={error} />}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Todos los campos son obligatorios. El monto se suma a los ingresos del período.
      </Text>
    </Pantalla>
  );
}
