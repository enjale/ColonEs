import { router } from 'expo-router';
import { Alert, Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo, FilaDato, Opciones, Tarjeta } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { espacio, useColores } from '@/theme/colores';

export default function Configuracion() {
  const c = useColores();
  const { cerrarSesion } = useSesion();

  return (
    <Pantalla>
      <Tarjeta estilo={{ gap: espacio.md }}>
        <Text style={{ color: c.texto, fontWeight: '700' }}>Correo para reportes</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>Se usará al compartir el reporte de cierre mensual.</Text>
        <Campo etiqueta="Correo electrónico" valor="tucorreo@ejemplo.com" tipo="correo" />
        <Boton titulo="Guardar" />
        <Boton titulo="Eliminar correo" variante="peligro" icono="trash-outline" />
      </Tarjeta>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '700' }}>Apariencia</Text>
        <Opciones columnas seleccionada={2} opciones={[{ titulo: 'Claro' }, { titulo: 'Oscuro' }, { titulo: 'Automático' }]} />
      </Tarjeta>

      <Tarjeta>
        <FilaDato etiqueta="Moneda" valor="USD ($)" />
        <FilaDato etiqueta="Versión" valor="Maqueta 0.1" />
      </Tarjeta>

      <Boton
        titulo="Cerrar sesión"
        variante="peligro"
        icono="log-out-outline"
        onPress={async () => {
          const error = await cerrarSesion();
          if (error) Alert.alert('No se pudo cerrar sesión', error);
          else router.replace('/');
        }}
      />
    </Pantalla>
  );
}
