import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo } from '@/components/ui';
import { espacio, useColores } from '@/theme/colores';

export default function IniciarSesion() {
  const c = useColores();

  return (
    <Pantalla conAreaSuperior estiloContenido={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={styles.marca}>
        <View style={[styles.logo, { backgroundColor: c.primario }]}>
          <Text style={styles.logoTexto}>₡</Text>
        </View>
        <Text style={[styles.nombre, { color: c.texto }]}>Colón-ES</Text>
        <Text style={{ color: c.textoSuave }}>Tus finanzas, a la salvadoreña</Text>
      </View>

      <View style={{ gap: espacio.xs }}>
        <Text style={[styles.titulo, { color: c.texto }]}>Iniciar sesión</Text>
        <Text style={{ color: c.textoSuave }}>Ingresa con tu correo y contraseña.</Text>
      </View>

      <Campo etiqueta="Correo electrónico" placeholder="tucorreo@ejemplo.com" tipo="correo" />
      <Campo etiqueta="Contraseña" placeholder="••••••••" tipo="clave" />
      <Text style={{ color: c.primario, fontWeight: '600', textAlign: 'right' }}>¿Olvidaste tu contraseña?</Text>

      <Boton titulo="Entrar" onPress={() => router.replace('/inicio')} />

      <Text style={{ color: c.textoSuave, textAlign: 'center' }}>
        ¿No tienes cuenta?{' '}
        <Link href="/registro" style={{ color: c.primario, fontWeight: '700' }}>
          Crear cuenta
        </Link>
      </Text>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  marca: { alignItems: 'center', gap: espacio.sm, marginBottom: espacio.lg },
  logo: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  logoTexto: { color: '#FFFFFF', fontSize: 40, fontWeight: '800' },
  nombre: { fontSize: 28, fontWeight: '800' },
  titulo: { fontSize: 22, fontWeight: '700' },
});
