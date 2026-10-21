import { Link, router } from 'expo-router';
import { Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo } from '@/components/ui';
import { useColores } from '@/theme/colores';

export default function Registro() {
  const c = useColores();

  return (
    <Pantalla
      pie={<Boton titulo="Crear cuenta" onPress={() => router.push('/bienvenida/salario')} />}
    >
      <Text style={{ color: c.textoSuave }}>Luego te preguntaremos tu salario y tus descuentos de ley.</Text>
      <Campo etiqueta="Nombre" placeholder="Tu nombre" />
      <Campo etiqueta="Correo electrónico" placeholder="tucorreo@ejemplo.com" tipo="correo" />
      <Campo etiqueta="Contraseña" placeholder="Mínimo 8 caracteres" tipo="clave" />
      <Campo etiqueta="Confirmar contraseña" placeholder="Repite tu contraseña" tipo="clave" />
      <Text style={{ color: c.textoSuave, textAlign: 'center' }}>
        ¿Ya tienes cuenta?{' '}
        <Link href="/" dismissTo style={{ color: c.primario, fontWeight: '700' }}>
          Inicia sesión
        </Link>
      </Text>
    </Pantalla>
  );
}
