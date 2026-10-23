import { Ionicons, IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { Href, router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Separador, Tarjeta, styles as ui } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { espacio, useColores } from '@/theme/colores';

type Opcion = { titulo: string; detalle: string; icono: IoniconsIconName; ruta: Href };

const secciones: { titulo: string; opciones: Opcion[] }[] = [
  {
    titulo: 'Mis finanzas',
    opciones: [
      {
        titulo: 'Perfil financiero',
        detalle: 'Salario, modalidad y descuentos que aplican',
        icono: 'person-outline',
        ruta: '/perfil',
      },
      { titulo: 'Ingresos', detalle: 'Salario neto, extras y bonos', icono: 'cash-outline', ruta: '/ingresos' },
      {
        titulo: 'Calendario de pagos',
        detalle: 'Pagados, pendientes y próximos',
        icono: 'calendar-outline',
        ruta: '/calendario',
      },
      { titulo: 'Gastos recurrentes', detalle: 'Luz, internet, cuotas…', icono: 'repeat', ruta: '/recurrentes' },
      { titulo: 'Ahorro automático', detalle: 'Monto y frecuencia', icono: 'wallet-outline', ruta: '/ahorro' },
      { titulo: 'Historial', detalle: 'Consulta por mes y año', icono: 'time-outline', ruta: '/historial' },
    ],
  },
  {
    titulo: 'Reportes',
    opciones: [
      {
        titulo: 'Reporte de cierre',
        detalle: 'Resumen mensual y compartir por correo',
        icono: 'document-text-outline',
        ruta: '/reporte',
      },
      {
        titulo: 'Exportar a Excel',
        detalle: 'Detalle de gastos en .xlsx',
        icono: 'download-outline',
        ruta: '/exportar',
      },
    ],
  },
  {
    titulo: 'Cuenta',
    opciones: [
      { titulo: 'Configuración', detalle: 'Correo para reportes', icono: 'settings-outline', ruta: '/configuracion' },
    ],
  },
];

export default function Mas() {
  const c = useColores();
  const { usuario, cerrarSesion } = useSesion();

  return (
    <Pantalla>
      <Tarjeta estilo={ui.fila}>
        <View style={[ui.avatar, { backgroundColor: c.primario, width: 48, height: 48, borderRadius: 24 }]}>
          <Text style={{ color: c.sobrePrimario, fontWeight: '800', fontSize: 18 }}>
            {usuario ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>
        <View>
          <Text style={{ color: c.texto, fontWeight: '700', fontSize: 16 }}>{usuario?.nombre ?? 'Usuario de prueba'}</Text>
          <Text style={{ color: c.textoSuave }}>{usuario?.correo ?? 'tucorreo@ejemplo.com'}</Text>
        </View>
      </Tarjeta>

      {secciones.map((s) => (
        <View key={s.titulo} style={{ gap: espacio.sm }}>
          <Text style={{ color: c.textoSuave, fontWeight: '700', fontSize: 12, textTransform: 'uppercase' }}>
            {s.titulo}
          </Text>
          <Tarjeta estilo={{ paddingVertical: espacio.xs }}>
            {s.opciones.map((o, i) => (
              <View key={o.titulo}>
                {i > 0 && <Separador />}
                <Pressable onPress={() => router.push(o.ruta)} style={[ui.fila, { paddingVertical: espacio.xs }]}>
                  <View style={[ui.avatar, { backgroundColor: c.primarioSuave }]}>
                    <Ionicons name={o.icono} size={20} color={c.primario} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.texto, fontWeight: '600' }}>{o.titulo}</Text>
                    <Text style={{ color: c.textoSuave, fontSize: 12 }}>{o.detalle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={c.textoSuave} />
                </Pressable>
              </View>
            ))}
          </Tarjeta>
        </View>
      ))}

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
