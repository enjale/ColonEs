import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo, Opciones } from '@/components/ui';
import { espacio, useColores } from '@/theme/colores';
import { MODALIDADES } from '@/utils/descuentos';
import { parsearMonto } from '@/utils/validacion';

// HU01: salario bruto mensual + modalidad de pago. Se guarda al terminar el paso 2; el paso 3 es el ahorro
export default function BienvenidaSalario() {
  const c = useColores();
  const [salario, setSalario] = useState('');
  const [modalidad, setModalidad] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const continuar = () => {
    const monto = parsearMonto(salario);
    if (monto === null) {
      setError('Ingresa un salario válido: solo números mayores a cero.');
      return;
    }
    if (modalidad === -1) {
      setError('Elige cada cuánto te pagan.');
      return;
    }
    router.push({
      pathname: '/bienvenida/descuentos',
      params: { salario: String(monto), modalidad: MODALIDADES[modalidad] },
    });
  };

  return (
    <Pantalla pie={<Boton titulo="Continuar" onPress={continuar} />}>
      <View style={{ gap: espacio.xs }}>
        <Text style={{ color: c.texto, fontSize: 24, fontWeight: '800' }}>¿Cuánto es tu salario?</Text>
        <Text style={{ color: c.textoSuave }}>
          Ingresa tu salario bruto mensual, antes de descuentos. Con esto calculamos tus ingresos de cada período.
        </Text>
      </View>

      <Campo
        etiqueta="Salario bruto mensual"
        prefijo="$"
        placeholder="0.00"
        tipo="numero"
        texto={salario}
        alCambiar={(t) => {
          setSalario(t);
          setError(null);
        }}
      />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>¿Cada cuánto te pagan?</Text>
        <Opciones
          seleccionada={modalidad}
          alElegir={(i) => {
            setModalidad(i);
            setError(null);
          }}
          opciones={[
            { titulo: 'Semanal', detalle: 'Cada semana, de lunes a domingo' },
            { titulo: 'Quincenal', detalle: 'Quincena 1 (1–15) y Quincena 2 (16–fin de mes)' },
            { titulo: 'Mensual', detalle: 'Una vez al mes' },
          ]}
        />
      </View>

      {error && <Aviso tipo="alerta" titulo={error} />}
    </Pantalla>
  );
}
